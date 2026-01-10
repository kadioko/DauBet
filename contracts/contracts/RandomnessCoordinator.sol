// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@chainlink/contracts/src/v0.8/vrf/VRFConsumerBaseV2.sol";
import "@chainlink/contracts/src/v0.8/vrf/interfaces/VRFCoordinatorV2Interface.sol";

import "./IRandomnessCoordinator.sol";
import "./IRandomnessConsumerGame.sol";

/**
 * @title RandomnessCoordinator
 * @dev Central coordinator for Chainlink VRF-backed randomness for game contracts.
 * Games call {requestRandomnessForGame} and receive results via {IRandomnessConsumerGame.onRandomnessReady}.
 */
contract RandomnessCoordinator is VRFConsumerBaseV2, IRandomnessCoordinator {
    error ZeroAddress();
    error NotOwner();
    error InvalidGame();
    error InvalidConfig();
    error InvalidRandomWords();

    struct RequestMeta {
        address game;
        uint256 gameRoundId;
        bytes data;
    }

    VRFCoordinatorV2Interface public immutable vrfCoordinator;
    address public owner;

    bytes32 public keyHash;
    uint64 public subscriptionId;
    uint32 public callbackGasLimit;
    uint16 public requestConfirmations;
    uint32 public numWords;

    mapping(uint256 => RequestMeta) public requests;

    event RandomnessRequested(
        uint256 indexed requestId,
        address indexed game,
        uint256 indexed gameRoundId,
        bytes data
    );

    event RandomnessFulfilled(
        uint256 indexed requestId,
        address indexed game,
        uint256 indexed gameRoundId,
        uint256 randomWord
    );

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor(address vrfCoordinator_) VRFConsumerBaseV2(vrfCoordinator_) {
        if (vrfCoordinator_ == address(0)) revert ZeroAddress();
        vrfCoordinator = VRFCoordinatorV2Interface(vrfCoordinator_);
        owner = msg.sender;

        // Reasonable defaults; should be overridden via {setConfig} for real networks.
        callbackGasLimit = 200000;
        requestConfirmations = 3;
        numWords = 1;
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        owner = newOwner;
    }

    function setConfig(
        bytes32 keyHash_,
        uint64 subscriptionId_,
        uint32 callbackGasLimit_,
        uint16 requestConfirmations_,
        uint32 numWords_
    ) external onlyOwner {
        if (keyHash_ == bytes32(0)) revert InvalidConfig();
        if (subscriptionId_ == 0) revert InvalidConfig();
        if (callbackGasLimit_ == 0) revert InvalidConfig();
        if (numWords_ == 0) revert InvalidConfig();

        keyHash = keyHash_;
        subscriptionId = subscriptionId_;
        callbackGasLimit = callbackGasLimit_;
        requestConfirmations = requestConfirmations_;
        numWords = numWords_;
    }

    function requestRandomnessForGame(
        address game,
        uint256 gameRoundId,
        bytes calldata data
    ) external override returns (uint256 requestId) {
        if (game == address(0)) revert InvalidGame();
        if (game != msg.sender) revert InvalidGame();
        if (keyHash == bytes32(0)) revert InvalidConfig();
        if (subscriptionId == 0) revert InvalidConfig();
        if (callbackGasLimit == 0) revert InvalidConfig();
        if (numWords == 0) revert InvalidConfig();

        requestId = vrfCoordinator.requestRandomWords(
            keyHash,
            subscriptionId,
            requestConfirmations,
            callbackGasLimit,
            numWords
        );

        requests[requestId] = RequestMeta({
            game: game,
            gameRoundId: gameRoundId,
            data: data
        });

        emit RandomnessRequested(requestId, game, gameRoundId, data);
    }

    function fulfillRandomWords(
        uint256 requestId,
        uint256[] memory randomWords
    ) internal override {
        if (randomWords.length == 0) revert InvalidRandomWords();

        RequestMeta memory meta = requests[requestId];
        if (meta.game == address(0)) {
            return;
        }

        delete requests[requestId];

        uint256 randomWord = randomWords[0];

        IRandomnessConsumerGame(meta.game).onRandomnessReady(
            meta.gameRoundId,
            randomWord,
            meta.data
        );

        emit RandomnessFulfilled(requestId, meta.game, meta.gameRoundId, randomWord);
    }
}

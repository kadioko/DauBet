// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@chainlink/contracts/src/v0.8/vrf/interfaces/VRFCoordinatorV2Interface.sol";
import "@chainlink/contracts/src/v0.8/vrf/VRFConsumerBaseV2.sol";

/**
 * @title VRFConsumerBase
 * @dev Base contract for Chainlink VRF v2.5 integration
 * This is a preparation contract - inherit from this in casino games for production
 */
abstract contract VRFConsumerBase is VRFConsumerBaseV2 {
    VRFCoordinatorV2Interface internal immutable COORDINATOR;
    
    // VRF Configuration
    uint64 internal s_subscriptionId;
    bytes32 internal s_keyHash;
    uint32 internal s_callbackGasLimit = 100000;
    uint16 internal s_requestConfirmations = 3;
    uint32 internal s_numWords = 1;
    
    // Request tracking
    mapping(uint256 => address) internal s_requestIdToPlayer;
    mapping(uint256 => uint256) internal s_requestIdToBetAmount;
    mapping(uint256 => uint256) internal s_requestIdToGameData;
    
    event RandomnessRequested(uint256 indexed requestId, address indexed player);
    event RandomnessFulfilled(uint256 indexed requestId, uint256[] randomWords);
    
    error OnlyCoordinator();
    error InvalidSubscription();
    
    constructor(
        address vrfCoordinator,
        uint64 subscriptionId,
        bytes32 keyHash
    ) VRFConsumerBaseV2(vrfCoordinator) {
        COORDINATOR = VRFCoordinatorV2Interface(vrfCoordinator);
        s_subscriptionId = subscriptionId;
        s_keyHash = keyHash;
    }
    
    /**
     * @dev Request random words from Chainlink VRF
     * @param player The player address for tracking
     * @param betAmount The bet amount for payout calculation
     * @param gameData Additional game-specific data
     * @return requestId The VRF request ID
     */
    function _requestRandomness(
        address player,
        uint256 betAmount,
        uint256 gameData
    ) internal returns (uint256 requestId) {
        requestId = COORDINATOR.requestRandomWords(
            s_keyHash,
            s_subscriptionId,
            s_requestConfirmations,
            s_callbackGasLimit,
            s_numWords
        );
        
        s_requestIdToPlayer[requestId] = player;
        s_requestIdToBetAmount[requestId] = betAmount;
        s_requestIdToGameData[requestId] = gameData;
        
        emit RandomnessRequested(requestId, player);
        return requestId;
    }
    
    /**
     * @dev Callback function for VRF Coordinator
     * Override this in child contracts to handle game logic
     */
    function fulfillRandomWords(
        uint256 requestId,
        uint256[] memory randomWords
    ) internal virtual override {
        emit RandomnessFulfilled(requestId, randomWords);
        _processRandomResult(requestId, randomWords);
    }
    
    /**
     * @dev Process the random result - implement in child contracts
     */
    function _processRandomResult(
        uint256 requestId,
        uint256[] memory randomWords
    ) internal virtual;
    
    /**
     * @dev Update VRF configuration (onlyOwner in child)
     */
    function _updateVRFConfig(
        uint64 subscriptionId,
        bytes32 keyHash,
        uint32 callbackGasLimit,
        uint16 requestConfirmations
    ) internal {
        s_subscriptionId = subscriptionId;
        s_keyHash = keyHash;
        s_callbackGasLimit = callbackGasLimit;
        s_requestConfirmations = requestConfirmations;
    }
}

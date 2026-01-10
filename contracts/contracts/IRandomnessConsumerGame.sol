// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IRandomnessConsumerGame
 * @dev Interface that game contracts must implement to consume randomness
 *      from the RandomnessCoordinator.
 */
interface IRandomnessConsumerGame {
    /**
     * @notice Called by the RandomnessCoordinator when randomness is ready.
     * @param gameRoundId Game-specific identifier for this bet/round/spin.
     * @param randomWord Primary random word supplied by VRF.
     * @param data Opaque data originally provided in the randomness request.
     */
    function onRandomnessReady(
        uint256 gameRoundId,
        uint256 randomWord,
        bytes calldata data
    ) external;
}

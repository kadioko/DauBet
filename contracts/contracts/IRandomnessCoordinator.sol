// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IRandomnessCoordinator
 * @dev Interface for requesting verifiable randomness for game contracts.
 */
interface IRandomnessCoordinator {
    /**
     * @notice Request randomness for a specific game round.
     * @param game The game contract requesting randomness (typically msg.sender).
     * @param gameRoundId Game-specific identifier for this bet/round/spin.
     * @param data Optional encoded data that should be returned to the game
     *             when randomness is delivered.
     * @return requestId The Chainlink VRF request id.
     */
    function requestRandomnessForGame(
        address game,
        uint256 gameRoundId,
        bytes calldata data
    ) external returns (uint256 requestId);
}

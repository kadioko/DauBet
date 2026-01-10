// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IHouseLiquidityPool
 * @notice Interface for casino games to interact with the house liquidity pool
 */
interface IHouseLiquidityPool {
    /**
     * @notice Request funds from the pool for a game payout
     * @param amount Amount of tokens to request
     * @return success Whether the request was successful
     */
    function requestPayout(uint256 amount) external returns (bool success);
    
    /**
     * @notice Deposit game profits to the pool
     * @param amount Amount of tokens to deposit
     */
    function depositProfit(uint256 amount) external;
    
    /**
     * @notice Check available liquidity for payouts
     * @return available Available liquidity
     */
    function availableLiquidity() external view returns (uint256 available);
    
    /**
     * @notice Check if a game contract is authorized
     * @param game Address of the game contract
     * @return authorized Whether the game is authorized
     */
    function isAuthorizedGame(address game) external view returns (bool authorized);
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title House Liquidity Pool
 * @notice Allows community members to provide liquidity and earn from house profits
 * @dev Implements staking mechanism with profit distribution
 */
contract HouseLiquidityPool is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    error ZeroAddress();
    error ZeroAmount();
    error InsufficientBalance();
    error StillLocked();
    error BelowMinimum();

    IERC20 public immutable stablecoin;
    
    struct ProviderInfo {
        uint256 amount;
        uint256 depositTimestamp;
        uint256 lastClaimTimestamp;
    }
    
    mapping(address => ProviderInfo) public liquidityProviders;
    address[] public providerAddresses;
    
    uint256 public totalLiquidity;
    uint256 public totalProfit;
    uint256 public totalProfitDistributed;
    
    uint256 public constant LOCK_PERIOD = 7 days;
    uint256 public constant MIN_DEPOSIT = 100 * 10**18; // 100 TZS minimum
    uint256 public constant MAX_DEPOSIT = 100000 * 10**18; // 100k TZS maximum per provider
    
    event LiquidityAdded(address indexed provider, uint256 amount, uint256 timestamp);
    event LiquidityRemoved(address indexed provider, uint256 amount, uint256 profit);
    event ProfitDistributed(uint256 amount, uint256 timestamp);
    event ProfitClaimed(address indexed provider, uint256 amount);
    
    constructor(address tzsAddress) Ownable(msg.sender) {
        if (tzsAddress == address(0)) revert ZeroAddress();
        stablecoin = IERC20(tzsAddress);
    }
    
    /**
     * @notice Provide liquidity to the house pool
     * @param amount Amount of TZS to deposit
     */
    function provideLiquidity(uint256 amount) external nonReentrant whenNotPaused {
        if (amount == 0) revert ZeroAmount();
        if (amount < MIN_DEPOSIT) revert BelowMinimum();
        
        ProviderInfo storage provider = liquidityProviders[msg.sender];
        
        if (provider.amount + amount > MAX_DEPOSIT) revert("Exceeds maximum deposit");
        
        stablecoin.safeTransferFrom(msg.sender, address(this), amount);
        
        if (provider.amount == 0) {
            providerAddresses.push(msg.sender);
            provider.depositTimestamp = block.timestamp;
            provider.lastClaimTimestamp = block.timestamp;
        }
        
        provider.amount += amount;
        totalLiquidity += amount;
        
        emit LiquidityAdded(msg.sender, amount, block.timestamp);
    }
    
    /**
     * @notice Withdraw liquidity from the pool
     * @param amount Amount to withdraw
     */
    function withdrawLiquidity(uint256 amount) external nonReentrant {
        if (amount == 0) revert ZeroAmount();
        
        ProviderInfo storage provider = liquidityProviders[msg.sender];
        
        if (provider.amount < amount) revert InsufficientBalance();
        if (block.timestamp < provider.depositTimestamp + LOCK_PERIOD) revert StillLocked();
        
        uint256 pendingProfit = calculatePendingProfit(msg.sender);
        
        provider.amount -= amount;
        totalLiquidity -= amount;
        
        if (provider.amount == 0) {
            _removeProvider(msg.sender);
        }
        
        uint256 totalWithdrawal = amount + pendingProfit;
        if (pendingProfit > 0) {
            totalProfitDistributed += pendingProfit;
            provider.lastClaimTimestamp = block.timestamp;
        }
        
        stablecoin.safeTransfer(msg.sender, totalWithdrawal);
        
        emit LiquidityRemoved(msg.sender, amount, pendingProfit);
    }
    
    /**
     * @notice Claim accumulated profits without withdrawing liquidity
     */
    function claimProfit() external nonReentrant {
        uint256 pendingProfit = calculatePendingProfit(msg.sender);
        if (pendingProfit == 0) revert ZeroAmount();
        
        ProviderInfo storage provider = liquidityProviders[msg.sender];
        provider.lastClaimTimestamp = block.timestamp;
        totalProfitDistributed += pendingProfit;
        
        stablecoin.safeTransfer(msg.sender, pendingProfit);
        
        emit ProfitClaimed(msg.sender, pendingProfit);
    }
    
    /**
     * @notice Distribute house profits to the pool
     * @param profit Amount of profit to distribute
     */
    function distributeProfit(uint256 profit) external onlyOwner {
        if (profit == 0) revert ZeroAmount();
        
        stablecoin.safeTransferFrom(msg.sender, address(this), profit);
        totalProfit += profit;
        
        emit ProfitDistributed(profit, block.timestamp);
    }
    
    /**
     * @notice Calculate pending profit for a provider
     * @param provider Address of the liquidity provider
     * @return Pending profit amount
     */
    function calculatePendingProfit(address provider) public view returns (uint256) {
        ProviderInfo memory info = liquidityProviders[provider];
        if (info.amount == 0 || totalLiquidity == 0) return 0;
        
        uint256 availableProfit = totalProfit - totalProfitDistributed;
        uint256 providerShare = (info.amount * availableProfit) / totalLiquidity;
        
        return providerShare;
    }
    
    /**
     * @notice Get provider information
     * @param provider Address of the provider
     */
    function getProviderInfo(address provider) external view returns (
        uint256 amount,
        uint256 depositTimestamp,
        uint256 pendingProfit,
        bool canWithdraw
    ) {
        ProviderInfo memory info = liquidityProviders[provider];
        return (
            info.amount,
            info.depositTimestamp,
            calculatePendingProfit(provider),
            block.timestamp >= info.depositTimestamp + LOCK_PERIOD
        );
    }
    
    /**
     * @notice Get total number of liquidity providers
     */
    function getProviderCount() external view returns (uint256) {
        return providerAddresses.length;
    }
    
    /**
     * @notice Get pool statistics
     */
    function getPoolStats() external view returns (
        uint256 _totalLiquidity,
        uint256 _totalProfit,
        uint256 _totalProfitDistributed,
        uint256 _availableProfit,
        uint256 _providerCount
    ) {
        return (
            totalLiquidity,
            totalProfit,
            totalProfitDistributed,
            totalProfit - totalProfitDistributed,
            providerAddresses.length
        );
    }
    
    /**
     * @notice Emergency withdraw for owner (only if paused)
     */
    function emergencyWithdraw(uint256 amount) external onlyOwner whenPaused {
        if (amount == 0) revert ZeroAmount();
        stablecoin.safeTransfer(owner(), amount);
    }
    
    /**
     * @notice Pause the contract
     */
    function pause() external onlyOwner {
        _pause();
    }
    
    /**
     * @notice Unpause the contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }
    
    /**
     * @dev Remove provider from array
     */
    function _removeProvider(address provider) private {
        for (uint256 i = 0; i < providerAddresses.length; i++) {
            if (providerAddresses[i] == provider) {
                providerAddresses[i] = providerAddresses[providerAddresses.length - 1];
                providerAddresses.pop();
                delete liquidityProviders[provider];
                break;
            }
        }
    }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title Referral System
 * @notice Manages referral rewards and tracking
 * @dev Can be integrated with betting contracts for automatic reward distribution
 */
contract ReferralSystem is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    error ZeroAddress();
    error AlreadySet();
    error CannotReferSelf();
    error InvalidRewardRate();
    error ZeroAmount();

    IERC20 public immutable stablecoin;
    
    struct ReferrerInfo {
        uint256 totalReferrals;
        uint256 totalEarnings;
        uint256 pendingRewards;
        bool isActive;
    }
    
    mapping(address => address) public referrals; // user => referrer
    mapping(address => ReferrerInfo) public referrers;
    mapping(address => address[]) public referredUsers; // referrer => users[]
    
    uint256 public constant REFERRAL_REWARD_RATE = 100; // 1% (100 basis points)
    uint256 public constant MIN_BET_FOR_REWARD = 10 * 10**18; // 10 TZS minimum
    uint256 public totalRewardsDistributed;
    
    event ReferrerSet(address indexed user, address indexed referrer);
    event RewardEarned(address indexed referrer, address indexed user, uint256 amount);
    event RewardClaimed(address indexed referrer, uint256 amount);
    event ReferrerActivated(address indexed referrer);
    
    constructor(address tzsAddress) Ownable(msg.sender) {
        if (tzsAddress == address(0)) revert ZeroAddress();
        stablecoin = IERC20(tzsAddress);
    }
    
    /**
     * @notice Set referrer for a user (can only be set once)
     * @param referrer Address of the referrer
     */
    function setReferrer(address referrer) external {
        if (referrer == address(0)) revert ZeroAddress();
        if (referrals[msg.sender] != address(0)) revert AlreadySet();
        if (referrer == msg.sender) revert CannotReferSelf();
        
        referrals[msg.sender] = referrer;
        referrers[referrer].totalReferrals++;
        referredUsers[referrer].push(msg.sender);
        
        if (!referrers[referrer].isActive) {
            referrers[referrer].isActive = true;
            emit ReferrerActivated(referrer);
        }
        
        emit ReferrerSet(msg.sender, referrer);
    }
    
    /**
     * @notice Process referral reward (called by betting contracts)
     * @param user Address of the user placing bet
     * @param betAmount Amount of the bet
     */
    function processReferralReward(address user, uint256 betAmount) external onlyOwner {
        if (betAmount < MIN_BET_FOR_REWARD) return;
        
        address referrer = referrals[user];
        if (referrer == address(0)) return;
        
        uint256 reward = (betAmount * REFERRAL_REWARD_RATE) / 10000;
        
        referrers[referrer].pendingRewards += reward;
        referrers[referrer].totalEarnings += reward;
        
        emit RewardEarned(referrer, user, reward);
    }
    
    /**
     * @notice Claim pending referral rewards
     */
    function claimRewards() external nonReentrant {
        ReferrerInfo storage info = referrers[msg.sender];
        uint256 pending = info.pendingRewards;
        
        if (pending == 0) revert ZeroAmount();
        
        info.pendingRewards = 0;
        totalRewardsDistributed += pending;
        
        stablecoin.safeTransfer(msg.sender, pending);
        
        emit RewardClaimed(msg.sender, pending);
    }
    
    /**
     * @notice Get referrer information
     * @param referrer Address of the referrer
     */
    function getReferrerInfo(address referrer) external view returns (
        uint256 totalReferrals,
        uint256 totalEarnings,
        uint256 pendingRewards,
        bool isActive,
        uint256 referredCount
    ) {
        ReferrerInfo memory info = referrers[referrer];
        return (
            info.totalReferrals,
            info.totalEarnings,
            info.pendingRewards,
            info.isActive,
            referredUsers[referrer].length
        );
    }
    
    /**
     * @notice Get referred users for a referrer
     * @param referrer Address of the referrer
     */
    function getReferredUsers(address referrer) external view returns (address[] memory) {
        return referredUsers[referrer];
    }
    
    /**
     * @notice Check if user has a referrer
     * @param user Address to check
     */
    function hasReferrer(address user) external view returns (bool) {
        return referrals[user] != address(0);
    }
    
    /**
     * @notice Fund the referral pool
     * @param amount Amount to fund
     */
    function fundPool(uint256 amount) external onlyOwner {
        if (amount == 0) revert ZeroAmount();
        stablecoin.safeTransferFrom(msg.sender, address(this), amount);
    }
    
    /**
     * @notice Get contract balance
     */
    function getBalance() external view returns (uint256) {
        return stablecoin.balanceOf(address(this));
    }
}

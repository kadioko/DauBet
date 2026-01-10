// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title Prediction Markets
 * @dev Advanced prediction markets for sports, politics, crypto, and events
 * Features: Market creation, betting, resolution, liquidity provision
 */
contract PredictionMarkets is ReentrancyGuard, Ownable, Pausable {
    using SafeERC20 for IERC20;
    error MarketNotFound();
    error MarketClosed();
    error MarketAlreadyResolved();
    error InvalidOutcome();
    error InsufficientLiquidity();
    error UnauthorizedResolver();
    error MarketNotExpired();
    error InvalidTimeframe();
    error MinimumBetNotMet();
    error ZeroAddress();
    error ZeroAmount();
    error EmptyString();
    error InvalidArray();

    IERC20 public immutable stablecoin;
    
    uint256 public marketCounter;
    uint256 public constant MIN_BET = 1e18; // 1 TZS
    uint256 public constant PLATFORM_FEE = 250; // 2.5%
    uint256 public constant RESOLVER_FEE = 100; // 1%
    
    enum MarketCategory { Sports, Politics, Crypto, Entertainment, Weather, Economics, Technology }
    enum MarketStatus { Active, Closed, Resolved, Disputed }
    enum OutcomeType { Binary, Multiple }

    struct Market {
        uint256 id;
        string title;
        string description;
        MarketCategory category;
        OutcomeType outcomeType;
        string[] outcomes;
        uint256[] totalBets;
        uint256 totalVolume;
        uint256 createdAt;
        uint256 closingTime;
        uint256 resolutionTime;
        MarketStatus status;
        uint256 resolvedOutcome;
        address creator;
        address resolver;
        bool feesDistributed;
        string imageUrl;
        string[] tags;
    }

    struct Position {
        uint256 marketId;
        uint256 outcome;
        uint256 amount;
        uint256 shares;
        uint256 timestamp;
        bool claimed;
    }

    struct UserStats {
        uint256 totalBets;
        uint256 totalVolume;
        uint256 winCount;
        uint256 lossCount;
        uint256 totalEarnings;
        uint256 totalFees;
    }

    mapping(uint256 => Market) public markets;
    mapping(uint256 => mapping(uint256 => mapping(address => uint256))) public userShares; // marketId -> outcome -> user -> shares
    mapping(address => Position[]) public userPositions;
    mapping(address => UserStats) public userStats;
    mapping(address => bool) public authorizedResolvers;
    mapping(uint256 => uint256) public marketLiquidity; // Market -> total liquidity
    
    event MarketCreated(
        uint256 indexed marketId,
        address indexed creator,
        string title,
        MarketCategory category,
        uint256 closingTime
    );
    
    event BetPlaced(
        uint256 indexed marketId,
        address indexed user,
        uint256 outcome,
        uint256 amount,
        uint256 shares
    );
    
    event MarketResolved(
        uint256 indexed marketId,
        uint256 winningOutcome,
        address resolver
    );
    
    event WinningsClaimed(
        uint256 indexed marketId,
        address indexed user,
        uint256 amount
    );
    
    event LiquidityAdded(
        uint256 indexed marketId,
        address indexed provider,
        uint256 amount
    );

    constructor(address _stablecoin) Ownable(msg.sender) {
        if (_stablecoin == address(0)) revert ZeroAddress();
        stablecoin = IERC20(_stablecoin);
        authorizedResolvers[msg.sender] = true;
    }

    /**
     * @dev Create a new prediction market
     */
    function createMarket(
        string memory _title,
        string memory _description,
        MarketCategory _category,
        string[] memory _outcomes,
        uint256 _closingTime,
        uint256 _resolutionTime,
        address _resolver,
        string memory _imageUrl,
        string[] memory _tags
    ) external returns (uint256) {
        if (_closingTime <= block.timestamp) revert InvalidTimeframe();
        if (_resolutionTime <= _closingTime) revert InvalidTimeframe();
        if (_outcomes.length < 2) revert InvalidOutcome();
        
        uint256 marketId = ++marketCounter;
        
        Market storage market = markets[marketId];
        market.id = marketId;
        market.title = _title;
        market.description = _description;
        market.category = _category;
        market.outcomeType = _outcomes.length == 2 ? OutcomeType.Binary : OutcomeType.Multiple;
        market.outcomes = _outcomes;
        market.totalBets = new uint256[](_outcomes.length);
        market.createdAt = block.timestamp;
        market.closingTime = _closingTime;
        market.resolutionTime = _resolutionTime;
        market.status = MarketStatus.Active;
        market.creator = msg.sender;
        market.resolver = _resolver != address(0) ? _resolver : msg.sender;
        market.imageUrl = _imageUrl;
        market.tags = _tags;
        
        emit MarketCreated(marketId, msg.sender, _title, _category, _closingTime);
        return marketId;
    }

    /**
     * @dev Place a bet on a market outcome
     */
    function placeBet(
        uint256 _marketId,
        uint256 _outcome,
        uint256 _amount
    ) external nonReentrant whenNotPaused {
        if (_amount == 0) revert ZeroAmount();
        Market storage market = markets[_marketId];
        if (market.id == 0) revert MarketNotFound();
        if (block.timestamp >= market.closingTime) revert MarketClosed();
        if (market.status != MarketStatus.Active) revert MarketClosed();
        if (_outcome >= market.outcomes.length) revert InvalidOutcome();
        if (_amount < MIN_BET) revert MinimumBetNotMet();
        
        // Transfer tokens from user
        stablecoin.safeTransferFrom(msg.sender, address(this), _amount);
        
        // Calculate shares based on current odds
        uint256 shares = calculateShares(_marketId, _outcome, _amount);
        
        // Update market data
        market.totalBets[_outcome] += _amount;
        market.totalVolume += _amount;
        userShares[_marketId][_outcome][msg.sender] += shares;
        
        // Record position
        userPositions[msg.sender].push(Position({
            marketId: _marketId,
            outcome: _outcome,
            amount: _amount,
            shares: shares,
            timestamp: block.timestamp,
            claimed: false
        }));
        
        // Update user stats
        UserStats storage stats = userStats[msg.sender];
        stats.totalBets++;
        stats.totalVolume += _amount;
        
        emit BetPlaced(_marketId, msg.sender, _outcome, _amount, shares);
    }

    /**
     * @dev Calculate shares based on current market odds
     */
    function calculateShares(
        uint256 _marketId,
        uint256 _outcome,
        uint256 _amount
    ) public view returns (uint256) {
        Market storage market = markets[_marketId];
        uint256 totalVolume = market.totalVolume;
        
        if (totalVolume == 0) {
            return _amount; // First bet gets 1:1 shares
        }
        
        uint256 outcomeTotal = market.totalBets[_outcome];
        uint256 impliedProbability = (outcomeTotal * 1e18) / totalVolume;
        
        // Simplified AMM formula - more sophisticated pricing can be implemented
        uint256 baseShares = _amount;
        if (impliedProbability > 0) {
            baseShares = (_amount * 1e18) / (1e18 + impliedProbability / 10);
        }
        
        return baseShares;
    }

    /**
     * @dev Resolve a market with the winning outcome
     */
    function resolveMarket(
        uint256 _marketId,
        uint256 _winningOutcome
    ) external {
        Market storage market = markets[_marketId];
        if (market.id == 0) revert MarketNotFound();
        if (msg.sender != market.resolver && !authorizedResolvers[msg.sender]) {
            revert UnauthorizedResolver();
        }
        if (block.timestamp < market.resolutionTime) revert MarketNotExpired();
        if (market.status == MarketStatus.Resolved) revert MarketAlreadyResolved();
        if (_winningOutcome >= market.outcomes.length) revert InvalidOutcome();
        
        market.status = MarketStatus.Resolved;
        market.resolvedOutcome = _winningOutcome;
        
        emit MarketResolved(_marketId, _winningOutcome, msg.sender);
    }

    /**
     * @dev Claim winnings from a resolved market
     */
    function claimWinnings(uint256 _marketId) external nonReentrant {
        Market storage market = markets[_marketId];
        if (market.status != MarketStatus.Resolved) revert MarketNotFound();
        
        uint256 winningShares = userShares[_marketId][market.resolvedOutcome][msg.sender];
        if (winningShares == 0) return;
        
        // Calculate payout
        uint256 totalWinningShares = getTotalShares(_marketId, market.resolvedOutcome);
        uint256 totalPayout = market.totalVolume;
        
        // Deduct platform and resolver fees
        uint256 platformFeeAmount = (totalPayout * PLATFORM_FEE) / 10000;
        uint256 resolverFeeAmount = (totalPayout * RESOLVER_FEE) / 10000;
        uint256 netPayout = totalPayout - platformFeeAmount - resolverFeeAmount;
        
        uint256 userPayout = (netPayout * winningShares) / totalWinningShares;
        
        // Reset user shares
        userShares[_marketId][market.resolvedOutcome][msg.sender] = 0;
        
        // Update user stats
        UserStats storage stats = userStats[msg.sender];
        stats.winCount++;
        stats.totalEarnings += userPayout;
        
        // Transfer winnings
        stablecoin.safeTransfer(msg.sender, userPayout);
        
        // Distribute fees (first time only)
        if (!market.feesDistributed) {
            market.feesDistributed = true;
            stablecoin.safeTransfer(owner(), platformFeeAmount);
            stablecoin.safeTransfer(market.resolver, resolverFeeAmount);
        }
        
        emit WinningsClaimed(_marketId, msg.sender, userPayout);
    }

    /**
     * @dev Add liquidity to a market for better odds
     */
    function addLiquidity(uint256 _marketId, uint256 _amount) external {
        Market storage market = markets[_marketId];
        if (market.id == 0) revert MarketNotFound();
        if (market.status != MarketStatus.Active) revert MarketClosed();
        
        stablecoin.transferFrom(msg.sender, address(this), _amount);
        marketLiquidity[_marketId] += _amount;
        
        emit LiquidityAdded(_marketId, msg.sender, _amount);
    }

    /**
     * @dev Get total shares for an outcome
     */
    function getTotalShares(uint256 _marketId, uint256 _outcome) public view returns (uint256) {
        // This would need to be tracked in mappings for gas efficiency
        // Simplified for demo - in production, maintain running totals
        return markets[_marketId].totalBets[_outcome];
    }

    /**
     * @dev Get market odds for all outcomes
     */
    function getMarketOdds(uint256 _marketId) external view returns (uint256[] memory) {
        Market storage market = markets[_marketId];
        uint256[] memory odds = new uint256[](market.outcomes.length);
        
        if (market.totalVolume == 0) {
            // Equal odds when no bets placed
            for (uint256 i = 0; i < odds.length; i++) {
                odds[i] = 1e18 / market.outcomes.length;
            }
            return odds;
        }
        
        for (uint256 i = 0; i < market.outcomes.length; i++) {
            odds[i] = (market.totalBets[i] * 1e18) / market.totalVolume;
        }
        
        return odds;
    }

    /**
     * @dev Get user positions for a market
     */
    function getUserPositions(address _user, uint256 _marketId) external view returns (Position[] memory) {
        Position[] memory allPositions = userPositions[_user];
        uint256 count = 0;
        
        // Count relevant positions
        for (uint256 i = 0; i < allPositions.length; i++) {
            if (allPositions[i].marketId == _marketId) {
                count++;
            }
        }
        
        // Build result array
        Position[] memory result = new Position[](count);
        uint256 index = 0;
        
        for (uint256 i = 0; i < allPositions.length; i++) {
            if (allPositions[i].marketId == _marketId) {
                result[index] = allPositions[i];
                index++;
            }
        }
        
        return result;
    }

    /**
     * @dev Admin functions
     */
    function setAuthorizedResolver(address _resolver, bool _authorized) external onlyOwner {
        authorizedResolvers[_resolver] = _authorized;
    }
    
    function emergencyCloseMarket(uint256 _marketId) external onlyOwner {
        markets[_marketId].status = MarketStatus.Closed;
    }
    
    function getMarketsByCategory(MarketCategory _category) external view returns (uint256[] memory) {
        uint256 count = 0;
        
        // Count markets in category
        for (uint256 i = 1; i <= marketCounter; i++) {
            if (markets[i].category == _category && markets[i].status == MarketStatus.Active) {
                count++;
            }
        }
        
        // Build result array
        uint256[] memory result = new uint256[](count);
        uint256 index = 0;
        
        for (uint256 i = 1; i <= marketCounter; i++) {
            if (markets[i].category == _category && markets[i].status == MarketStatus.Active) {
                result[index] = i;
                index++;
            }
        }
        
        return result;
    }

    /**
     * @dev Pause the contract (emergency stop)
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause the contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }
}

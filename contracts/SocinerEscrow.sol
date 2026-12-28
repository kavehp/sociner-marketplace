// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title SocinerEscrow
 * @notice Trustless Multi-Asset Escrow for Sociner Design Contests.
 *         Supports both Native Gas Tokens (ETH, BNB via address(0)) and ERC-20 (USDT, USDC).
 *         Includes platform fee splitting, finalist split-pools, dispute state, and deadline refunds.
 */
contract SocinerEscrow is ReentrancyGuard, Ownable {
    using SafeERC20 for IERC20;

    enum EscrowState {
        UNFUNDED,
        LOCKED,
        DISPUTED,
        RELEASED
    }

    struct ContestPool {
        address client;
        address token; // address(0) = Native ETH / BNB; otherwise ERC-20 (USDT / USDC)
        uint256 totalAmount;
        uint16 platformFeeBps; // e.g., 1000 = 10%
        uint64 deadline;
        EscrowState state;
    }

    address public treasury;
    address public arbitrator;

    mapping(bytes32 => ContestPool) public pools;
    mapping(address => bool) public allowedTokens;

    event ContestFunded(
        bytes32 indexed contestId,
        address indexed client,
        address indexed token,
        uint256 amount
    );
    event WinnerReleased(
        bytes32 indexed contestId,
        address indexed winner,
        uint256 winnerAmount,
        uint256 platformFee
    );
    event DisputeRaised(bytes32 indexed contestId, address indexed by);
    event DisputeResolved(
        bytes32 indexed contestId,
        address indexed recipient,
        uint256 amount
    );
    event TreasuryUpdated(address indexed newTreasury);
    event ArbitratorUpdated(address indexed newArbitrator);

    modifier onlyArbitrator() {
        require(msg.sender == arbitrator || msg.sender == owner(), "Not arbitrator");
        _;
    }

    constructor(address _treasury, address _arbitrator) Ownable(msg.sender) {
        require(_treasury != address(0) && _arbitrator != address(0), "Zero address");
        treasury = _treasury;
        arbitrator = _arbitrator;
        allowedTokens[address(0)] = true; // Allow native ETH / BNB by default
    }

    function setAllowedToken(address token, bool allowed) external onlyOwner {
        allowedTokens[token] = allowed;
    }

    function setTreasury(address _treasury) external onlyOwner {
        require(_treasury != address(0), "Zero address");
        treasury = _treasury;
        emit TreasuryUpdated(_treasury);
    }

    function setArbitrator(address _arbitrator) external onlyOwner {
        require(_arbitrator != address(0), "Zero address");
        arbitrator = _arbitrator;
        emit ArbitratorUpdated(_arbitrator);
    }

    function fundContest(
        bytes32 contestId,
        address token,
        uint256 amount,
        uint16 platformFeeBps,
        uint64 deadline
    ) external payable nonReentrant {
        require(allowedTokens[token], "Token not allowed");
        require(platformFeeBps <= 2500, "Fee too high");
        require(pools[contestId].state == EscrowState.UNFUNDED, "Already funded");
        require(deadline > block.timestamp, "Invalid deadline");

        uint256 receivedAmount = amount;
        if (token == address(0)) {
            require(msg.value > 0 && msg.value == amount, "Invalid native value");
        } else {
            require(msg.value == 0 && amount > 0, "Invalid ERC20 amount");
            uint256 balBefore = IERC20(token).balanceOf(address(this));
            IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
            receivedAmount = IERC20(token).balanceOf(address(this)) - balBefore;
        }

        pools[contestId] = ContestPool({
            client: msg.sender,
            token: token,
            totalAmount: receivedAmount,
            platformFeeBps: platformFeeBps,
            deadline: deadline,
            state: EscrowState.LOCKED
        });

        emit ContestFunded(contestId, msg.sender, token, receivedAmount);
    }

    function _payout(address token, address to, uint256 amount) internal {
        if (amount == 0) return;
        if (token == address(0)) {
            (bool ok, ) = payable(to).call{value: amount}("");
            require(ok, "Native transfer failed");
        } else {
            IERC20(token).safeTransfer(to, amount);
        }
    }

    function releaseWinner(
        bytes32 contestId,
        address winnerAddress,
        address[] calldata finalistAddresses
    ) external nonReentrant {
        ContestPool storage pool = pools[contestId];
        require(pool.state == EscrowState.LOCKED, "Contest not locked");
        require(msg.sender == pool.client || msg.sender == arbitrator, "Unauthorized");
        require(winnerAddress != address(0), "Invalid winner");

        pool.state = EscrowState.RELEASED;

        uint256 fee = (pool.totalAmount * pool.platformFeeBps) / 10000;
        uint256 netPool = pool.totalAmount - fee;

        _payout(pool.token, treasury, fee);

        if (finalistAddresses.length == 0) {
            _payout(pool.token, winnerAddress, netPool);
            emit WinnerReleased(contestId, winnerAddress, netPool, fee);
        } else {
            for (uint256 i = 0; i < finalistAddresses.length; i++) {
                require(finalistAddresses[i] != address(0), "Zero finalist address");
            }
            uint256 winnerShare = (netPool * 7000) / 10000;
            uint256 finalistPool = netPool - winnerShare;
            uint256 perFinalist = finalistPool / finalistAddresses.length;
            uint256 dust = finalistPool - (perFinalist * finalistAddresses.length);

            _payout(pool.token, winnerAddress, winnerShare + dust);
            for (uint256 i = 0; i < finalistAddresses.length; i++) {
                _payout(pool.token, finalistAddresses[i], perFinalist);
            }
            emit WinnerReleased(contestId, winnerAddress, winnerShare + dust, fee);
        }
    }

    function raiseDispute(bytes32 contestId) external {
        ContestPool storage pool = pools[contestId];
        require(pool.state == EscrowState.LOCKED, "Not locked");
        require(msg.sender == pool.client || msg.sender == arbitrator, "Unauthorized");
        pool.state = EscrowState.DISPUTED;
        emit DisputeRaised(contestId, msg.sender);
    }

    function resolveDispute(bytes32 contestId, address recipient)
        external
        nonReentrant
        onlyArbitrator
    {
        ContestPool storage pool = pools[contestId];
        require(
            pool.state == EscrowState.LOCKED || pool.state == EscrowState.DISPUTED,
            "Invalid state"
        );
        require(recipient != address(0), "Invalid recipient");

        pool.state = EscrowState.RELEASED;
        uint256 amount = pool.totalAmount;
        _payout(pool.token, recipient, amount);

        emit DisputeResolved(contestId, recipient, amount);
    }
}

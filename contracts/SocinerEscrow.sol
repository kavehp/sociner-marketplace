// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title SocinerEscrow
 * @notice Trustless L2 Escrow for Sociner Design Contests (Base / Polygon USDC & USDT).
 *         Supports automatic platform fee splitting, finalist split-pools, and arbitrator dispute resolution.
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
        address token;
        uint256 totalAmount;
        uint16 platformFeeBps; // e.g., 1000 = 10%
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
    event DisputeResolved(
        bytes32 indexed contestId,
        address indexed recipient,
        uint256 amount
    );

    modifier onlyArbitrator() {
        require(msg.sender == arbitrator || msg.sender == owner(), "Not arbitrator");
        _;
    }

    constructor(address _treasury, address _arbitrator) Ownable(msg.sender) {
        require(_treasury != address(0) && _arbitrator != address(0), "Zero address");
        treasury = _treasury;
        arbitrator = _arbitrator;
    }

    function setAllowedToken(address token, bool allowed) external onlyOwner {
        allowedTokens[token] = allowed;
    }

    function fundContest(
        bytes32 contestId,
        address token,
        uint256 amount,
        uint16 platformFeeBps
    ) external nonReentrant {
        require(allowedTokens[token], "Token not allowed");
        require(amount > 0, "Amount must be > 0");
        require(platformFeeBps <= 2500, "Fee too high");
        require(pools[contestId].state == EscrowState.UNFUNDED, "Already funded");

        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);

        pools[contestId] = ContestPool({
            client: msg.sender,
            token: token,
            totalAmount: amount,
            platformFeeBps: platformFeeBps,
            state: EscrowState.LOCKED
        });

        emit ContestFunded(contestId, msg.sender, token, amount);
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

        if (fee > 0) {
            IERC20(pool.token).safeTransfer(treasury, fee);
        }

        if (finalistAddresses.length == 0) {
            IERC20(pool.token).safeTransfer(winnerAddress, netPool);
            emit WinnerReleased(contestId, winnerAddress, netPool, fee);
        } else {
            // 70% to 1st place winner, 30% split equally among finalists
            uint256 winnerShare = (netPool * 7000) / 10000;
            uint256 finalistPool = netPool - winnerShare;
            uint256 perFinalist = finalistPool / finalistAddresses.length;

            IERC20(pool.token).safeTransfer(winnerAddress, winnerShare);
            for (uint256 i = 0; i < finalistAddresses.length; i++) {
                if (finalistAddresses[i] != address(0)) {
                    IERC20(pool.token).safeTransfer(finalistAddresses[i], perFinalist);
                }
            }
            emit WinnerReleased(contestId, winnerAddress, winnerShare, fee);
        }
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
        IERC20(pool.token).safeTransfer(recipient, amount);

        emit DisputeResolved(contestId, recipient, amount);
    }
}

export const SOCINER_ESCROW_ABI = [
  {
    type: "function",
    name: "fundContest",
    stateMutability: "payable",
    inputs: [
      { name: "contestId", type: "bytes32" },
      { name: "token", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "platformFeeBps", type: "uint16" },
      { name: "deadline", type: "uint64" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "releaseWinner",
    stateMutability: "nonpayable",
    inputs: [
      { name: "contestId", type: "bytes32" },
      { name: "winnerAddress", type: "address" },
      { name: "finalistAddresses", type: "address[]" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "raiseDispute",
    stateMutability: "nonpayable",
    inputs: [{ name: "contestId", type: "bytes32" }],
    outputs: [],
  },
  {
    type: "function",
    name: "resolveDispute",
    stateMutability: "nonpayable",
    inputs: [
      { name: "contestId", type: "bytes32" },
      { name: "recipient", type: "address" },
    ],
    outputs: [],
  },
] as const;

export const SOCINER_ESCROW_ABI = [
  {
    type: "function",
    name: "fundContest",
    stateMutability: "nonpayable",
    inputs: [
      { name: "contestId", type: "bytes32" },
      { name: "token", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "platformFeeBps", type: "uint16" },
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
    name: "resolveDispute",
    stateMutability: "nonpayable",
    inputs: [
      { name: "contestId", type: "bytes32" },
      { name: "recipient", type: "address" },
    ],
    outputs: [],
  },
] as const;

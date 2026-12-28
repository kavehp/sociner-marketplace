import { http, createConfig } from "wagmi";
import { mainnet, bsc, base, polygon, arbitrum } from "wagmi/chains";

export const wagmiConfig = createConfig({
  chains: [mainnet, bsc, base, polygon, arbitrum],
  transports: {
    [mainnet.id]: http(),
    [bsc.id]: http(),
    [base.id]: http(),
    [polygon.id]: http(),
    [arbitrum.id]: http(),
  },
});

export const EXPLORER_URLS: Record<number, string> = {
  [mainnet.id]: "https://etherscan.io/tx/",
  [bsc.id]: "https://bscscan.com/tx/",
  [base.id]: "https://basescan.org/tx/",
  [polygon.id]: "https://polygonscan.com/tx/",
  [arbitrum.id]: "https://arbiscan.io/tx/",
  // Non-EVM Network IDs for Exchange / Gateway Escrow
  0: "https://mempool.space/tx/", // BTC
  728126428: "https://tronscan.org/#/transaction/", // TRON (TRC-20)
  101: "https://solscan.io/tx/", // Solana
};

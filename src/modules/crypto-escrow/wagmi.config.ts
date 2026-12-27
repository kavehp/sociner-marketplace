import { http, createConfig } from "wagmi";
import { base, polygon, arbitrum } from "wagmi/chains";

export const wagmiConfig = createConfig({
  chains: [base, polygon, arbitrum],
  transports: {
    [base.id]: http(),
    [polygon.id]: http(),
    [arbitrum.id]: http(),
  },
});

export const EXPLORER_URLS: Record<number, string> = {
  [base.id]: "https://basescan.org/tx/",
  [polygon.id]: "https://polygonscan.com/tx/",
  [arbitrum.id]: "https://arbiscan.io/tx/",
};

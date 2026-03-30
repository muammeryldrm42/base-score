import { type Abi } from "viem";
import { base } from "wagmi/chains";

// ============================================
// IMPORTANT: Update this after deploying via Remix
// ============================================
export const CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000" as `0x${string}`;

export const TREASURY_ADDRESS = "0xB68caDE785359874280859d1650d9Ad92315B916" as `0x${string}`;

export const MINT_PRICE = BigInt("500000000000000"); // 0.0005 ETH in wei

export const BASE_CHAIN = base;

export const NEYNAR_HUB_URL = "https://api.neynar.com/v2";

// NFT metadata base URL - update after deploy
export const METADATA_BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://basescore.vercel.app";

export const CONTRACT_ABI: Abi = [
  {
    inputs: [
      { internalType: "uint256", name: "score", type: "uint256" },
      { internalType: "string", name: "uri", type: "string" },
    ],
    name: "mintScore",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "scores",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "lastMintTime",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "mintPrice",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalMinted",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "treasury",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "user", type: "address" },
      { indexed: false, internalType: "uint256", name: "tokenId", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "score", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "timestamp", type: "uint256" },
    ],
    name: "ScoreMinted",
    type: "event",
  },
];

// Score weights
export const SCORE_WEIGHTS = {
  farcaster: 0.35,
  onchain: 0.35,
  checkin: 0.20,
  walletAge: 0.10,
};

// Score tier labels
export function getScoreTier(score: number): { label: string; color: string } {
  if (score >= 90) return { label: "LEGENDARY", color: "#FFB800" };
  if (score >= 75) return { label: "ELITE", color: "#00D395" };
  if (score >= 50) return { label: "SOLID", color: "#0052FF" };
  if (score >= 25) return { label: "RISING", color: "#8B5CF6" };
  return { label: "NEWCOMER", color: "#6B6F7E" };
}

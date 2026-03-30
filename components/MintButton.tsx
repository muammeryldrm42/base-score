"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  useWriteContract,
  useWaitForTransactionReceipt,
  useAccount,
} from "wagmi";
import { parseEther } from "viem";
import {
  CONTRACT_ADDRESS,
  CONTRACT_ABI,
  MINT_PRICE,
  METADATA_BASE_URL,
} from "@/lib/config";
import type { ScoreBreakdown } from "@/lib/scoring";
import { getScoreTier } from "@/lib/config";

interface MintButtonProps {
  score: ScoreBreakdown | null;
}

export default function MintButton({ score }: MintButtonProps) {
  const { address } = useAccount();
  const [minted, setMinted] = useState(false);

  const { data: hash, writeContract, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const handleMint = async () => {
    if (!score || !address) return;

    const tokenURI = `${METADATA_BASE_URL}/api/nft-metadata/${Date.now()}`;

    writeContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: "mintScore",
      args: [BigInt(score.total), tokenURI],
      value: MINT_PRICE,
    });
  };

  if (isSuccess && !minted) {
    setMinted(true);
  }

  if (!score || !address) return null;

  const tier = getScoreTier(score.total);
  const isContractSet =
    CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.6 }}
      className="glass-card p-6 sm:p-8"
    >
      <div className="mb-6">
        <h3 className="font-display text-xs font-bold tracking-[0.15em] text-base-muted">
          MINT YOUR SCORE
        </h3>
        <p className="font-body text-sm text-base-text/60 mt-1">
          Immortalize your reputation as an NFT on Base
        </p>
      </div>

      {/* Preview card */}
      <div className="mb-6 rounded-xl bg-base-dark/80 border border-base-border/50 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="h-12 w-12 rounded-xl flex items-center justify-center font-display text-xl font-bold"
              style={{
                backgroundColor: `${tier.color}15`,
                border: `1px solid ${tier.color}30`,
                color: tier.color,
              }}
            >
              {score.total}
            </div>
            <div>
              <p className="font-body text-sm font-medium text-base-text">
                Base Score NFT
              </p>
              <p
                className="font-mono text-xs font-bold tracking-wider"
                style={{ color: tier.color }}
              >
                {tier.label}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-mono text-lg font-bold text-base-text">
              0.0005
            </p>
            <p className="font-mono text-[10px] text-base-muted">ETH</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-base-muted font-mono">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="7" r="5.5" stroke="#0052FF" strokeWidth="1" />
            <circle cx="7" cy="7" r="2" fill="#0052FF" />
          </svg>
          <span>Base Chain · ERC-721</span>
        </div>
      </div>

      {/* Mint button */}
      {!isContractSet ? (
        <div className="rounded-xl bg-base-warning/5 border border-base-warning/20 p-4 text-center">
          <p className="font-mono text-xs text-base-warning">
            ⚠ CONTRACT NOT YET DEPLOYED
          </p>
          <p className="font-body text-xs text-base-muted mt-1">
            Deploy the contract via Remix and update the address in lib/config.ts
          </p>
        </div>
      ) : minted || isSuccess ? (
        <div className="rounded-xl bg-base-success/10 border border-base-success/20 p-4 text-center">
          <p className="font-display text-sm font-bold text-base-success tracking-wider">
            ✓ SCORE MINTED!
          </p>
          {hash && (
            <a
              href={`https://basescan.org/tx/${hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-base-blue mt-2 inline-block hover:underline"
            >
              View on BaseScan →
            </a>
          )}
        </div>
      ) : (
        <button
          onClick={handleMint}
          disabled={isPending || isConfirming}
          className="btn-primary w-full text-sm tracking-wider"
        >
          {isPending ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeDasharray="30 70"
                />
              </svg>
              CONFIRM IN WALLET...
            </span>
          ) : isConfirming ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeDasharray="30 70"
                />
              </svg>
              MINTING...
            </span>
          ) : (
            <span>MINT SCORE · 0.0005 ETH</span>
          )}
        </button>
      )}

      {error && (
        <p className="mt-3 font-mono text-xs text-base-danger text-center">
          {error.message?.includes("User rejected")
            ? "Transaction cancelled"
            : "Mint failed — try again"}
        </p>
      )}
    </motion.div>
  );
}

"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { motion } from "framer-motion";

export default function LandingHero() {
  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col items-center justify-center px-4 text-center">
      {/* Decorative rings */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="relative mb-10"
      >
        <svg width="180" height="180" viewBox="0 0 180 180" className="opacity-60">
          <circle
            cx="90"
            cy="90"
            r="80"
            fill="none"
            stroke="#1E2028"
            strokeWidth="3"
          />
          <circle
            cx="90"
            cy="90"
            r="60"
            fill="none"
            stroke="#0052FF20"
            strokeWidth="2"
          />
          <circle
            cx="90"
            cy="90"
            r="40"
            fill="none"
            stroke="#0052FF"
            strokeWidth="4"
            strokeDasharray="12 8"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 90 90"
              to="360 90 90"
              dur="20s"
              repeatCount="indefinite"
            />
          </circle>
          <circle cx="90" cy="90" r="12" fill="#0052FF" opacity="0.8" />
        </svg>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wider text-base-text mb-3">
          BASE SCORE
        </h1>
        <div className="h-[1px] w-16 bg-base-blue mx-auto mb-4" />
        <p className="font-body text-base text-base-muted max-w-md mx-auto leading-relaxed mb-2">
          Your on-chain reputation on Base.
        </p>
        <p className="font-body text-sm text-base-muted/60 max-w-sm mx-auto leading-relaxed mb-10">
          Connect your wallet to see your Farcaster + Base activity score. 
          Check in daily to grow your streak. Mint your score as an NFT.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
      >
        <ConnectButton label="CONNECT WALLET" />
      </motion.div>

      {/* Feature pills */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="mt-16 flex flex-wrap justify-center gap-3"
      >
        {[
          "Farcaster Score",
          "Base Activity",
          "Daily Check-in",
          "Mint as NFT",
        ].map((feature) => (
          <span
            key={feature}
            className="rounded-full border border-base-border/50 bg-base-card/30 px-4 py-1.5 font-mono text-[11px] text-base-muted tracking-wide"
          >
            {feature}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

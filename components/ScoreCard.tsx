"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getScoreTier, SCORE_WEIGHTS } from "@/lib/config";
import type { ScoreBreakdown } from "@/lib/scoring";

interface ScoreCardProps {
  score: ScoreBreakdown | null;
  loading: boolean;
}

export default function ScoreCard({ score, loading }: ScoreCardProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const total = score?.total || 0;
  const tier = getScoreTier(total);

  // Animate score count up
  useEffect(() => {
    if (!score) return;
    let start = 0;
    const end = score.total;
    const duration = 1500;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setAnimatedScore(end);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [score]);

  // SVG ring calculations
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  if (loading) {
    return (
      <div className="glass-card p-8 sm:p-10">
        <div className="flex flex-col items-center gap-6">
          <div className="h-[200px] w-[200px] rounded-full bg-base-border/20 animate-pulse" />
          <div className="h-6 w-32 rounded bg-base-border/20 animate-pulse" />
          <div className="h-4 w-48 rounded bg-base-border/20 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!score) return null;

  const breakdownItems = [
    {
      label: "Farcaster",
      value: score.farcaster,
      weight: SCORE_WEIGHTS.farcaster,
      icon: "◈",
    },
    {
      label: "On-Chain",
      value: score.onchain,
      weight: SCORE_WEIGHTS.onchain,
      icon: "⬡",
    },
    {
      label: "Check-in",
      value: score.checkin,
      weight: SCORE_WEIGHTS.checkin,
      icon: "◉",
    },
    {
      label: "Wallet Age",
      value: score.walletAge,
      weight: SCORE_WEIGHTS.walletAge,
      icon: "◷",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="glass-card p-8 sm:p-10"
    >
      {/* Score Ring */}
      <div className="flex flex-col items-center">
        <div className="relative mb-6">
          <svg width="200" height="200" viewBox="0 0 200 200" className="transform -rotate-90">
            {/* Background ring */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#1E2028"
              strokeWidth="8"
            />
            {/* Score ring */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke={tier.color}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
              style={{
                filter: `drop-shadow(0 0 8px ${tier.color}40)`,
              }}
            />
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className="font-display text-5xl font-bold tabular-nums"
              style={{ color: tier.color }}
            >
              {animatedScore}
            </span>
            <span className="font-mono text-xs text-base-muted mt-1">/ 100</span>
          </div>
        </div>

        {/* Tier badge */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.8, type: "spring" }}
          className="mb-8 rounded-full px-5 py-1.5 text-xs font-display font-bold tracking-[0.2em]"
          style={{
            backgroundColor: `${tier.color}15`,
            border: `1px solid ${tier.color}30`,
            color: tier.color,
          }}
        >
          {tier.label}
        </motion.div>

        {/* Farcaster user info */}
        {score.details.farcasterRaw && (
          <div className="mb-8 flex items-center gap-3">
            {score.details.farcasterRaw.pfpUrl && (
              <img
                src={score.details.farcasterRaw.pfpUrl}
                alt=""
                className="h-8 w-8 rounded-full border border-base-border"
              />
            )}
            <div>
              <p className="font-body text-sm text-base-text font-medium">
                {score.details.farcasterRaw.displayName}
              </p>
              <p className="font-mono text-xs text-base-muted">
                @{score.details.farcasterRaw.username}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Breakdown */}
      <div className="space-y-4">
        <h3 className="font-display text-xs font-bold tracking-[0.15em] text-base-muted mb-4">
          SCORE BREAKDOWN
        </h3>
        {breakdownItems.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-sm opacity-50">{item.icon}</span>
                <span className="font-body text-sm text-base-text">{item.label}</span>
                <span className="font-mono text-[10px] text-base-muted">
                  ×{item.weight}
                </span>
              </div>
              <span className="font-mono text-sm font-semibold text-base-text">
                {item.value}
              </span>
            </div>
            <div className="stat-bar">
              <motion.div
                className="stat-bar-fill"
                initial={{ width: 0 }}
                animate={{ width: `${item.value}%` }}
                transition={{ delay: 0.5 + i * 0.15, duration: 0.8 }}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Raw stats */}
      {score.details.onchainRaw && (
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Transactions", value: score.details.onchainRaw.txCount.toLocaleString() },
            { label: "Contracts", value: score.details.onchainRaw.uniqueContracts.toLocaleString() },
            { label: "Deploys", value: score.details.onchainRaw.deployedContracts.toString() },
            { label: "Wallet Age", value: `${score.details.onchainRaw.walletAgeDays}d` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-base-dark/60 border border-base-border/50 p-3 text-center"
            >
              <p className="font-mono text-lg font-bold text-base-text">{stat.value}</p>
              <p className="font-mono text-[10px] text-base-muted tracking-wide mt-0.5">
                {stat.label.toUpperCase()}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Farcaster stats */}
      {score.details.farcasterRaw && (
        <div className="mt-3 grid grid-cols-3 gap-3">
          {[
            { label: "Followers", value: score.details.farcasterRaw.followerCount.toLocaleString() },
            { label: "Following", value: score.details.farcasterRaw.followingCount.toLocaleString() },
            { label: "Neynar Score", value: (score.details.farcasterRaw.neynarScore * 100).toFixed(0) + "%" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-base-dark/60 border border-base-border/50 p-3 text-center"
            >
              <p className="font-mono text-lg font-bold text-base-text">{stat.value}</p>
              <p className="font-mono text-[10px] text-base-muted tracking-wide mt-0.5">
                {stat.label.toUpperCase()}
              </p>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

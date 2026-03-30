"use client";

import { useCallback, useEffect, useState } from "react";
import { useAccount } from "wagmi";
import Header from "@/components/Header";
import LandingHero from "@/components/LandingHero";
import ScoreCard from "@/components/ScoreCard";
import CheckInButton from "@/components/CheckInButton";
import MintButton from "@/components/MintButton";
import type { ScoreBreakdown } from "@/lib/scoring";

export default function Home() {
  const { address, isConnected } = useAccount();
  const [score, setScore] = useState<ScoreBreakdown | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchScore = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/score?address=${address}`);
      if (!res.ok) throw new Error("Failed to fetch score");
      const data = await res.json();
      setScore(data.score);
    } catch (e) {
      console.error("Score fetch error:", e);
      setError("Failed to load score. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    if (isConnected && address) {
      fetchScore();
    } else {
      setScore(null);
    }
  }, [isConnected, address, fetchScore]);

  return (
    <main className="relative z-10 min-h-screen">
      <Header />

      {!isConnected ? (
        <LandingHero />
      ) : (
        <div className="mx-auto max-w-lg px-4 pt-24 pb-16 space-y-5">
          {error && (
            <div className="glass-card p-4 text-center">
              <p className="font-mono text-xs text-base-danger">{error}</p>
              <button
                onClick={fetchScore}
                className="font-mono text-xs text-base-blue mt-2 hover:underline"
              >
                Retry
              </button>
            </div>
          )}

          <ScoreCard score={score} loading={loading} />
          <CheckInButton address={address} onCheckin={fetchScore} />
          <MintButton score={score} />

          {/* Footer */}
          <div className="pt-6 text-center">
            <p className="font-mono text-[10px] text-base-muted/40 tracking-wider">
              BASE SCORE · ON-CHAIN REPUTATION
            </p>
            <p className="font-mono text-[10px] text-base-muted/30 mt-1">
              Built on Base · Powered by Farcaster
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

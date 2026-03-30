"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import type { CheckinData } from "@/lib/scoring";

interface CheckInProps {
  address: string | undefined;
  onCheckin: () => void;
}

export default function CheckInButton({ address, onCheckin }: CheckInProps) {
  const [checkinData, setCheckinData] = useState<CheckinData | null>(null);
  const [canCheckin, setCanCheckin] = useState(false);
  const [nextCheckin, setNextCheckin] = useState<number | null>(null);
  const [countdown, setCountdown] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const fetchCheckinData = useCallback(async () => {
    if (!address) return;
    setChecking(true);
    try {
      const res = await fetch(`/api/checkin?address=${address}`);
      const data = await res.json();
      setCheckinData(data.data);
      setCanCheckin(data.canCheckin);
      setNextCheckin(data.nextCheckin);
    } catch (e) {
      console.error("Fetch checkin error:", e);
    } finally {
      setChecking(false);
    }
  }, [address]);

  useEffect(() => {
    fetchCheckinData();
  }, [fetchCheckinData]);

  // Countdown timer
  useEffect(() => {
    if (!nextCheckin || canCheckin) {
      setCountdown("");
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const diff = nextCheckin - now;

      if (diff <= 0) {
        setCanCheckin(true);
        setCountdown("");
        clearInterval(interval);
        return;
      }

      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown(
        `${h.toString().padStart(2, "0")}:${m
          .toString()
          .padStart(2, "0")}:${s.toString().padStart(2, "0")}`
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [nextCheckin, canCheckin]);

  const handleCheckin = async () => {
    if (!address || !canCheckin) return;
    setLoading(true);

    try {
      const res = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });

      const data = await res.json();

      if (res.ok) {
        setCheckinData(data.data);
        setCanCheckin(false);
        setNextCheckin(data.nextCheckin);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        onCheckin();
      }
    } catch (e) {
      console.error("Check-in error:", e);
    } finally {
      setLoading(false);
    }
  };

  if (!address) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.6 }}
      className="glass-card p-6 sm:p-8"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display text-xs font-bold tracking-[0.15em] text-base-muted">
            DAILY CHECK-IN
          </h3>
          <p className="font-body text-sm text-base-text/60 mt-1">
            Check in every 24h to build your streak
          </p>
        </div>
        {checkinData && checkinData.currentStreak > 0 && (
          <div className="flex items-center gap-2 rounded-full bg-base-warning/10 border border-base-warning/20 px-4 py-1.5">
            <span className="text-lg streak-fire">🔥</span>
            <span className="font-mono text-sm font-bold text-base-warning">
              {checkinData.currentStreak}
            </span>
          </div>
        )}
      </div>

      {/* Stats row */}
      {checkinData && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="rounded-xl bg-base-dark/60 border border-base-border/50 p-3 text-center">
            <p className="font-mono text-xl font-bold text-base-warning streak-fire">
              {checkinData.currentStreak}
            </p>
            <p className="font-mono text-[10px] text-base-muted tracking-wide">STREAK</p>
          </div>
          <div className="rounded-xl bg-base-dark/60 border border-base-border/50 p-3 text-center">
            <p className="font-mono text-xl font-bold text-base-text">
              {checkinData.totalCheckins}
            </p>
            <p className="font-mono text-[10px] text-base-muted tracking-wide">TOTAL</p>
          </div>
          <div className="rounded-xl bg-base-dark/60 border border-base-border/50 p-3 text-center">
            <p className="font-mono text-xl font-bold text-base-success">
              {checkinData.longestStreak}
            </p>
            <p className="font-mono text-[10px] text-base-muted tracking-wide">BEST</p>
          </div>
        </div>
      )}

      {/* Check-in button */}
      <button
        onClick={handleCheckin}
        disabled={!canCheckin || loading || checking}
        className={`btn-primary w-full text-sm tracking-wider relative ${
          showSuccess ? "!bg-base-success" : ""
        }`}
      >
        {loading ? (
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
            CHECKING IN...
          </span>
        ) : showSuccess ? (
          <span>✓ CHECKED IN!</span>
        ) : canCheckin ? (
          <span>CHECK IN</span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <span>NEXT CHECK-IN</span>
            {countdown && (
              <span className="countdown text-base-text/80">{countdown}</span>
            )}
          </span>
        )}
      </button>
    </motion.div>
  );
}

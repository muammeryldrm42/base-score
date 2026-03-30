"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-base-border/50 bg-base-dark/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-base-blue/10 border border-base-blue/20">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="9" r="7" stroke="#0052FF" strokeWidth="2" />
              <circle cx="9" cy="9" r="3" fill="#0052FF" />
            </svg>
          </div>
          <div>
            <h1 className="font-display text-sm font-bold tracking-wider text-base-text">
              BASE SCORE
            </h1>
            <p className="font-mono text-[10px] text-base-muted tracking-wide">
              ON-CHAIN REPUTATION
            </p>
          </div>
        </div>

        {/* Wallet */}
        <ConnectButton
          chainStatus="icon"
          showBalance={false}
          accountStatus={{
            smallScreen: "avatar",
            largeScreen: "address",
          }}
        />
      </div>
    </header>
  );
}

"use client";

import { useEffect } from "react";

/**
 * Initializes the Farcaster Mini App SDK if running inside Warpcast.
 * Call sdk.actions.ready() to signal the frame is loaded.
 */
export function useFarcasterSDK() {
  useEffect(() => {
    async function initSDK() {
      try {
        // Dynamic import — only loads if available
        const { sdk } = await import("@farcaster/frame-sdk");
        await sdk.actions.ready();
      } catch {
        // Not inside Warpcast — ignore
      }
    }
    initSDK();
  }, []);
}

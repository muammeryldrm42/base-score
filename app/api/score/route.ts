import { NextRequest, NextResponse } from "next/server";
import { kv } from "@vercel/kv";
import {
  calculateTotalScore,
  type FarcasterData,
  type OnchainData,
  type CheckinData,
} from "@/lib/scoring";

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY || "";
const BASESCAN_API_KEY = process.env.BASESCAN_API_KEY || "";

async function getFarcasterData(address: string): Promise<FarcasterData | null> {
  try {
    // Look up user by verified address
    const res = await fetch(
      `https://api.neynar.com/v2/farcaster/user/bulk-by-address?addresses=${address}`,
      {
        headers: { accept: "application/json", api_key: NEYNAR_API_KEY },
        next: { revalidate: 300 },
      }
    );

    if (!res.ok) return null;
    const data = await res.json();

    const users = data[address.toLowerCase()];
    if (!users || users.length === 0) return null;

    const user = users[0];
    return {
      fid: user.fid,
      username: user.username,
      displayName: user.display_name,
      pfpUrl: user.pfp_url,
      followerCount: user.follower_count || 0,
      followingCount: user.following_count || 0,
      neynarScore: user.experimental?.neynar_user_score || 0,
      activeStatus: user.active_status || "inactive",
      verifiedAddresses: user.verified_addresses?.eth_addresses || [],
    };
  } catch (e) {
    console.error("Farcaster data error:", e);
    return null;
  }
}

async function getOnchainData(address: string): Promise<OnchainData | null> {
  try {
    // Get tx count from Basescan
    const txRes = await fetch(
      `https://api.basescan.org/api?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=1000&sort=asc&apikey=${BASESCAN_API_KEY}`,
      { next: { revalidate: 600 } }
    );

    const txData = await txRes.json();
    const txs = txData.result || [];

    if (!Array.isArray(txs)) {
      return {
        txCount: 0,
        uniqueContracts: 0,
        walletAgeDays: 0,
        hasBasename: false,
        deployedContracts: 0,
      };
    }

    const txCount = txs.length;

    // Unique contracts interacted with
    const uniqueContracts = new Set(
      txs.filter((tx: any) => tx.to && tx.to !== "").map((tx: any) => tx.to.toLowerCase())
    ).size;

    // Deployed contracts (to == empty means contract creation)
    const deployedContracts = txs.filter(
      (tx: any) => tx.to === "" || tx.to === null
    ).length;

    // Wallet age from first tx
    const firstTx = txs[0];
    const walletAgeDays = firstTx
      ? Math.floor((Date.now() / 1000 - parseInt(firstTx.timeStamp)) / 86400)
      : 0;

    // Check for Basename (Base ENS) - simplified check
    let hasBasename = false;
    try {
      const bnRes = await fetch(
        `https://api.basescan.org/api?module=account&action=tokennfttx&address=${address}&startblock=0&endblock=99999999&sort=desc&apikey=${BASESCAN_API_KEY}`,
        { next: { revalidate: 600 } }
      );
      const bnData = await bnRes.json();
      if (Array.isArray(bnData.result)) {
        hasBasename = bnData.result.some(
          (tx: any) =>
            tx.tokenName?.toLowerCase().includes("basename") ||
            tx.tokenName?.toLowerCase().includes("base name")
        );
      }
    } catch {}

    return {
      txCount,
      uniqueContracts,
      walletAgeDays,
      hasBasename,
      deployedContracts,
    };
  } catch (e) {
    console.error("Onchain data error:", e);
    return null;
  }
}

async function getCheckinData(address: string): Promise<CheckinData> {
  try {
    const key = `checkin:${address.toLowerCase()}`;
    const data = await kv.get<CheckinData>(key);
    return (
      data || {
        totalCheckins: 0,
        currentStreak: 0,
        longestStreak: 0,
        lastCheckin: null,
      }
    );
  } catch {
    return {
      totalCheckins: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastCheckin: null,
    };
  }
}

export async function GET(req: NextRequest) {
  const address = req.nextUrl.searchParams.get("address");

  if (!address) {
    return NextResponse.json({ error: "Address required" }, { status: 400 });
  }

  try {
    const [farcasterData, onchainData, checkinData] = await Promise.all([
      getFarcasterData(address),
      getOnchainData(address),
      getCheckinData(address),
    ]);

    const score = calculateTotalScore(farcasterData, onchainData, checkinData);

    return NextResponse.json({
      address,
      score,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error("Score calc error:", error);
    return NextResponse.json(
      { error: "Failed to calculate score" },
      { status: 500 }
    );
  }
}

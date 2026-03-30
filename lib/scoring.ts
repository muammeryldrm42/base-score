import { SCORE_WEIGHTS } from "./config";

export interface FarcasterData {
  fid: number;
  username: string;
  displayName: string;
  pfpUrl: string;
  followerCount: number;
  followingCount: number;
  neynarScore: number; // 0-1 from Neynar
  activeStatus: string;
  verifiedAddresses: string[];
}

export interface OnchainData {
  txCount: number;
  uniqueContracts: number;
  walletAgeDays: number;
  hasBasename: boolean;
  deployedContracts: number;
}

export interface CheckinData {
  totalCheckins: number;
  currentStreak: number;
  longestStreak: number;
  lastCheckin: number | null; // timestamp
}

export interface ScoreBreakdown {
  total: number;
  farcaster: number;
  onchain: number;
  checkin: number;
  walletAge: number;
  details: {
    farcasterRaw: FarcasterData | null;
    onchainRaw: OnchainData | null;
    checkinRaw: CheckinData;
  };
}

/**
 * Calculate Farcaster sub-score (0-100)
 */
export function calcFarcasterScore(data: FarcasterData | null): number {
  if (!data) return 0;

  // Neynar score is already 0-1, maps to 0-40 points
  const neynarPart = (data.neynarScore || 0) * 40;

  // Followers: log scale, max 30 points at 10k+
  const followerPart = Math.min(30, (Math.log10(Math.max(1, data.followerCount)) / 4) * 30);

  // Following ratio: healthy ratio gets up to 15 points
  const ratio = data.followerCount / Math.max(1, data.followingCount);
  const ratioPart = Math.min(15, ratio * 5);

  // Active bonus: 15 points if active
  const activePart = data.activeStatus === "active" ? 15 : 0;

  return Math.min(100, Math.round(neynarPart + followerPart + ratioPart + activePart));
}

/**
 * Calculate on-chain sub-score (0-100)
 */
export function calcOnchainScore(data: OnchainData | null): number {
  if (!data) return 0;

  // TX count: log scale, max 35 points at 1000+ txs
  const txPart = Math.min(35, (Math.log10(Math.max(1, data.txCount)) / 3) * 35);

  // Unique contracts interacted: max 25 points at 50+
  const contractPart = Math.min(25, (data.uniqueContracts / 50) * 25);

  // Deployed contracts: 15 points if deployed any
  const deployPart = data.deployedContracts > 0 ? Math.min(15, data.deployedContracts * 5) : 0;

  // Basename: 10 points bonus
  const basenamePart = data.hasBasename ? 10 : 0;

  // Activity diversity bonus: 15 points
  const diversityPart = Math.min(15, (data.uniqueContracts / 20) * 15);

  return Math.min(100, Math.round(txPart + contractPart + deployPart + basenamePart + diversityPart));
}

/**
 * Calculate check-in sub-score (0-100)
 */
export function calcCheckinScore(data: CheckinData): number {
  // Current streak: max 50 points at 30 days
  const streakPart = Math.min(50, (data.currentStreak / 30) * 50);

  // Total check-ins: max 30 points at 100 check-ins
  const totalPart = Math.min(30, (data.totalCheckins / 100) * 30);

  // Longest streak bonus: max 20 points at 60 days
  const longestPart = Math.min(20, (data.longestStreak / 60) * 20);

  return Math.min(100, Math.round(streakPart + totalPart + longestPart));
}

/**
 * Calculate wallet age sub-score (0-100)
 */
export function calcWalletAgeScore(ageDays: number): number {
  // Max score at 365+ days
  return Math.min(100, Math.round((ageDays / 365) * 100));
}

/**
 * Calculate total weighted score
 */
export function calculateTotalScore(
  farcasterData: FarcasterData | null,
  onchainData: OnchainData | null,
  checkinData: CheckinData
): ScoreBreakdown {
  const farcasterScore = calcFarcasterScore(farcasterData);
  const onchainScore = calcOnchainScore(onchainData);
  const checkinScore = calcCheckinScore(checkinData);
  const walletAgeScore = calcWalletAgeScore(onchainData?.walletAgeDays || 0);

  const total = Math.round(
    farcasterScore * SCORE_WEIGHTS.farcaster +
    onchainScore * SCORE_WEIGHTS.onchain +
    checkinScore * SCORE_WEIGHTS.checkin +
    walletAgeScore * SCORE_WEIGHTS.walletAge
  );

  return {
    total: Math.min(100, total),
    farcaster: farcasterScore,
    onchain: onchainScore,
    checkin: checkinScore,
    walletAge: walletAgeScore,
    details: {
      farcasterRaw: farcasterData,
      onchainRaw: onchainData,
      checkinRaw: checkinData,
    },
  };
}

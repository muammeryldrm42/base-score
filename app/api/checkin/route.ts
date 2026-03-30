import { NextRequest, NextResponse } from "next/server";
import { kv } from "@vercel/kv";
import type { CheckinData } from "@/lib/scoring";

const CHECKIN_COOLDOWN = 24 * 60 * 60 * 1000; // 24 hours in ms
const STREAK_GRACE_PERIOD = 48 * 60 * 60 * 1000; // 48 hours - if missed beyond this, streak resets

export async function POST(req: NextRequest) {
  try {
    const { address } = await req.json();

    if (!address) {
      return NextResponse.json({ error: "Address required" }, { status: 400 });
    }

    const key = `checkin:${address.toLowerCase()}`;
    const existing = await kv.get<CheckinData>(key);
    const now = Date.now();

    const data: CheckinData = existing || {
      totalCheckins: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastCheckin: null,
    };

    // Check cooldown
    if (data.lastCheckin && now - data.lastCheckin < CHECKIN_COOLDOWN) {
      const remaining = CHECKIN_COOLDOWN - (now - data.lastCheckin);
      return NextResponse.json(
        {
          error: "Too early",
          nextCheckin: data.lastCheckin + CHECKIN_COOLDOWN,
          remaining,
          data,
        },
        { status: 429 }
      );
    }

    // Update streak
    if (data.lastCheckin && now - data.lastCheckin > STREAK_GRACE_PERIOD) {
      // Streak broken - reset
      data.currentStreak = 1;
    } else {
      data.currentStreak += 1;
    }

    data.totalCheckins += 1;
    data.lastCheckin = now;
    data.longestStreak = Math.max(data.longestStreak, data.currentStreak);

    await kv.set(key, data);

    return NextResponse.json({
      success: true,
      data,
      nextCheckin: now + CHECKIN_COOLDOWN,
    });
  } catch (error) {
    console.error("Check-in error:", error);
    return NextResponse.json(
      { error: "Check-in failed" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const address = req.nextUrl.searchParams.get("address");

  if (!address) {
    return NextResponse.json({ error: "Address required" }, { status: 400 });
  }

  try {
    const key = `checkin:${address.toLowerCase()}`;
    const data = await kv.get<CheckinData>(key);
    const checkinData: CheckinData = data || {
      totalCheckins: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastCheckin: null,
    };

    const now = Date.now();
    const canCheckin =
      !checkinData.lastCheckin ||
      now - checkinData.lastCheckin >= 24 * 60 * 60 * 1000;

    const nextCheckin = checkinData.lastCheckin
      ? checkinData.lastCheckin + 24 * 60 * 60 * 1000
      : null;

    return NextResponse.json({
      data: checkinData,
      canCheckin,
      nextCheckin,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to get check-in data" },
      { status: 500 }
    );
  }
}

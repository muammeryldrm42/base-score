import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tokenId: string }> }
) {
  const { tokenId } = await params;

  // Generate SVG for the NFT image
  const score = 75; // Default placeholder - in production, read from contract events
  const tier = getTier(score);

  const svg = generateScoreSVG(score, tier, tokenId);
  const svgBase64 = Buffer.from(svg).toString("base64");

  const metadata = {
    name: `Base Score #${tokenId}`,
    description: `On-chain reputation score on Base. Score: ${score}/100 — ${tier.label}`,
    image: `data:image/svg+xml;base64,${svgBase64}`,
    attributes: [
      { trait_type: "Score", value: score },
      { trait_type: "Tier", value: tier.label },
      { trait_type: "Minted", value: new Date().toISOString().split("T")[0] },
    ],
    external_url: "https://basescore.vercel.app",
  };

  return NextResponse.json(metadata);
}

function getTier(score: number) {
  if (score >= 90) return { label: "LEGENDARY", color: "#FFB800" };
  if (score >= 75) return { label: "ELITE", color: "#00D395" };
  if (score >= 50) return { label: "SOLID", color: "#0052FF" };
  if (score >= 25) return { label: "RISING", color: "#8B5CF6" };
  return { label: "NEWCOMER", color: "#6B6F7E" };
}

function generateScoreSVG(
  score: number,
  tier: { label: string; color: string },
  tokenId: string
) {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0A0B0F"/>
      <stop offset="100%" stop-color="#12131A"/>
    </linearGradient>
    <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${tier.color}"/>
      <stop offset="100%" stop-color="#0052FF"/>
    </linearGradient>
  </defs>
  <rect width="400" height="400" rx="20" fill="url(#bg)"/>
  <rect width="400" height="400" rx="20" fill="none" stroke="#1E2028" stroke-width="1"/>
  
  <!-- Grid pattern -->
  <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(0,82,255,0.05)" stroke-width="0.5"/>
  </pattern>
  <rect width="400" height="400" rx="20" fill="url(#grid)"/>
  
  <!-- Title -->
  <text x="200" y="60" text-anchor="middle" font-family="monospace" font-size="14" font-weight="700" fill="#6B6F7E" letter-spacing="4">BASE SCORE</text>
  
  <!-- Score Ring -->
  <circle cx="200" cy="190" r="70" fill="none" stroke="#1E2028" stroke-width="6"/>
  <circle cx="200" cy="190" r="70" fill="none" stroke="url(#ring)" stroke-width="6"
    stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"
    stroke-linecap="round" transform="rotate(-90 200 190)"/>
  
  <!-- Score Number -->
  <text x="200" y="200" text-anchor="middle" font-family="monospace" font-size="48" font-weight="700" fill="white">${score}</text>
  <text x="200" y="225" text-anchor="middle" font-family="monospace" font-size="12" fill="#6B6F7E">/ 100</text>
  
  <!-- Tier -->
  <rect x="140" y="280" width="120" height="28" rx="14" fill="${tier.color}20" stroke="${tier.color}40" stroke-width="1"/>
  <text x="200" y="299" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="${tier.color}" letter-spacing="2">${tier.label}</text>
  
  <!-- Token ID -->
  <text x="200" y="360" text-anchor="middle" font-family="monospace" font-size="10" fill="#6B6F7E">#${tokenId} · BASE CHAIN</text>
  
  <!-- Corner accent -->
  <line x1="20" y1="30" x2="20" y2="50" stroke="${tier.color}" stroke-width="2"/>
  <line x1="20" y1="30" x2="40" y2="30" stroke="${tier.color}" stroke-width="2"/>
  <line x1="380" y1="350" x2="380" y2="370" stroke="${tier.color}" stroke-width="2"/>
  <line x1="360" y1="370" x2="380" y2="370" stroke="${tier.color}" stroke-width="2"/>
</svg>`;
}

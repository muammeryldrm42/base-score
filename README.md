# Base Score

On-chain reputation score on Base. Combines Farcaster social metrics, Base chain activity, and daily check-in streaks into a single 0-100 score that users can mint as an NFT.

## Features

- **Score Calculation** — Weighted blend of Farcaster/Neynar score (35%), Base on-chain activity (35%), daily check-in streak (20%), and wallet age (10%)
- **Daily Check-in** — 24-hour cooldown, streak tracking with longest streak record
- **Mint as NFT** — ERC-721 on Base chain, 0.0005 ETH per mint, all revenue to treasury
- **Farcaster Mini App** — Compatible with Warpcast frame embedding

## Tech Stack

- Next.js 15 + TypeScript
- Wagmi v2 + RainbowKit (wallet connection)
- Vercel KV (check-in storage)
- Neynar API (Farcaster data)
- Basescan API (on-chain data)
- Framer Motion (animations)
- Tailwind CSS

## Deployment

### 1. Deploy Contract via Remix

1. Open [Remix IDE](https://remix.ethereum.org)
2. Create new file, paste contents of `contracts/BaseScore.sol`
3. In Compiler tab: select Solidity `0.8.20`, enable optimization
4. In Deploy tab:
   - Environment: "Injected Provider" (MetaMask on Base network)
   - Select `BaseScore` contract
   - Click Deploy, confirm in wallet
5. Copy the deployed contract address

### 2. Setup Vercel

1. Push repo to GitHub
2. Import to Vercel
3. Add **Vercel KV** store from Storage tab
4. Set environment variables:

```
NEYNAR_API_KEY=        # from neynar.com
BASESCAN_API_KEY=      # from basescan.org/apis
NEXT_PUBLIC_WC_PROJECT_ID=  # from cloud.walletconnect.com
NEXT_PUBLIC_APP_URL=https://basescore.vercel.app
```

### 3. Update Contract Address

After deploying the contract, update the address in `lib/config.ts`:

```ts
export const CONTRACT_ADDRESS = "0xYOUR_DEPLOYED_ADDRESS" as `0x${string}`;
```

Commit and push — Vercel will auto-redeploy.

### 4. Farcaster Mini App (Optional)

1. Sign the manifest at `public/.well-known/farcaster.json` using your Farcaster account
2. Fill in `accountAssociation` fields (header, payload, signature)
3. Redeploy

## Score Breakdown

| Metric | Weight | What's measured |
|--------|--------|----------------|
| Farcaster | 35% | Neynar score, followers, ratio, active status |
| On-chain | 35% | TX count, unique contracts, deploys, Basename |
| Check-in | 20% | Current streak, total check-ins, longest streak |
| Wallet Age | 10% | Days since first Base transaction |

## Contract Details

- **Network**: Base (Chain ID 8453)
- **Standard**: ERC-721 with URI Storage
- **Mint Price**: 0.0005 ETH
- **Treasury**: `0xB68caDE785359874280859d1650d9Ad92315B916`

## Project Structure

```
base-score/
├── app/
│   ├── api/
│   │   ├── score/route.ts        # Score calculation API
│   │   ├── checkin/route.ts      # Daily check-in API
│   │   └── nft-metadata/[tokenId]/route.ts  # NFT metadata
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx
│   └── providers.tsx
├── components/
│   ├── Header.tsx
│   ├── LandingHero.tsx
│   ├── ScoreCard.tsx
│   ├── CheckInButton.tsx
│   └── MintButton.tsx
├── contracts/
│   └── BaseScore.sol             # Deploy via Remix
├── lib/
│   ├── config.ts                 # Contract ABI, addresses, constants
│   ├── scoring.ts                # Score calculation logic
│   └── farcaster.ts              # Farcaster SDK helper
└── public/
    └── .well-known/
        └── farcaster.json        # Farcaster Mini App manifest
```

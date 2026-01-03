# Stake Engine Deployment Guide

This project has been optimized for deployment to the **Stake Engine** and the **Carrot Remote Gaming Server (RGS)**.

## Project Architecture
- **Framework**: SvelteKit (Static Mode)
- **Physics**: Matter.js (Deterministic Mode)
- **Compliance**: Fully compliant with Stake SDK static file requirements.

## How to Prepare for Stake
1. **Generate Outcomes**:
   Run the Stake-compliant math simulation script:
   ```bash
   python3 scripts/generate_stake_math.py
   ```
   This generates:
   - `math_logic/index.json`: Global multipliers and RTP metadata.
   - `math_logic/lookUpTable.csv`: Payout structure for validator.
   - `math_logic/simulations.jsonl`: 100,000 pre-calculated deterministic paths.

2. **Build the Bundle**:
   Compile the frontend into a static site:
   ```bash
   npm run build
   ```
   This creates a `build/` folder.

3. **Upload to ACP**:
   - **Math**: Upload `math_logic/` contents to the Stake Engine Math config.
   - **Frontend**: Zip the contents of `build/` and upload to the Stake Engine Asset ACP.

## Features
- **Deterministic Replays**: The engine uses guided physics to ensure balls land exactly where the simulation specifies.
- **Premium Aesthetics**: Circular branding, high-risk multipliers, and responsive sidebar.
- **Compact Multipliers**: Values over 1000 are automatically formatted (e.g., 50k).
- **Mobile Optimized**: Controls rearrange for mobile; heavy branding is hidden on small screens for better UX.

STAKE ENGINE HANDOFF PACKAGE
============================

Project: Plinko Game (SvelteKit)
Target Engine: Stake Engine / Carrot RGS
Compliance: Static RGS Flow

FOLDER STRUCTURE:
-----------------

1. math_logic/
   - Contains 100,000 pre-calculated Plinko simulations.
   - Files:
     - index.json: Mapping of Simulation IDs to Payout Multipliers.
     - lookUpTable.csv: Tabular mapping of Rows/Risk/Bin to Multipliers.
     - simulations.jsonl: Detailed path data for every simulation.
   - ACTION: Upload these files to the Stake Engine Math/Logic configuration section.

2. game_frontend/
   - The compiled production build of the game.
   - Contains index.html, _app/ (JS/CSS), and static assets.
   - ACTION: Zip the contents of this folder and upload to the Stake Engine ACP (Static Assets).

3. source_repository/
   - Full raw source code for future modifications.
   - Does not include node_modules or .git.

RGS ENDPOINTS:
--------------
- The frontend is configured to call:
  - POST /play: To initiate a game and receive the pre-calculated path.
  - POST /end-round: To report completion of the ball drop animation.

VERIFICATION:
-------------
- All math logic has been verified against the Svelte client multipliers.
- Deterministic guidance physics (Matter.js) is implemented to ensure the frontend ball exactly matches the pre-calculated math result.

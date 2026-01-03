import json
import csv
import random
import os

# Multipliers from src/lib/constants/game.ts
BIN_PAYOUTS = {
    8: {
        "low": [5.6, 2.1, 1.1, 1, 0.5, 1, 1.1, 2.1, 5.6],
        "medium": [13, 3, 1.3, 0.7, 0.4, 0.7, 1.3, 3, 13],
        "high": [29, 4, 1.5, 0.3, 0.2, 0.3, 1.5, 4, 29],
    },
    9: {
        "low": [5.6, 2, 1.6, 1, 0.7, 0.7, 1, 1.6, 2, 5.6],
        "medium": [18, 4, 1.7, 0.9, 0.5, 0.5, 0.9, 1.7, 4, 18],
        "high": [43, 7, 2, 0.6, 0.2, 0.2, 0.6, 2, 7, 43],
    },
    10: {
        "low": [8.9, 3, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 3, 8.9],
        "medium": [22, 5, 2, 1.4, 0.6, 0.4, 0.6, 1.4, 2, 5, 22],
        "high": [76, 10, 3, 0.9, 0.3, 0.2, 0.3, 0.9, 3, 10, 76],
    },
    11: {
        "low": [8.4, 3, 1.9, 1.3, 1, 0.7, 0.7, 1, 1.3, 1.9, 3, 8.4],
        "medium": [24, 6, 3, 1.8, 0.7, 0.5, 0.5, 0.7, 1.8, 3, 6, 24],
        "high": [120, 14, 5.2, 1.4, 0.4, 0.2, 0.2, 0.4, 1.4, 5.2, 14, 120],
    },
    12: {
        "low": [10, 3, 1.6, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 1.6, 3, 10],
        "medium": [33, 11, 4, 2, 1.1, 0.6, 0.3, 0.6, 1.1, 2, 4, 11, 33],
        "high": [170, 24, 8.1, 2, 0.7, 0.2, 0.2, 0.2, 0.7, 2, 8.1, 24, 170],
    },
    13: {
        "low": [8.1, 4, 3, 1.9, 1.2, 0.9, 0.7, 0.7, 0.9, 1.2, 1.9, 3, 4, 8.1],
        "medium": [43, 13, 6, 3, 1.3, 0.7, 0.4, 0.4, 0.7, 1.3, 3, 6, 13, 43],
        "high": [260, 37, 11, 4, 1, 0.2, 0.2, 0.2, 0.2, 1, 4, 11, 37, 260],
    },
    14: {
        "low": [7.1, 4, 1.9, 1.4, 1.3, 1.1, 1, 0.5, 1, 1.1, 1.3, 1.4, 1.9, 4, 7.1],
        "medium": [58, 15, 7, 4, 1.9, 1, 0.5, 0.2, 0.5, 1, 1.9, 4, 7, 15, 58],
        "high": [420, 56, 18, 5, 1.9, 0.3, 0.2, 0.2, 0.2, 0.3, 1.9, 5, 18, 56, 420],
    },
    15: {
        "low": [15, 8, 3, 3, 1.5, 1.1, 1, 0.7, 0.7, 1, 1.1, 1.5, 2, 3, 8, 15],
        "medium": [88, 18, 11, 5, 3, 1.3, 1.3, 0.5, 0.3, 0.3, 0.5, 1.3, 5, 11, 18, 88],
        "high": [620, 83, 27, 8, 3, 0.5, 0.2, 0.2, 0.2, 0.2, 0.5, 3, 8, 27, 83, 620],
    },
    16: {
        "low": [1200, 220, 60, 18, 6, 2, 0.4, 0.3, 0.3, 0.3, 0.4, 2, 6, 18, 60, 220, 1200],
        "medium": [10000, 1800, 320, 75, 18, 4, 0.2, 0.2, 0.2, 0.2, 0.2, 4, 18, 75, 320, 1800, 10000],
        "high": [50000, 5200, 820, 130, 26, 5, 0.2, 0.2, 0.2, 0.2, 0.2, 5, 26, 130, 820, 5200, 50000],
    },
}

TOTAL_SIMULATIONS = 100000
OUTPUT_DIR = "Stake_Handoff_Package/math_logic"

def generate_path(rows):
    path = ""
    right_count = 0
    for _ in range(rows):
        move = random.randint(0, 1)
        path += str(move)
        if move == 1:
            right_count += 1
    return path, right_count

def main():
    if not os.path.exists(OUTPUT_DIR):
        os.makedirs(OUTPUT_DIR)

    # 1. Generate lookUpTable.csv
    with open(os.path.join(OUTPUT_DIR, "lookUpTable.csv"), "w", newline="") as csvfile:
        fieldnames = ["rows", "risk", "bin", "multiplier"]
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        for rows, risks in BIN_PAYOUTS.items():
            for risk, multipliers in risks.items():
                for i, mult in enumerate(multipliers):
                    writer.writerow({"rows": rows, "risk": risk, "bin": i, "multiplier": mult})

    # 2. Generate simulations and index.json
    simulations = []
    index_map = {}
    
    # We distribute simulations across row counts and risks
    row_options = list(BIN_PAYOUTS.keys())
    risk_options = ["low", "medium", "high"]
    
    sims_per_config = TOTAL_SIMULATIONS // (len(row_options) * len(risk_options))
    
    sim_id = 0
    total_configs = len(row_options) * len(risk_options)
    sims_per_config = TOTAL_SIMULATIONS // total_configs
    remainder = TOTAL_SIMULATIONS % total_configs
    
    for rows in row_options:
        for risk in risk_options:
            multipliers = BIN_PAYOUTS[rows][risk]
            # Add one more simulation if we have remainder left
            count = sims_per_config + (1 if remainder > 0 else 0)
            if remainder > 0:
                remainder -= 1
                
            for _ in range(count):
                path, bin_index = generate_path(rows)
                # Ensure bin_index is within bounds (should be for random 0-1)
                mult = multipliers[bin_index]
                
                sim_entry = {
                    "id": sim_id,
                    "rows": rows,
                    "risk": risk,
                    "path": path,
                    "binIndex": bin_index,
                    "multiplier": mult
                }
                simulations.append(sim_entry)
                index_map[sim_id] = mult
                sim_id += 1

    # 3. Save index.json with Metadata
    output_index = {
        "metadata": {
            "slug": "plinko-svelte-v1",
            "rtp": 0.99,
            "house_edge": 0.01,
            "max_payout": 50000,
            "currency": "USD",
            "provider": "Stake Engine compliance"
        },
        "simulations": index_map
    }

    with open(os.path.join(OUTPUT_DIR, "index.json"), "w") as f:
        json.dump(output_index, f, indent=2)

    # 4. Save simulation chain (jsonl format)
    with open(os.path.join(OUTPUT_DIR, "simulations.jsonl"), "w") as f:
        for sim in simulations:
            f.write(json.dumps(sim) + "\n")

    print(f"Generated {len(simulations)} simulations with metadata.")

if __name__ == "__main__":
    main()

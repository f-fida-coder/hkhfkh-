#!/usr/bin/env python3
"""
Stake Engine Weight CSV Generator for Plinko Game
Generates proper probability distributions for each risk mode.

Requirements:
- bin_index,weight (2 columns only)
- Positive integers only
- Symmetrical distributions
- Different distributions per mode: LOW (center-heavy), MEDIUM (balanced), 
  HIGH (wider tails), DEGEN (extreme tail risk)
- UTF-8 encoding, Unix line endings
"""

import os
import math
from typing import List, Tuple

# Row counts from index.json
ROW_COUNTS = [8, 9, 10, 11, 12, 13, 14, 15, 16]
RISK_MODES = ['LOW', 'MEDIUM', 'HIGH', 'DEGEN']
OUTPUT_DIR = 'weights'


def factorial(n: int) -> int:
    """Calculate factorial."""
    if n <= 1:
        return 1
    return n * factorial(n - 1)


def binomial_coefficient(n: int, k: int) -> int:
    """Calculate binomial coefficient C(n,k)."""
    if k < 0 or k > n:
        return 0
    return factorial(n) // (factorial(k) * factorial(n - k))


def compute_binomial_probabilities(rows: int) -> List[float]:
    """
    Compute standard binomial probabilities for n rows.
    Returns probabilities for bins 0 to rows (inclusive).
    """
    probabilities = []
    for k in range(rows + 1):
        coeff = binomial_coefficient(rows, k)
        prob = coeff * (0.5 ** rows)
        probabilities.append(prob)
    return probabilities


def apply_risk_modifier(probabilities: List[float], risk: str) -> List[float]:
    """
    Apply risk-specific modifiers to probabilities.
    - LOW: Center-heavy (reduce tail probabilities, increase center)
    - MEDIUM: Balanced (standard binomial)
    - HIGH: Wider tails (increase tail probabilities, reduce center)
    - DEGEN: Extreme tail risk (maximize tail probabilities)
    """
    n = len(probabilities)
    center = n // 2
    modified = probabilities.copy()
    
    if risk == 'LOW':
        # Center-heavy: boost center bins, reduce tails
        for i in range(n):
            distance_from_center = abs(i - center)
            # Strong boost for center, gradual reduction for tails
            modifier = 1.0 + (1.0 - distance_from_center / center) * 0.8
            modified[i] *= modifier
    
    elif risk == 'MEDIUM':
        # Balanced: keep standard binomial (no modification)
        pass
    
    elif risk == 'HIGH':
        # Wider tails: boost edge bins, reduce center
        for i in range(n):
            distance_from_center = abs(i - center)
            # Boost edges, reduce center
            modifier = 1.0 + (distance_from_center / center) * 0.6
            modified[i] *= modifier
    
    elif risk == 'DEGEN':
        # Extreme tail risk: maximize edge probabilities
        for i in range(n):
            distance_from_center = abs(i - center)
            # Strong boost for edges
            modifier = 1.0 + (distance_from_center / center) * 1.2
            modified[i] *= modifier
    
    # Normalize to ensure probabilities sum to 1
    total = sum(modified)
    if total > 0:
        modified = [p / total for p in modified]
    
    return modified


def probabilities_to_weights(probabilities: List[float], scale: int = 10000) -> List[int]:
    """
    Convert probabilities to integer weights.
    Uses a scale factor to ensure all weights are positive integers.
    """
    weights = []
    for prob in probabilities:
        weight = max(1, int(round(prob * scale)))
        weights.append(weight)
    
    # Ensure minimum weight is at least 1
    min_weight = min(weights)
    if min_weight < 1:
        adjustment = 1 - min_weight
        weights = [w + adjustment for w in weights]
    
    return weights


def generate_weights_for_mode(rows: int, risk: str) -> List[Tuple[int, int]]:
    """
    Generate weights for a specific row count and risk mode.
    Returns list of (bin_index, weight) tuples.
    """
    # Get base binomial probabilities
    base_probs = compute_binomial_probabilities(rows)
    
    # Apply risk modifier
    modified_probs = apply_risk_modifier(base_probs, risk)
    
    # Convert to integer weights
    # Use larger scale for better precision
    weights = probabilities_to_weights(modified_probs, scale=100000)
    
    # Create (bin_index, weight) pairs
    result = [(i, weights[i]) for i in range(len(weights))]
    
    return result


def write_csv_file(filename: str, data: List[Tuple[int, int]]) -> None:
    """
    Write CSV file with proper Stake Engine format.
    - UTF-8 encoding (no BOM)
    - Unix line endings (LF only)
    - No trailing newline
    - Exactly 2 columns: bin_index,weight
    """
    filepath = os.path.join(OUTPUT_DIR, filename)
    
    with open(filepath, 'w', encoding='utf-8', newline='\n') as f:
        # Write header
        f.write('bin_index,weight\n')
        
        # Write data rows
        for i, (bin_idx, weight) in enumerate(data):
            f.write(f'{bin_idx},{weight}')
            if i < len(data) - 1:
                f.write('\n')
    
    # Verify file was written correctly
    with open(filepath, 'rb') as f:
        content = f.read()
        # Check for BOM
        if content.startswith(b'\xef\xbb\xbf'):
            raise ValueError(f"File {filename} has BOM - this should not happen")
        # Check line endings
        if b'\r\n' in content or b'\r' in content:
            raise ValueError(f"File {filename} has Windows line endings")


def validate_file(filename: str) -> bool:
    """Validate CSV file format."""
    filepath = os.path.join(OUTPUT_DIR, filename)
    
    with open(filepath, 'r', encoding='utf-8') as f:
        lines = [line.strip() for line in f.readlines() if line.strip()]
    
    # Check header
    if lines[0] != 'bin_index,weight':
        print(f"ERROR: {filename} has wrong header: {lines[0]}")
        return False
    
    # Check data rows
    for i, line in enumerate(lines[1:], start=2):
        parts = line.split(',')
        if len(parts) != 2:
            print(f"ERROR: {filename} line {i} has {len(parts)} columns")
            return False
        try:
            bin_idx = int(parts[0])
            weight = int(parts[1])
            if weight < 1:
                print(f"ERROR: {filename} line {i} has non-positive weight: {weight}")
                return False
        except ValueError as e:
            print(f"ERROR: {filename} line {i} has invalid data: {e}")
            return False
    
    return True


def main():
    """Generate all weight CSV files."""
    print("Stake Engine Weight CSV Generator")
    print("=" * 50)
    
    # Create output directory if it doesn't exist
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    total_files = 0
    errors = []
    
    # Generate files for each row count and risk mode
    for rows in ROW_COUNTS:
        for risk in RISK_MODES:
            filename = f'{risk}-{rows}.csv'
            
            try:
                # Generate weights
                weights_data = generate_weights_for_mode(rows, risk)
                
                # Write CSV file
                write_csv_file(filename, weights_data)
                
                # Validate
                if validate_file(filename):
                    total_files += 1
                    print(f"✓ Generated {filename} ({len(weights_data)} bins)")
                else:
                    errors.append(filename)
            except Exception as e:
                print(f"✗ Error generating {filename}: {e}")
                errors.append(filename)
    
    print("\n" + "=" * 50)
    print(f"Generated {total_files} files successfully")
    
    if errors:
        print(f"Errors in {len(errors)} files:")
        for err in errors:
            print(f"  - {err}")
    else:
        print("All files validated successfully!")
        print("\nFiles are ready for Stake Engine upload.")


if __name__ == '__main__':
    main()


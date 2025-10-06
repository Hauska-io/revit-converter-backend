/**
 * PMV/PPD Calculation Utilities
 * This module implements the Predicted Mean Vote (PMV) and Predicted Percentage
 * Dissatisfied (PPD) calculations based on Fanger's equations and ASHRAE 55 standards.
 * */

export interface PMVInputs {
  tAir: number; // Air temperature in °C
  rh: number; // Relative humidity in %
  airSpeed?: number; // Air speed in m/s (default: 0.1)
  mrt?: number; // Mean radiant temperature in °C (default: assume = tAir)
  clothing: number; // Clothing insulation in clo
  metabolicRate: number; // Metabolic rate in met
}

export type ComfortBand =
  | 'cold'
  | 'cool'
  | 'slightly_cool'
  | 'comfortable'
  | 'slightly_warm'
  | 'warm'
  | 'hot';

/**
 * Calculate Predicted Mean Vote (PMV) using Fanger's equation.
 *
 * @param inputs - PMV calculation inputs
 * @returns PMV value - typically ranges from -3 (cold) to +3 (hot)
 */
export function calculatePMV(inputs: PMVInputs): number {
  const { tAir, rh, clothing, metabolicRate } = inputs;
  const airSpeed = inputs.airSpeed ?? 0.1;
  const mrt = inputs.mrt ?? tAir; // Assume MRT = air temperature if not provided

  // Convert MRT to Kelvin (needed for radiation calculations)
  const mrtK = mrt + 273.15;

  // Calculate water vapor pressure (Pa) using Magnus-Tetens equation
  const pSat = 611.21 * Math.exp(((18.678 - tAir / 234.5) * tAir) / (257.14 + tAir));
  const pA = (rh / 100.0) * pSat;

  // Calculate clothing surface temperature (iterative solution)
  let tClo = tAir + 0.1; // Initial guess

  // Iterate to find clothing surface temperature (max 10 iterations)
  for (let i = 0; i < 10; i++) {
    const tCloPrev = tClo;

    // Calculate heat transfer coefficients
    let hC = 2.38 * Math.pow(Math.abs(tClo - tAir), 0.25);
    hC = Math.max(hC, 12.1 * Math.sqrt(airSpeed));

    // Calculate f_clo (clothing area factor)
    const fClo = 1.0 + 0.2 * clothing;

    // Calculate clothing surface temperature
    tClo =
      35.7 -
      0.028 * metabolicRate * 58.15 -
      0.155 *
        clothing *
        (3.96e-8 * fClo * (Math.pow(tClo + 273.15, 4) - Math.pow(mrtK, 4)) +
          fClo * hC * (tClo - tAir));

    // Check convergence
    if (Math.abs(tClo - tCloPrev) < 0.01) {
      break;
    }
  }

  // Final f_clo and hC for PMV calculation
  const fClo = 1.0 + 0.2 * clothing;
  let hC = 2.38 * Math.pow(Math.abs(tClo - tAir), 0.25);
  hC = Math.max(hC, 12.1 * Math.sqrt(airSpeed));

  // Calculate PMV using Fanger's equation
  const pmv =
    (0.303 * Math.exp(-0.036 * metabolicRate * 58.15) + 0.028) *
    (metabolicRate * 58.15 -
      3.05e-3 * (5733 - 6.99 * metabolicRate * 58.15 - pA) -
      0.42 * (metabolicRate * 58.15 - 58.15) -
      1.7e-5 * metabolicRate * 58.15 * (5867 - pA) -
      0.0014 * metabolicRate * 58.15 * (34 - tAir) -
      3.96e-8 * fClo * (Math.pow(tClo + 273.15, 4) - Math.pow(mrtK, 4)) -
      fClo * hC * (tClo - tAir));

  return pmv;
}

/**
 * Calculate Predicted Percentage Dissatisfied (PPD) from PMV.
 *
 * @param pmv - Predicted Mean Vote value
 * @returns PPD value in percentage (0-100%)
 */
export function calculatePPD(pmv: number): number {
  const ppd = 100 - 95 * Math.exp(-0.03353 * Math.pow(pmv, 4) - 0.2179 * Math.pow(pmv, 2));
  return ppd;
}

/**
 * Classify PMV values into comfort bands according to ASHRAE 55.
 *
 * @param pmv - PMV value
 * @returns Comfort band classification
 */
export function classifyComfortBand(pmv: number): ComfortBand {
  if (pmv < -2.0) return 'cold';
  if (pmv < -1.0) return 'cool';
  if (pmv < -0.5) return 'slightly_cool';
  if (pmv <= 0.5) return 'comfortable';
  if (pmv <= 1.0) return 'slightly_warm';
  if (pmv <= 2.0) return 'warm';
  return 'hot';
}

/**
 * Top driver constants
 * 0 = Neutral (comfortable)
 * 1 = Low temp (too cold)
 * 2 = High temp (too hot)
 */
export const TopDriver = {
  NEUTRAL: 0,
  LOW_TEMP: 1,
  HIGH_TEMP: 2,
} as const;

/**
 * Determine the primary driver of thermal discomfort.
 *
 * @param pmvValues - Array of PMV values
 * @returns Top driver code (0=neutral, 1=low temp, 2=high temp)
 */
export function determineTopDriver(pmvValues: number[]): number {
  if (pmvValues.length === 0) return TopDriver.NEUTRAL;

  const meanPmv = pmvValues.reduce((sum, val) => sum + val, 0) / pmvValues.length;

  // Based on PMV value, determine if temperature is the issue
  if (meanPmv > 0.5) {
    return TopDriver.HIGH_TEMP;
  } else if (meanPmv < -0.5) {
    return TopDriver.LOW_TEMP;
  } else {
    return TopDriver.NEUTRAL;
  }
}

/**
 * Calculate space-level rollup statistics for thermal comfort analysis.
 *
 * @param pmvValues - Array of PMV values
 * @param ppdValues - Array of PPD values
 * @param comfortBands - Array of comfort band classifications
 * @returns Rollup statistics
 */
export function calculateSpaceRollups(
  pmvValues: number[],
  ppdValues: number[],
): {
  meanPmv: number;
  acceptablePercentage: number;
  topDriver: number;
  sampleCount: number;
} {
  const n = pmvValues.length;

  // Calculate mean PMV
  const meanPmv = pmvValues.reduce((sum, val) => sum + val, 0) / n;

  // Calculate acceptable percentage (ASHRAE 55 80% acceptability = PPD ≤ 20%)
  const acceptableCount = ppdValues.filter((ppd) => ppd <= 20).length;
  const acceptablePercentage = (acceptableCount / n) * 100;

  // Determine top driver
  const topDriver = determineTopDriver(pmvValues);

  return {
    meanPmv,
    acceptablePercentage,
    topDriver,
    sampleCount: n,
  };
}

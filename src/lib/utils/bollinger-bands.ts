export interface BollingerBandsData {
  date: string
  value: number
  sma: number
  upper: number
  lower: number
}

export interface BollingerBandsResult {
  data: BollingerBandsData[]
  volatility: number
}

/**
 * Calculate Bollinger Bands for a time series
 * @param data Array of data points with date and value
 * @param period Number of periods for moving average (default 20)
 * @param multiplier Standard deviation multiplier (default 2)
 * @returns Bollinger Bands data with volatility metric
 */
export function calculateBollingerBands(
  data: { date: string; value: number }[],
  period: number = 20,
  multiplier: number = 2
): BollingerBandsResult {
  if (data.length < period) {
    return { data: [], volatility: 0 }
  }

  const result: BollingerBandsData[] = []
  let sum = 0
  let sumSquares = 0

  // Calculate initial SMA and initialize sums
  for (let i = 0; i < period; i++) {
    sum += data[i].value
    sumSquares += data[i].value * data[i].value
  }

  for (let i = period - 1; i < data.length; i++) {
    const sma = sum / period
    const variance = (sumSquares / period) - (sma * sma)
    const stdDev = Math.sqrt(Math.max(0, variance))

    result.push({
      date: data[i].date,
      value: data[i].value,
      sma,
      upper: sma + (stdDev * multiplier),
      lower: sma - (stdDev * multiplier)
    })

    // Update sums for next iteration (sliding window)
    if (i < data.length - 1) {
      sum = sum - data[i - period + 1].value + data[i + 1].value
      sumSquares = sumSquares - (data[i - period + 1].value * data[i - period + 1].value) + (data[i + 1].value * data[i + 1].value)
    }
  }

  // Calculate volatility as average of standard deviations
  const volatilities = result.map(d => Math.abs(d.upper - d.lower) / (2 * d.sma))
  const volatility = volatilities.reduce((sum, v) => sum + v, 0) / volatilities.length

  return { data: result, volatility }
}

/**
 * Get default Bollinger Bands parameters
 */
export const DEFAULT_BOLLINGER_PARAMS = {
  period: 20,
  multiplier: 2
}

/**
 * Validate Bollinger Bands parameters
 */
export function validateBollingerParams(period: number, multiplier: number): boolean {
  return period >= 2 && period <= 100 && multiplier >= 0.5 && multiplier <= 5
}
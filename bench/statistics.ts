export const median = (values: number[]): number => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

export function linearRegressionSlope(values: number[]): number {
    const meanX: number = (values.length - 1) / 2;
    const meanY: number = values.reduce((sum, value) => sum + value, 0) / values.length;
    let covariance = 0;
    let variance = 0;
    values.forEach((value, x) => {
        covariance += (x - meanX) * (value - meanY);
        variance += (x - meanX) ** 2;
    });
    return covariance / variance;
}

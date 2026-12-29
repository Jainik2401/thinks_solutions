// Simulated market data and the trading rules used by the demos. No real prices.
function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

// Returns a function that produces one candle at a time.
export function candleFeed(seed) {
  const rnd = random(seed);
  let price = 100;
  let drift = 0;
  return () => {
    drift = drift * 0.92 + (rnd() - 0.5) * 0.9;
    const open = price;
    const close = open + drift + (rnd() - 0.5) * 2.4 + (100 - open) * 0.03;
    price = close;
    return { open, close, high: Math.max(open, close) + rnd() * 1.2, low: Math.min(open, close) - rnd() * 1.2 };
  };
}

export function series(seed, count) {
  const next = candleFeed(seed);
  return Array.from({ length: count }, next);
}

export function average(candles, length) {
  return candles.map((_, i) => {
    const part = candles.slice(Math.max(0, i - length + 1), i + 1);
    return part.reduce((sum, c) => sum + c.close, 0) / part.length;
  });
}

// Each rule returns the two lines to draw and the buy/sell signals.
export const strategies = {
  trend: {
    name: 'Trend follow',
    label: 'Average length',
    rule: (n) => `BUY when the ${Math.round(n / 3)}-candle average crosses above the ${n}-candle average. SELL when it crosses below.`,
    run(candles, n) {
      const fast = average(candles, Math.round(n / 3));
      const slow = average(candles, n);
      const signals = [];
      for (let i = 1; i < candles.length; i++) {
        const before = fast[i - 1] - slow[i - 1];
        const now = fast[i] - slow[i];
        if (before <= 0 && now > 0) signals.push({ i, buy: true });
        if (before >= 0 && now < 0) signals.push({ i, buy: false });
      }
      return { lines: [fast, slow], signals };
    },
  },
  breakout: {
    name: 'Breakout',
    label: 'Look back',
    rule: (n) => `BUY when price closes above the highest high of the last ${n} candles. SELL when it closes below the lowest low.`,
    run(candles, n) {
      const top = candles.map((_, i) => Math.max(...candles.slice(Math.max(0, i - n), i || 1).map((c) => c.high)));
      const bottom = candles.map((_, i) => Math.min(...candles.slice(Math.max(0, i - n), i || 1).map((c) => c.low)));
      const signals = [];
      let side = null;
      for (let i = n; i < candles.length; i++) {
        if (candles[i].close > top[i] && side !== true) signals.push({ i, buy: (side = true) });
        if (candles[i].close < bottom[i] && side !== false) signals.push({ i, buy: (side = false) });
      }
      return { lines: [top, bottom], signals };
    },
  },
  revert: {
    name: 'Mean reversion',
    label: 'Average length',
    rule: (n) => `BUY when price falls 2.0 below its ${n}-candle average. SELL when it rises 2.0 above.`,
    run(candles, n) {
      const mid = average(candles, n);
      const signals = [];
      let side = null;
      candles.forEach((c, i) => {
        if (c.close < mid[i] - 2 && side !== true) signals.push({ i, buy: (side = true) });
        if (c.close > mid[i] + 2 && side !== false) signals.push({ i, buy: (side = false) });
      });
      return { lines: [mid.map((v) => v + 2), mid.map((v) => v - 2)], signals };
    },
  },
};

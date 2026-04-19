/**
 * Pure analytics computation functions
 * All functions take a decisions array and return computed metrics
 */

export const computeWinRate = (decisions) => {
  const withOutcome = decisions.filter((d) => d.outcome?.rating !== undefined);
  if (!withOutcome.length) return null;
  const wins = withOutcome.filter((d) => d.outcome.rating >= 6);
  return Math.round((wins.length / withOutcome.length) * 100);
};

export const computeTopModels = (decisions) => {
  const counts = {};
  decisions.forEach((d) => {
    (d.modelsUsed || []).forEach((m) => {
      counts[m] = (counts[m] || 0) + 1;
    });
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([model, count]) => ({ model, count }));
};

export const computeConfidenceVsOutcome = (decisions) =>
  decisions
    .filter((d) => d.outcome?.rating !== undefined && d.confidence !== undefined)
    .map((d) => ({
      confidence: d.confidence,
      outcome:    d.outcome.rating,
      title:      d.title,
    }));

export const computeCategoryBreakdown = (decisions) => {
  const counts = {};
  decisions.forEach((d) => {
    const cat = d.category || 'Uncategorized';
    counts[cat] = (counts[cat] || 0) + 1;
  });
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
};

export const computeMonthlyTrend = (decisions) => {
  const byMonth = {};
  decisions.forEach((d) => {
    const date = d.createdAt?.toDate ? d.createdAt.toDate() : new Date(d.createdAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!byMonth[key]) byMonth[key] = { month: key, total: 0, withOutcome: 0 };
    byMonth[key].total += 1;
    if (d.outcome?.rating !== undefined) byMonth[key].withOutcome += 1;
  });
  return Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month)).slice(-6);
};

export const computeAvgConfidence = (decisions) => {
  if (!decisions.length) return null;
  const sum = decisions.reduce((acc, d) => acc + (d.confidence || 5), 0);
  return Math.round(sum / decisions.length);
};

export const detectCognitiveBiases = (decisions) => {
  const patterns = [];
  const highStakes = decisions.filter((d) => d.stakes === 'High');
  const highStakesWithOutcome = highStakes.filter((d) => d.outcome?.rating !== undefined);
  if (highStakesWithOutcome.length >= 2) {
    const avgConf = highStakes.reduce((a, d) => a + (d.confidence || 5), 0) / highStakes.length;
    const avgOut  = highStakesWithOutcome.reduce((a, d) => a + d.outcome.rating, 0) / highStakesWithOutcome.length;
    if (avgConf - avgOut > 2.5) {
      patterns.push({ type: 'overconfidence', message: 'You tend to be overconfident on high-stakes decisions.', severity: 'warning' });
    }
  }

  const topModels = computeTopModels(decisions);
  if (topModels.length && topModels[0].count > decisions.length * 0.5) {
    patterns.push({ type: 'model-fixation', message: `You rely heavily on "${topModels[0].model}" — try diversifying your mental toolkit.`, severity: 'info' });
  }

  const noOutcome = decisions.filter((d) => !d.outcome).length;
  if (noOutcome > 3 && noOutcome > decisions.length * 0.6) {
    patterns.push({ type: 'outcome-neglect', message: "You're not logging outcomes — without feedback, learning is impossible.", severity: 'warning' });
  }

  return patterns;
};

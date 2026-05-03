const MOCK_DATA = {
  followers: { value: 24500, trend: +5.2 },
  pageViews: { value: 118340, trend: +12.1 },
  revenue: { value: 8420, trend: -2.4 },
  conversion: { value: 3.6, trend: +0.8 },
  bounceRate: { value: 42.1, trend: -1.1 },
  sessions: { value: 3210, trend: +7.5 },
};

export async function fetchMetric(metricId) {
  await new Promise((res) =>
    setTimeout(res, 600 + Math.random() * 600)
  );

  if (Math.random() < 0.05) {
    throw new Error(`Failed to fetch metric: ${metricId}`);
  }

  const data = MOCK_DATA[metricId];
  if (!data) throw new Error(`Unknown metric: ${metricId}`);

  return {
    ...data,
    value: data.value + Math.floor(Math.random() * 100 - 50),
  };
}
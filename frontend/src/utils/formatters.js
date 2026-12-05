export const money = (n) => `${Number(n ?? 0).toFixed(2)} DA`;
export const shortDate = (d) => (d ? new Date(d).toLocaleDateString() : "");
export const shortDateTime = (d) => (d ? new Date(d).toLocaleString() : "");
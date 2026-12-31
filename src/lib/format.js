export const crore = (v) =>
  v === null ? "not in the file" : `₹${(v / 1e7).toFixed(2)} crore`;

// A negative profit reads as "Loss", without the minus sign.
export function result(profit) {
  if (profit === null) return "Profit not in the file";
  return `${profit < 0 ? "Loss" : "Profit"} ${crore(Math.abs(profit))}`;
}
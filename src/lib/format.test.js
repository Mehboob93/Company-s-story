import { it, expect } from "vitest";
import { result } from "./format.js";

it("words a negative profit as a loss", () => {
  expect(result(-2260000)).toBe("Loss ₹0.23 crore");
  expect(result(5400000)).toBe("Profit ₹0.54 crore");
  expect(result(null)).toBe("Profit not in the file");
});
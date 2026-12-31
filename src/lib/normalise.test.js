import { describe, it, expect } from "vitest";
import data from "../data/filings.json";
import { normalise } from "./normalise.js";

const { years } = normalise(data);
const year = (fy) => years.find((y) => y.fy === fy);

describe("normalise", () => {
  it("converts units to rupees", () => {
    expect(year("2016-17").revenue).toBe(1840000);
    expect(year("2022-23").revenue).toBe(63800000);
  });
  it("corrects 2023-24 and keeps the filed value", () => {
    expect(year("2023-24").revenue).toBe(89100000);
    expect(year("2023-24").edited).toBe(true);
    expect(year("2023-24").asFiled).toMatchObject({ revenue: 8.91, unit: "lakhs" });
  });
  it("uses the revised filing", () => {
    expect(year("2021-22").sourceId).toBe("S1171");
  });
  it("leaves a missing year empty", () => {
    expect(year("2020-21").revenue).toBeNull();
  });
  it("handles empty input", () => {
    for (const input of [null, {}, { filings: [] }]) expect(normalise(input).years).toEqual([]);
  });
});

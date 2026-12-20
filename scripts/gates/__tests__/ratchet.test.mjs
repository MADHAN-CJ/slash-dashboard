import { describe, expect, it } from "vitest";
import { baselineFile, compare } from "../ratchet.mjs";

describe("warning ratchet", () => {
  it("passes counts at or below the baseline", () => {
    expect(compare({ urls: 0, "compliance-words": 1 }, { urls: 0, "compliance-words": 1 })).toEqual({ rises: [], drops: [] });
  });

  it("fails a count that rises, including a gate the baseline doesn't list", () => {
    expect(compare({ "compliance-words": 2, budgets: 1 }, { "compliance-words": 1 }).rises).toEqual([
      { gate: "compliance-words", count: 2, base: 1 },
      { gate: "budgets", count: 1, base: 0 },
    ]);
  });

  it("reports a count that falls, so the baseline can be lowered", () => {
    expect(compare({ freshness: 0 }, { freshness: 2 })).toEqual({ rises: [], drops: [{ gate: "freshness", count: 0, base: 2 }] });
  });

  it("writes a baseline that reads back", () => {
    expect(JSON.parse(baselineFile({ urls: 0 })).warnings).toEqual({ urls: 0 });
  });
});

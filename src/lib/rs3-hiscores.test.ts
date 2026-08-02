import { describe, expect, it } from "vitest";
import { parseRs3Hiscores, RS3_SKILLS } from "./rs3-hiscores";

describe("parseRs3Hiscores", () => {
  it("maps RS3 skill rows into named stats", () => {
    const rows = RS3_SKILLS.map((_, index) =>
      index === 0
        ? "1200,2898,5400000000"
        : `${index},99,13034431`,
    );
    rows.push("42,5000");

    const result = parseRs3Hiscores(rows.join("\n"), {
      player: "Example",
      source: "https://example.test",
      fetchedAt: "2026-08-02T00:00:00.000Z",
    });

    expect(result.overall).toEqual({
      name: "Overall",
      rank: 1200,
      level: 2898,
      experience: 5400000000,
    });
    expect(result.skills[0]).toMatchObject({
      name: "Attack",
      rank: 1,
      level: 99,
      experience: 13034431,
    });
    expect(result.skills.at(-1)).toMatchObject({
      name: "Necromancy",
    });
    expect(result.activities[0]).toEqual({
      name: "Bounty Hunter",
      rank: 42,
      score: 5000,
    });
  });

  it("returns null for unranked values", () => {
    const rows = RS3_SKILLS.map((_, index) =>
      index === 0 ? "-1,-1,-1" : `-1,${index},-1`,
    );

    const result = parseRs3Hiscores(rows.join("\n"), {
      player: "Example",
      source: "https://example.test",
    });

    expect(result.overall.rank).toBeNull();
    expect(result.overall.level).toBeNull();
    expect(result.skills[0].experience).toBeNull();
  });
});

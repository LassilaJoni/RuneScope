export type HiscoreSkill = {
  name: string;
  rank: number | null;
  level: number | null;
  experience: number | null;
};

export type HiscoreActivity = {
  name: string;
  rank: number | null;
  score: number | null;
};

export type PlayerHiscores = {
  player: string;
  fetchedAt: string;
  source: string;
  overall: HiscoreSkill;
  skills: HiscoreSkill[];
  activities: HiscoreActivity[];
};

export const RS3_SKILLS = [
  "Overall",
  "Attack",
  "Defence",
  "Strength",
  "Constitution",
  "Ranged",
  "Prayer",
  "Magic",
  "Cooking",
  "Woodcutting",
  "Fletching",
  "Fishing",
  "Firemaking",
  "Crafting",
  "Smithing",
  "Mining",
  "Herblore",
  "Agility",
  "Thieving",
  "Slayer",
  "Farming",
  "Runecrafting",
  "Hunter",
  "Construction",
  "Summoning",
  "Dungeoneering",
  "Divination",
  "Invention",
  "Archaeology",
  "Necromancy",
] as const;

export const RS3_ACTIVITIES = [
  "Bounty Hunter",
  "B.H. Rogues",
  "Dominion Tower",
  "The Crucible",
  "Castle Wars games",
  "B.A. Attackers",
  "B.A. Defenders",
  "B.A. Collectors",
  "B.A. Healers",
  "Duel Tournament",
  "Mobilising Armies",
  "Conquest",
  "Fist of Guthix",
  "GG: Athletics",
  "GG: Resource Race",
  "WE2: Armadyl Lifetime Contribution",
  "WE2: Bandos Lifetime Contribution",
  "WE2: Armadyl PvP kills",
  "WE2: Bandos PvP kills",
  "Heist Guard Level",
  "Heist Robber Level",
  "CFP: 5 game average",
  "AF15: Cow Tipping",
  "AF15: Rats killed after the miniquest",
  "RuneScore",
  "Clue Scrolls Easy",
  "Clue Scrolls Medium",
  "Clue Scrolls Hard",
  "Clue Scrolls Elite",
  "Clue Scrolls Master",
  "Leagues Points",
] as const;

function rankedValue(value: number): number | null {
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function parseLine(line: string): number[] {
  return line.split(",").map((part) => Number(part.trim()));
}

export function parseRs3Hiscores(
  raw: string,
  options: {
    player: string;
    source: string;
    fetchedAt?: string;
  },
): PlayerHiscores {
  const lines = raw
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < RS3_SKILLS.length) {
    throw new Error("RuneScape returned an incomplete hiscores response.");
  }

  const skills = RS3_SKILLS.map((name, index) => {
    const [rank, level, experience] = parseLine(lines[index] ?? "");

    return {
      name,
      rank: rankedValue(rank),
      level: rankedValue(level),
      experience: rankedValue(experience),
    };
  });

  const activities = lines.slice(RS3_SKILLS.length).map((line, index) => {
    const [rank, score] = parseLine(line);

    return {
      name: RS3_ACTIVITIES[index] ?? `Activity ${index + 1}`,
      rank: rankedValue(rank),
      score: rankedValue(score),
    };
  });

  return {
    player: options.player,
    fetchedAt: options.fetchedAt ?? new Date().toISOString(),
    source: options.source,
    overall: skills[0],
    skills: skills.slice(1),
    activities,
  };
}

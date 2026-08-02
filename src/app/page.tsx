"use client";

import Image from "next/image";
import { FormEvent, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  ChevronRight,
  Clock3,
  Grid3X3,
  List,
  Loader2,
  Search,
  Sparkles,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { HiscoreSkill, PlayerHiscores } from "@/lib/rs3-hiscores";

const FEATURED_SKILLS = [
  "Attack",
  "Strength",
  "Defence",
  "Ranged",
  "Magic",
  "Prayer",
  "Necromancy",
  "Archaeology",
];

const FEATURED_ACTIVITIES = [
  "RuneScore",
  "Clue Scrolls Easy",
  "Clue Scrolls Medium",
  "Clue Scrolls Hard",
  "Clue Scrolls Elite",
  "Clue Scrolls Master",
];

const GAME_SKILL_ORDER = [
  "Attack",
  "Constitution",
  "Mining",
  "Strength",
  "Agility",
  "Smithing",
  "Defence",
  "Herblore",
  "Fishing",
  "Ranged",
  "Thieving",
  "Cooking",
  "Prayer",
  "Crafting",
  "Firemaking",
  "Magic",
  "Fletching",
  "Woodcutting",
  "Runecrafting",
  "Slayer",
  "Farming",
  "Construction",
  "Hunter",
  "Summoning",
  "Dungeoneering",
  "Divination",
  "Invention",
  "Archaeology",
  "Necromancy",
];

const SKILL_ICON_FILES: Record<string, string> = {
  Attack: "Attack-icon.png",
  Defence: "Defence-icon.png",
  Strength: "Strength-icon.png",
  Constitution: "Constitution-icon.png",
  Ranged: "Ranged-icon.png",
  Prayer: "Prayer-icon.png",
  Magic: "Magic-icon.png",
  Cooking: "Cooking-icon.png",
  Woodcutting: "Woodcutting-icon.png",
  Fletching: "Fletching-icon.png",
  Fishing: "Fishing-icon.png",
  Firemaking: "Firemaking-icon.png",
  Crafting: "Crafting-icon.png",
  Smithing: "Smithing-icon.png",
  Mining: "Mining-icon.png",
  Herblore: "Herblore-icon.png",
  Agility: "Agility-icon.png",
  Thieving: "Thieving-icon.png",
  Slayer: "Slayer-icon.png",
  Farming: "Farming-icon.png",
  Runecrafting: "Runecrafting-icon.png",
  Hunter: "Hunter-icon.png",
  Construction: "Construction-icon.png",
  Summoning: "Summoning-icon.png",
  Dungeoneering: "Dungeoneering-icon.png",
  Divination: "Divination-icon.png",
  Invention: "Invention-icon.png",
  Archaeology: "Archaeology-icon.png",
  Necromancy: "Necromancy-icon.png",
};

type LookupState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: PlayerHiscores }
  | { status: "error"; message: string };

type SkillView = "list" | "game";

function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return "Unranked";
  return new Intl.NumberFormat("en-US").format(value);
}

function compactNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return "Unranked";
  return new Intl.NumberFormat("en-US", {
    compactDisplay: "short",
    maximumFractionDigits: 1,
    notation: "compact",
  }).format(value);
}

function formatFetchedAt(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getSkillIconUrl(skillName: string): string {
  const fileName = SKILL_ICON_FILES[skillName] ?? `${skillName}-icon.png`;
  return `https://runescape.wiki/w/Special:FilePath/${encodeURIComponent(
    fileName,
  )}`;
}

function getLevelTone(level: number | null | undefined): string {
  if (level === null || level === undefined) return "border-white/10 bg-white/5";
  if (level >= 120) return "border-primary/30 bg-primary/15 text-primary";
  if (level >= 99) return "border-amber-300/30 bg-amber-300/10 text-amber-100";
  return "border-white/10 bg-white/[0.05]";
}

export default function Home() {
  const [playerName, setPlayerName] = useState("");
  const [lookup, setLookup] = useState<LookupState>({ status: "idle" });
  const [skillView, setSkillView] = useState<SkillView>("list");

  const featured = useMemo(() => {
    if (lookup.status !== "success") return [];
    return FEATURED_SKILLS.map((name) =>
      lookup.data.skills.find((skill) => skill.name === name),
    ).filter(Boolean);
  }, [lookup]);

  const activityStats = useMemo(() => {
    if (lookup.status !== "success") return [];
    return FEATURED_ACTIVITIES.map((name) =>
      lookup.data.activities.find((activity) => activity.name === name),
    ).filter(Boolean);
  }, [lookup]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = playerName.trim();

    if (!name) {
      setLookup({
        status: "error",
        message: "Type a RuneScape display name to look up.",
      });
      return;
    }

    setLookup({ status: "loading" });

    try {
      const response = await fetch(`/api/player?name=${encodeURIComponent(name)}`);
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Lookup failed.");
      }

      setLookup({ status: "success", data: payload });
    } catch (error) {
      setLookup({
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "RuneScape hiscores did not respond.",
      });
    }
  }

  const hasResult = lookup.status === "success";

  return (
    <main className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <section className="mx-auto grid min-h-screen w-full max-w-[1800px] gap-6 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(280px,380px)_minmax(0,1fr)] lg:px-8 xl:grid-cols-[minmax(320px,420px)_minmax(0,1fr)]">
        <aside className="flex min-h-[calc(100vh-2.5rem)] min-w-0 flex-col justify-between rounded-lg border border-white/10 bg-[color-mix(in_oklch,var(--card),transparent_12%)] p-5 panel-shadow">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="grid size-11 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <BarChart3 className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-primary">RuneScope</p>
                  <p className="text-xs text-muted-foreground">RS3 hiscores</p>
                </div>
              </div>
              <a
                className="inline-flex size-9 items-center justify-center rounded-lg border border-white/10 text-muted-foreground transition hover:bg-white/5 hover:text-foreground"
                href="https://www.runescape.com/community"
                rel="noreferrer"
                target="_blank"
                aria-label="Open RuneScape community"
              >
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-12">
              <p className="inline-flex items-center gap-2 rounded-md border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Live lookup through RS3 Hiscores Lite
              </p>
              <h1 className="mt-5 text-4xl font-semibold leading-tight text-balance sm:text-5xl">
                Check RuneScape 3 player stats.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Type a display name to see total level, experience, ranks,
                combat skills, RuneScore, and clue scroll activity in one place.
              </p>
            </div>

            <form className="mt-8" onSubmit={handleSubmit}>
              <label className="text-sm font-medium" htmlFor="player-name">
                Player display name
              </label>
              <div className="mt-2 flex gap-2">
                <Input
                  id="player-name"
                  name="player-name"
                  value={playerName}
                  onChange={(event) => setPlayerName(event.target.value)}
                  placeholder="Example: Zezima"
                  className="h-11 rounded-lg bg-background/70 text-base"
                  autoComplete="off"
                  maxLength={12}
                />
                <Button
                  className="h-11 min-w-11 rounded-lg px-3"
                  disabled={lookup.status === "loading"}
                  type="submit"
                  aria-label="Look up player stats"
                >
                  {lookup.status === "loading" ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Search className="size-4" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">Lookup</span>
                </Button>
              </div>
              {lookup.status === "error" && (
                <p className="mt-3 rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {lookup.message}
                </p>
              )}
            </form>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-2 text-center">
            {["29 skills", "Ranks", "Activities"].map((item) => (
              <div
                className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-3 text-xs font-medium text-muted-foreground"
                key={item}
              >
                {item}
              </div>
            ))}
          </div>
        </aside>

        <section className="min-w-0 rounded-lg border border-white/10 bg-card/55 p-4 panel-shadow sm:p-5 lg:min-h-[calc(100vh-2.5rem)] lg:p-6">
          {!hasResult && lookup.status !== "loading" && (
            <div className="grid min-h-full place-items-center rounded-lg border border-dashed border-white/10 bg-background/35 p-8 text-center">
              <div className="max-w-md">
                <div className="mx-auto grid size-16 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <Trophy className="size-7" aria-hidden="true" />
                </div>
                <h2 className="mt-6 text-2xl font-semibold">
                  Your lookup table is ready.
                </h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  Search any ranked RS3 display name to load levels,
                  experience, ranks, and activity scores.
                </p>
              </div>
            </div>
          )}

          {lookup.status === "loading" && (
            <div className="grid min-h-full place-items-center rounded-lg border border-white/10 bg-background/35 p-8 text-center">
              <div>
                <Loader2
                  className="mx-auto size-10 animate-spin text-primary"
                  aria-hidden="true"
                />
                <p className="mt-4 text-sm text-muted-foreground">
                  Checking the RS3 hiscores...
                </p>
              </div>
            </div>
          )}

          {lookup.status === "success" && (
            <div className="space-y-5">
              <div className="rounded-lg border border-white/10 bg-background/55 p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase text-primary">
                      Player
                    </p>
                    <h2 className="mt-1 text-3xl font-semibold">
                      {lookup.data.player}
                    </h2>
                    <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock3 className="size-3.5" aria-hidden="true" />
                      Updated {formatFetchedAt(lookup.data.fetchedAt)}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-right">
                    <SummaryMetric
                      label="Total"
                      value={formatNumber(lookup.data.overall.level)}
                    />
                    <SummaryMetric
                      label="XP"
                      value={compactNumber(lookup.data.overall.experience)}
                    />
                    <SummaryMetric
                      label="Rank"
                      value={formatNumber(lookup.data.overall.rank)}
                    />
                  </div>
                </div>
              </div>

              <div className="flex min-w-0 flex-col gap-5 2xl:flex-row 2xl:flex-wrap 2xl:items-start">
                <div className="min-w-0 rounded-lg border border-white/10 bg-background/45 p-4 2xl:min-w-[680px] 2xl:flex-[1_1_680px]">
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="font-semibold">All Skills</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {skillView === "game"
                          ? "Levels at a glance"
                          : "Rank / level / XP"}
                      </p>
                    </div>
                    <div
                      aria-label="Skill view"
                      className="grid grid-cols-2 rounded-lg border border-white/10 bg-background/70 p-1"
                      role="group"
                    >
                      <Button
                        aria-pressed={skillView === "list"}
                        className="h-8 rounded-md px-2.5 data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                        data-active={skillView === "list"}
                        onClick={() => setSkillView("list")}
                        type="button"
                        variant="ghost"
                      >
                        <List className="size-4" aria-hidden="true" />
                        List
                      </Button>
                      <Button
                        aria-pressed={skillView === "game"}
                        className="h-8 rounded-md px-2.5 data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                        data-active={skillView === "game"}
                        onClick={() => setSkillView("game")}
                        type="button"
                        variant="ghost"
                      >
                        <Grid3X3 className="size-4" aria-hidden="true" />
                        Game
                      </Button>
                    </div>
                  </div>
                  <div className={skillView === "game" ? "block" : "hidden"}>
                    <SkillGameCard hiscores={lookup.data} />
                  </div>
                  <div className={skillView === "list" ? "block" : "hidden"}>
                    <SkillList skills={lookup.data.skills} />
                  </div>
                </div>

                <div className="min-w-0 space-y-5 2xl:flex-[0_1_320px]">
                  <div className="min-w-0 rounded-lg border border-white/10 bg-background/45 p-4">
                    <h3 className="font-semibold">Featured Skills</h3>
                    <div className="mt-4 space-y-3">
                      {featured.map((skill) => (
                        <div
                          className="flex items-center justify-between gap-3"
                          key={skill?.name}
                        >
                          <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                            {skill && (
                              <SkillIcon name={skill.name} className="size-6" />
                            )}
                            <span className="truncate">{skill?.name}</span>
                          </span>
                          <span className="rounded-md bg-white/[0.06] px-2 py-1 text-sm font-medium">
                            {formatNumber(skill?.level)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="min-w-0 rounded-lg border border-white/10 bg-background/45 p-4">
                    <h3 className="font-semibold">Activities</h3>
                    <div className="mt-4 space-y-2">
                      {activityStats.map((activity) => (
                        <div
                          className="flex items-center justify-between gap-3 rounded-md border border-white/10 px-3 py-2"
                          key={activity?.name}
                        >
                          <span className="min-w-0 truncate text-sm text-muted-foreground">
                            {activity?.name}
                          </span>
                          <span className="text-sm font-medium">
                            {formatNumber(activity?.score)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <a
                    className="flex items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/10 p-4 text-sm font-medium text-primary transition hover:bg-primary/15"
                    href={lookup.data.source}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Raw hiscores source
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

function SummaryMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-20 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold sm:text-base">{value}</p>
    </div>
  );
}

function SkillList({ skills }: { skills: HiscoreSkill[] }) {
  return (
    <div className="rounded-lg border border-white/10">
      <div className="hidden items-center gap-4 border-b border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium uppercase text-muted-foreground md:flex">
        <span className="min-w-0 flex-[1_1_220px]">Skill</span>
        <span className="w-24 shrink-0 text-right">Level</span>
        <span className="w-40 shrink-0 text-right">Experience</span>
        <span className="w-28 shrink-0 text-right">Rank</span>
      </div>
      <div className="divide-y divide-white/10">
        {skills.map((skill) => (
          <SkillRow key={skill.name} skill={skill} />
        ))}
      </div>
    </div>
  );
}

function SkillGameCard({ hiscores }: { hiscores: PlayerHiscores }) {
  const skills = hiscores.skills;
  const orderedSkills = GAME_SKILL_ORDER.map((skillName) =>
    skills.find((skill) => skill.name === skillName),
  ).filter((skill): skill is HiscoreSkill => Boolean(skill));
  const fetchedDate = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(hiscores.fetchedAt));

  return (
    <div className="mx-auto w-full max-w-[380px] overflow-hidden border border-slate-200 bg-white text-slate-900 shadow-[0_12px_32px_rgba(0,0,0,0.24)]">
      <div className="bg-[#28749d] px-4 py-2.5 text-center text-lg font-bold text-white">
        {hiscores.player}
      </div>
      <div className="bg-[#70abc9] px-4 py-2 text-center text-base font-bold text-white">
        Total level: {formatNumber(hiscores.overall.level)}
      </div>
      <div className="grid grid-cols-3 gap-x-9 gap-y-3.5 px-10 pb-4 pt-5">
        {orderedSkills.map((skill) => (
          <SkillGameCell key={skill.name} skill={skill} />
        ))}
      </div>
      <div className="px-5 pb-4 text-center text-sm leading-6 text-slate-800">
        <p>As of {fetchedDate}</p>
        <p>Hover for XP and rank. Ranks for RuneScape.</p>
      </div>
    </div>
  );
}

function SkillGameCell({ skill }: { skill: HiscoreSkill }) {
  const level = formatNumber(skill.level);

  return (
    <button
      className="flex h-8 min-w-0 items-center gap-2 text-left text-base leading-none text-slate-950 outline-none transition hover:text-[#28749d] focus-visible:ring-2 focus-visible:ring-[#28749d]/40"
      title={`${skill.name}: level ${level}, ${formatNumber(
        skill.experience,
      )} XP, rank ${formatNumber(skill.rank)}`}
      type="button"
    >
      <SkillIcon
        className="!size-8 !border-0 !bg-transparent !p-0"
        name={skill.name}
      />
      <span className="tabular-nums">{level}</span>
    </button>
  );
}

function SkillRow({ skill }: { skill: HiscoreSkill }) {
  const experienceProgress =
    skill.experience === null || skill.experience === undefined
      ? 0
      : Math.min(100, Math.max(0, (skill.experience / 200_000_000) * 100));

  return (
    <div
      className="flex flex-col gap-3 bg-background/30 p-3 transition hover:bg-white/[0.04] md:flex-row md:flex-wrap md:items-center md:gap-x-4"
      data-skill-row={skill.name}
    >
      <div className="flex min-w-0 items-center gap-3 md:flex-[1_1_220px]">
        <SkillIcon name={skill.name} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{skill.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground md:hidden">
            Rank {formatNumber(skill.rank)}
          </p>
        </div>
      </div>

      <StatCell
        className={`border ${getLevelTone(skill.level)}`}
        label="Level"
        widthClassName="md:w-24"
        value={formatNumber(skill.level)}
      />
      <StatCell
        label="XP"
        widthClassName="md:w-40"
        value={compactNumber(skill.experience)}
        detail={formatNumber(skill.experience)}
      />
      <StatCell
        label="Rank"
        widthClassName="md:w-28"
        value={formatNumber(skill.rank)}
      />

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-primary/70"
          style={{ width: `${experienceProgress}%` }}
        />
      </div>
    </div>
  );
}

function SkillIcon({
  className = "size-9",
  name,
}: {
  className?: string;
  name: string;
}) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-md border border-white/10 bg-[#1d2118] p-1 shadow-inner ${className}`}
    >
      <Image
        alt={`${name} skill icon`}
        sizes="32px"
        className="h-full w-full object-contain [image-rendering:auto]"
        height={32}
        loading="eager"
        src={getSkillIconUrl(name)}
        style={{ height: "100%", width: "100%" }}
        unoptimized
        width={32}
      />
    </span>
  );
}

function StatCell({
  className = "border border-white/10 bg-white/[0.04]",
  detail,
  label,
  value,
  widthClassName = "",
}: {
  className?: string;
  detail?: string;
  label: string;
  value: string;
  widthClassName?: string;
}) {
  return (
    <div
      className={`rounded-md px-2 py-2 text-right ${className} ${widthClassName} flex-1 md:shrink-0 md:flex-none md:border-0 md:bg-transparent md:px-0 md:py-0`}
    >
      <p className="text-[0.68rem] font-medium uppercase text-muted-foreground md:hidden">
        {label}
      </p>
      <p className="mt-0.5 truncate text-sm font-semibold md:mt-0">
        {value}
      </p>
      {detail && detail !== value && (
        <p className="hidden truncate text-[0.68rem] text-muted-foreground lg:block">
          {detail}
        </p>
      )}
    </div>
  );
}

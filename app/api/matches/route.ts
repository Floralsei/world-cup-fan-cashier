type Match = {
  id: string;
  group: string;
  home: string;
  away: string;
  status: "Live" | "Upcoming" | "Final";
  minute: string;
  kickoff: string;
  score: string;
  signal: string;
  demand: number;
};

type TxFixture = {
  Ts: number;
  StartTime: number;
  Competition: string;
  CompetitionId: number;
  FixtureId: number;
  Participant1: string;
  Participant2: string;
  Participant1IsHome: boolean;
};

type TxSoccerScore = {
  Goals?: number;
};

type TxSoccerTotalScore = {
  H1?: TxSoccerScore;
  HT?: TxSoccerScore;
  H2?: TxSoccerScore;
  ET1?: TxSoccerScore;
  ET2?: TxSoccerScore;
  PE?: TxSoccerScore;
  ETTotal?: TxSoccerScore;
  Total?: TxSoccerScore;
};

type TxScore = {
  fixtureId: number;
  gameState?: string;
  action?: string;
  ts?: number;
  scoreSoccer?: {
    Participant1?: TxSoccerTotalScore;
    Participant2?: TxSoccerTotalScore;
  };
};

export const dynamic = "force-dynamic";

const seedMatches: Match[] = [
  {
    id: "arg-mar",
    group: "Group A",
    home: "Argentina",
    away: "Morocco",
    status: "Live",
    minute: "63'",
    kickoff: "Today 20:00",
    score: "1-1",
    signal: "Momentum shift after equalizer",
    demand: 84,
  },
  {
    id: "jpn-esp",
    group: "Group C",
    home: "Japan",
    away: "Spain",
    status: "Upcoming",
    minute: "T-2h",
    kickoff: "Today 23:00",
    score: "0-0",
    signal: "High search demand in Asia",
    demand: 72,
  },
  {
    id: "bra-ger",
    group: "Round of 16",
    home: "Brazil",
    away: "Germany",
    status: "Upcoming",
    minute: "T-1d",
    kickoff: "Tomorrow 03:00",
    score: "0-0",
    signal: "Premium watch-party window",
    demand: 91,
  },
  {
    id: "usa-mex",
    group: "Group D",
    home: "USA",
    away: "Mexico",
    status: "Final",
    minute: "FT",
    kickoff: "Yesterday",
    score: "2-2",
    signal: "Receipts closed after full time",
    demand: 66,
  },
];

function bearer(token: string) {
  return token.startsWith("Bearer ") ? token : `Bearer ${token}`;
}

async function fetchJson<T>(url: URL, headers: HeadersInit) {
  const response = await fetch(url, {
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`TxLINE request failed with HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}

function toStartMs(startTime: number) {
  return startTime > 100_000_000_000 ? startTime : startTime * 1000;
}

function formatKickoff(startTime: number) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(new Date(toStartMs(startTime))) + " UTC";
}

function formatMinute(startTime: number, status: Match["status"]) {
  const startMs = toStartMs(startTime);
  const deltaMinutes = Math.round((Date.now() - startMs) / 60_000);

  if (status === "Final") {
    return "FT";
  }

  if (status === "Live") {
    return `${Math.max(1, deltaMinutes)}'`;
  }

  const minutesUntil = Math.max(0, -deltaMinutes);
  if (minutesUntil < 180) {
    return `T-${Math.max(1, Math.round(minutesUntil / 60))}h`;
  }

  return `T-${Math.max(1, Math.round(minutesUntil / 1440))}d`;
}

function totalGoals(total?: TxSoccerTotalScore) {
  const candidates = [
    total?.Total,
    total?.ETTotal,
    total?.PE,
    total?.H2,
    total?.HT,
    total?.H1,
  ];

  return candidates.find((candidate) => typeof candidate?.Goals === "number")?.Goals ?? 0;
}

function latestScore(scores: TxScore[]) {
  return scores
    .slice()
    .sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0))[0];
}

function scoreLine(score?: TxScore) {
  if (!score?.scoreSoccer) {
    return "0-0";
  }

  return `${totalGoals(score.scoreSoccer.Participant1)}-${totalGoals(
    score.scoreSoccer.Participant2,
  )}`;
}

function inferStatus(fixture: TxFixture, score?: TxScore): Match["status"] {
  const state = `${score?.gameState ?? ""} ${score?.action ?? ""}`.toLowerCase();

  if (
    state.includes("final") ||
    state.includes("finished") ||
    state.includes("full") ||
    state.includes("closed")
  ) {
    return "Final";
  }

  if (Date.now() >= toStartMs(fixture.StartTime)) {
    return "Live";
  }

  return "Upcoming";
}

function demandFor(fixtureId: number) {
  return 60 + (Math.abs(fixtureId) % 35);
}

function mapFixture(fixture: TxFixture, scores: TxScore[]): Match {
  const score = latestScore(scores);
  const status = inferStatus(fixture, score);
  const home = fixture.Participant1IsHome ? fixture.Participant1 : fixture.Participant2;
  const away = fixture.Participant1IsHome ? fixture.Participant2 : fixture.Participant1;

  return {
    id: String(fixture.FixtureId),
    group: fixture.Competition,
    home,
    away,
    status,
    minute: formatMinute(fixture.StartTime, status),
    kickoff: formatKickoff(fixture.StartTime),
    score: scoreLine(score),
    signal: score
      ? "TxLINE score snapshot active"
      : "TxLINE fixture snapshot active",
    demand: demandFor(fixture.FixtureId),
  };
}

async function fetchTxlineMatches() {
  const guestJwt = process.env.TXLINE_GUEST_JWT;
  const apiToken = process.env.TXLINE_API_TOKEN;

  if (!guestJwt || !apiToken) {
    return null;
  }

  const baseUrl = process.env.TXLINE_BASE_URL ?? "https://txline.txodds.com";
  const headers = {
    Authorization: bearer(guestJwt),
    "X-Api-Token": apiToken,
  };
  const fixturesUrl = new URL("/api/fixtures/snapshot", baseUrl);

  if (process.env.TXLINE_START_EPOCH_DAY) {
    fixturesUrl.searchParams.set("startEpochDay", process.env.TXLINE_START_EPOCH_DAY);
  }

  if (process.env.TXLINE_COMPETITION_ID) {
    fixturesUrl.searchParams.set("competitionId", process.env.TXLINE_COMPETITION_ID);
  }

  const fixtures = await fetchJson<TxFixture[]>(fixturesUrl, headers);
  const displayFixtures = fixtures
    .slice()
    .sort(
      (a, b) =>
        Math.abs(toStartMs(a.StartTime) - Date.now()) -
        Math.abs(toStartMs(b.StartTime) - Date.now()),
    )
    .slice(0, 6);

  const matches = await Promise.all(
    displayFixtures.map(async (fixture) => {
      try {
        const scoresUrl = new URL(`/api/scores/snapshot/${fixture.FixtureId}`, baseUrl);
        const scores = await fetchJson<TxScore[]>(scoresUrl, headers);
        return mapFixture(fixture, scores);
      } catch {
        return mapFixture(fixture, []);
      }
    }),
  );

  return matches;
}

export async function GET() {
  try {
    const txlineMatches = await fetchTxlineMatches();

    if (txlineMatches?.length) {
      return Response.json({
        source: "txline-live",
        note: "Fixtures come from TxLINE /api/fixtures/snapshot. Scores are enriched from /api/scores/snapshot/{fixtureId} when available.",
        fetchedAt: new Date().toISOString(),
        matches: txlineMatches,
      });
    }
  } catch (error) {
    return Response.json({
      source: "seed-fallback",
      note: error instanceof Error
        ? error.message
        : "TxLINE fetch failed. Seed demo returned for public judging.",
      matches: seedMatches,
    });
  }

  return Response.json({
    source: "seed-demo",
    note: "Seed demo is active so judges can test without creating a wallet, signing a transaction, or seeing private API credentials.",
    matches: seedMatches,
  });
}

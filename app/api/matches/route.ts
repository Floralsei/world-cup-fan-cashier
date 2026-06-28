const seedMatches = [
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

export async function GET() {
  const hasToken = Boolean(process.env.TXLINE_API_TOKEN);

  return Response.json({
    source: hasToken ? "txline-token-configured" : "seed-demo",
    note: hasToken
      ? "TXLINE_API_TOKEN is configured. Wire the activated TxLINE endpoints here for live judging data."
      : "Seed demo is active so judges can test without creating a wallet, signing a transaction, or seeing private API credentials.",
    matches: seedMatches,
  });
}

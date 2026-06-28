"use client";

import { useEffect, useMemo, useState } from "react";

type Rail = "USDC" | "USDT" | "Alipay";
type MatchStatus = "Live" | "Upcoming" | "Final";

type Match = {
  id: string;
  group: string;
  home: string;
  away: string;
  status: MatchStatus;
  minute: string;
  kickoff: string;
  score: string;
  signal: string;
  demand: number;
};

type MatchesResponse = {
  source?: string;
  matches?: Match[];
};

type OrderStatus = "Paid" | "Waiting";

type Order = {
  id: string;
  buyer: string;
  rail: Rail;
  amount: number;
  status: OrderStatus;
  matchId: string;
};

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

const initialOrders: Order[] = [
  {
    id: "R-1048",
    buyer: "Ana",
    rail: "USDC",
    amount: 24,
    status: "Paid",
    matchId: "arg-mar",
  },
  {
    id: "R-1049",
    buyer: "Ken",
    rail: "Alipay",
    amount: 18,
    status: "Waiting",
    matchId: "jpn-esp",
  },
  {
    id: "R-1050",
    buyer: "Mira",
    rail: "USDT",
    amount: 36,
    status: "Paid",
    matchId: "bra-ger",
  },
];

export default function Home() {
  const [matches, setMatches] = useState<Match[]>(seedMatches);
  const [feedLabel, setFeedLabel] = useState("Seed feed active");
  const [selectedMatchId, setSelectedMatchId] = useState(seedMatches[0].id);
  const [offerName, setOfferName] = useState("Match-night fan pass");
  const [amount, setAmount] = useState(18);
  const [rails, setRails] = useState<Record<Rail, boolean>>({
    USDC: true,
    USDT: true,
    Alipay: true,
  });
  const [orders, setOrders] = useState<Order[]>(initialOrders);

  useEffect(() => {
    let ignore = false;

    async function loadMatches() {
      try {
        const response = await fetch("/api/matches", { cache: "no-store" });
        const data = (await response.json()) as MatchesResponse;

        if (!ignore && data.matches?.length) {
          setMatches(data.matches);
          setFeedLabel(
            data.source === "txline-live"
              ? "TxLINE live feed"
              : data.source === "seed-fallback"
                ? "Seed fallback active"
                : "Seed feed active",
          );
          setSelectedMatchId((current) =>
            data.matches?.some((match) => match.id === current)
              ? current
              : data.matches?.[0]?.id ?? current,
          );
        }
      } catch {
        setFeedLabel("Seed feed active");
      }
    }

    loadMatches();

    return () => {
      ignore = true;
    };
  }, []);

  const selectedMatch =
    matches.find((match) => match.id === selectedMatchId) ?? matches[0];
  const enabledRails = (Object.keys(rails) as Rail[]).filter((rail) => rails[rail]);
  const slug = `${selectedMatch.home.slice(0, 3)}-${selectedMatch.away.slice(
    0,
    3,
  )}-${offerName.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`.replace(
    /-+/g,
    "-",
  );

  const visibleOrders = orders.filter((order) => order.matchId === selectedMatchId);
  const paidRevenue = orders
    .filter((order) => order.status === "Paid")
    .reduce((sum, order) => sum + order.amount, 0);
  const waitingCount = orders.filter((order) => order.status === "Waiting").length;
  const paidCount = orders.filter((order) => order.status === "Paid").length;

  const railTotals = useMemo(() => {
    return orders.reduce<Record<Rail, number>>(
      (totals, order) => {
        totals[order.rail] += order.status === "Paid" ? order.amount : 0;
        return totals;
      },
      { USDC: 0, USDT: 0, Alipay: 0 },
    );
  }, [orders]);

  function addDemoOrder(rail: Rail) {
    setOrders((current) => [
      {
        id: `R-${1051 + current.length}`,
        buyer: rail === "Alipay" ? "Li Wei" : rail === "USDT" ? "Noah" : "Sofia",
        rail,
        amount,
        status: "Waiting",
        matchId: selectedMatch.id,
      },
      ...current,
    ]);
  }

  function markPaid(id: string) {
    setOrders((current) =>
      current.map((order) =>
        order.id === id ? { ...order, status: "Paid" } : order,
      ),
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f7f2] text-[#111713]">
      <header className="border-b border-[#d6ddcf] bg-[#fbfcf7]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase text-[#557056]">
              TxODDS World Cup Hackathon Demo
            </p>
            <h1 className="text-2xl font-semibold">
              World Cup Fan Cashier
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-md border border-[#cdd8c8] bg-white px-3 py-2">
              {feedLabel}
            </span>
            <span className="rounded-md border border-[#f0c36c] bg-[#fff6d8] px-3 py-2 text-[#6a4b00]">
              No wagering
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-4 px-5 py-5 xl:grid-cols-[360px_1fr_340px]">
        <section className="rounded-lg border border-[#d6ddcf] bg-white p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Create Link</h2>
            <span className="text-sm text-[#687168]">{enabledRails.length} rails</span>
          </div>

          <label className="text-sm font-medium text-[#4e5c51]" htmlFor="offer">
            Offer
          </label>
          <input
            id="offer"
            className="mt-2 w-full rounded-md border border-[#cbd6c7] bg-[#fbfcf7] px-3 py-3 text-sm outline-none focus:border-[#2d7d46]"
            value={offerName}
            onChange={(event) => setOfferName(event.target.value)}
          />

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-[#4e5c51]" htmlFor="amount">
                Price
              </label>
              <input
                id="amount"
                type="number"
                min="1"
                className="mt-2 w-full rounded-md border border-[#cbd6c7] bg-[#fbfcf7] px-3 py-3 text-sm outline-none focus:border-[#2d7d46]"
                value={amount}
                onChange={(event) => setAmount(Number(event.target.value))}
              />
            </div>
            <div>
              <p className="text-sm font-medium text-[#4e5c51]">Auto-close</p>
              <div className="mt-2 rounded-md border border-[#cbd6c7] bg-[#fbfcf7] px-3 py-3 text-sm">
                {selectedMatch.status === "Live" ? "Full time" : "Kickoff"}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-sm font-medium text-[#4e5c51]">Payment rails</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(Object.keys(rails) as Rail[]).map((rail) => (
                <button
                  key={rail}
                  className={`rounded-md border px-3 py-2 text-sm font-medium ${
                    rails[rail]
                      ? "border-[#2d7d46] bg-[#dff4e2] text-[#174d28]"
                      : "border-[#d7ded1] bg-[#f6f7f2] text-[#7b8378]"
                  }`}
                  onClick={() =>
                    setRails((current) => ({ ...current, [rail]: !current[rail] }))
                  }
                >
                  {rail}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-[#d8ded2] bg-[#f8faf4] p-3">
            <p className="text-xs font-semibold uppercase text-[#667160]">
              Share link
            </p>
            <p className="mt-2 break-all font-mono text-sm">
              fancashier.demo/{slug}
            </p>
          </div>

          <div className="mt-4 grid gap-2">
            {enabledRails.map((rail) => (
              <button
                key={rail}
                className="rounded-md bg-[#18251b] px-3 py-3 text-sm font-semibold text-white"
                onClick={() => addDemoOrder(rail)}
              >
                Simulate {rail} checkout
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="rounded-lg border border-[#d6ddcf] bg-white">
            <div className="border-b border-[#e3e8de] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#557056]">
                    {selectedMatch.group} / {selectedMatch.kickoff}
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold">
                    {selectedMatch.home} vs {selectedMatch.away}
                  </h2>
                </div>
                <div className="rounded-md border border-[#cbd6c7] bg-[#f8faf4] px-3 py-2 text-sm">
                  {selectedMatch.status} {selectedMatch.minute}
                </div>
              </div>
            </div>

            <div className="grid gap-4 p-4 lg:grid-cols-[1fr_220px]">
              <div className="min-h-[300px] rounded-lg border border-[#d8ded2] bg-[#15241a] p-4 text-white">
                <div className="flex items-center justify-between text-sm text-[#b9d3be]">
                  <span>Match board</span>
                  <span>TxODDS seed feed</span>
                </div>
                <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
                  <TeamBlock name={selectedMatch.home} side="home" />
                  <div className="rounded-md border border-[#5f7c61] bg-[#0f1b13] px-5 py-4 text-center">
                    <p className="text-3xl font-semibold">{selectedMatch.score}</p>
                    <p className="mt-1 text-sm text-[#b9d3be]">{selectedMatch.minute}</p>
                  </div>
                  <TeamBlock name={selectedMatch.away} side="away" />
                </div>
                <div className="mt-8 h-3 rounded-md bg-[#314135]">
                  <div
                    className="h-3 rounded-md bg-[#d4a017]"
                    style={{ width: `${selectedMatch.demand}%` }}
                  />
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <Metric label="Demand" value={`${selectedMatch.demand}%`} />
                  <Metric label="Signal" value={selectedMatch.signal} />
                  <Metric label="Close rule" value={selectedMatch.status === "Live" ? "Full time" : "Kickoff"} />
                </div>
              </div>

              <div className="rounded-lg border border-[#d8ded2] bg-[#fbfcf7] p-4">
                <p className="text-sm font-semibold text-[#53604f]">
                  Buyer checkout
                </p>
                <h3 className="mt-2 text-xl font-semibold">{offerName}</h3>
                <p className="mt-1 text-sm text-[#677065]">
                  {selectedMatch.home} vs {selectedMatch.away}
                </p>
                <p className="mt-4 text-3xl font-semibold">${amount}</p>
                <div className="mt-4 grid gap-2">
                  {enabledRails.map((rail) => (
                    <div
                      key={rail}
                      className="rounded-md border border-[#d6ded0] bg-white p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{rail}</span>
                        <span className="text-sm text-[#657061]">Manual verify</span>
                      </div>
                      <p className="mt-2 font-mono text-xs text-[#5c655b]">
                        {rail === "Alipay"
                          ? "QR uploaded by seller"
                          : `${rail.toLowerCase()}_address_7Qw...demo`}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-4">
            {matches.map((match) => (
              <button
                key={match.id}
                className={`rounded-lg border p-3 text-left ${
                  match.id === selectedMatchId
                    ? "border-[#2d7d46] bg-[#e3f5e3]"
                    : "border-[#d7ded1] bg-white"
                }`}
                onClick={() => setSelectedMatchId(match.id)}
              >
                <p className="text-xs font-semibold uppercase text-[#697366]">
                  {match.status} / {match.minute}
                </p>
                <p className="mt-2 font-semibold">{match.home}</p>
                <p className="text-sm text-[#697366]">vs {match.away}</p>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-[#d6ddcf] bg-white p-4">
          <h2 className="text-lg font-semibold">Seller Board</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Stat label="Paid revenue" value={`$${paidRevenue}`} tone="green" />
            <Stat label="Paid orders" value={String(paidCount)} tone="gold" />
            <Stat label="Waiting" value={String(waitingCount)} tone="red" />
            <Stat label="Matches" value={String(matches.length)} tone="neutral" />
          </div>

          <div className="mt-4 rounded-lg border border-[#d8ded2] bg-[#f8faf4] p-3">
            <p className="text-sm font-semibold text-[#53604f]">Rail mix</p>
            <div className="mt-3 space-y-2">
              {(Object.keys(railTotals) as Rail[]).map((rail) => (
                <div key={rail}>
                  <div className="flex justify-between text-sm">
                    <span>{rail}</span>
                    <span>${railTotals[rail]}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-md bg-[#e2e7dd]">
                    <div
                      className="h-2 rounded-md bg-[#2d7d46]"
                      style={{ width: `${Math.min(100, railTotals[rail] * 2)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Orders for match</h3>
              <span className="text-sm text-[#677065]">{visibleOrders.length}</span>
            </div>
            <div className="mt-3 space-y-2">
              {visibleOrders.length === 0 ? (
                <p className="rounded-md border border-[#d8ded2] bg-[#f8faf4] p-3 text-sm text-[#657061]">
                  No orders yet.
                </p>
              ) : (
                visibleOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-md border border-[#d8ded2] bg-[#fbfcf7] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{order.buyer}</p>
                        <p className="text-sm text-[#677065]">
                          {order.id} / {order.rail} / ${order.amount}
                        </p>
                      </div>
                      {order.status === "Paid" ? (
                        <span className="rounded-md bg-[#dff4e2] px-2 py-1 text-xs font-semibold text-[#174d28]">
                          Paid
                        </span>
                      ) : (
                        <button
                          className="rounded-md bg-[#18251b] px-3 py-2 text-xs font-semibold text-white"
                          onClick={() => markPaid(order.id)}
                        >
                          Mark paid
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function TeamBlock({ name, side }: { name: string; side: "home" | "away" }) {
  return (
    <div className={`text-${side === "home" ? "left" : "right"}`}>
      <div className="inline-flex h-14 w-14 items-center justify-center rounded-md bg-[#f5f7f2] text-lg font-semibold text-[#1a231c]">
        {name.slice(0, 2).toUpperCase()}
      </div>
      <p className="mt-3 text-xl font-semibold">{name}</p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-[#435746] bg-[#0f1b13] p-3">
      <p className="text-xs uppercase text-[#b9d3be]">{label}</p>
      <p className="mt-2 text-sm font-semibold">{value}</p>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "green" | "gold" | "red" | "neutral";
}) {
  const tones = {
    green: "border-[#7fc68b] bg-[#e5f6e6]",
    gold: "border-[#e6c35d] bg-[#fff6d8]",
    red: "border-[#e6a09a] bg-[#fff0ed]",
    neutral: "border-[#ccd6c7] bg-[#f8faf4]",
  };

  return (
    <div className={`rounded-lg border p-3 ${tones[tone]}`}>
      <p className="text-xs font-semibold uppercase text-[#566250]">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}

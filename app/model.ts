export const stories = {
  business: [
    "Should I start a business?",
    350000,
    75000,
    45000,
    12,
    20000,
    65000,
    100000,
    6,
    0,
    "Offer one small paid pilot before resigning.",
    "Could you test demand while keeping your job?",
  ],
  move: [
    "Should I move abroad?",
    100000,
    70000,
    40000,
    12,
    140000,
    80000,
    150000,
    8,
    0,
    "Confirm when the deposit and first salary are due.",
    "Could your employer cover an advance before the move?",
  ],
  career: [
    "Should I switch careers?",
    200000,
    65000,
    35000,
    14,
    48000,
    33000,
    60000,
    18,
    0,
    "Try one weekend project in the new role.",
    "Could you shadow someone before paying for training?",
  ],
  couple: [
    "Can we manage two cities?",
    260000,
    130000,
    80000,
    14,
    165000,
    100000,
    80000,
    8,
    0,
    "Agree on a trial end date and a time to reconnect.",
    "Could you try one month apart before signing a lease?",
  ],
} as const;
export const names = [
  "savings",
  "income",
  "expenses",
  "hours",
  "pay",
  "cost",
  "upfront",
  "free",
  "gap",
] as const;
export type Twin = Record<(typeof names)[number], number> & {
  decision: string;
  priority: "time" | "money" | "together";
  focus: keyof typeof stories;
};
export function sample(f: Twin["focus"]): Twin {
  return {
    focus: f,
    decision: stories[f][0],
    priority: f === "couple" ? "together" : "money",
    ...Object.fromEntries(names.map((n, i) => [n, stories[f][i + 1]])),
  } as Twin;
}
export function simulate(p: Twin, delay = 0) {
  let b = p.savings,
    low = b,
    first = -1,
    recovery = -1;
  const check = (i: number) => {
    low = Math.min(b, low);
    if (b < 0 && first < 0) first = i;
    if (first >= 0 && recovery < 0 && b >= 0) recovery = i;
  };
  const months = Array.from({ length: 12 }, (_, i) => {
    if (i === delay) {
      b -= p.upfront;
      check(i);
    }
    b +=
      i < delay
        ? p.income - p.expenses
        : (i < delay + p.gap ? 0 : p.pay) - p.cost;
    check(i + 1);
    return b;
  });
  return {
    months,
    low,
    first,
    recovery,
    end: b,
    base: p.savings + 12 * (p.income - p.expenses),
    hours: Math.round(((p.free - p.hours) * 52 * (12 - delay)) / 12),
  };
}

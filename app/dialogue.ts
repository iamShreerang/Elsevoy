export function classify(s: string) {
  if (
    /unsafe|afraid|scared|threat|coerc|abuse|violence|hit me|hurt me|stalk/i.test(
      s,
    )
  )
    return "safety";
  if (
    /fight|argument|ignored|texting|reply|misunderstand|break.?up|relationship|missed call/i.test(
      s,
    )
  )
    return "talk";
  if (
    /partner|marri|girl ?friend|boy ?friend|wife|husband|together|couple|long.distance/i.test(
      s,
    )
  )
    return "couple";
  if (/move|relocat|abroad|city/i.test(s)) return "move";
  if (/startup|business|freelanc|founder/i.test(s)) return "business";
  if (/job|career|switch|work|offer/i.test(s)) return "career";
  return "other";
}
export const prompts = {
  business: [
    "What could change your mind about launching?",
    "A paying customer",
    "More savings",
    "Time for a pilot",
  ],
  move: [
    "What would make moving easier?",
    "An advance",
    "A later start",
    "More time at home",
  ],
  career: [
    "What would make the switch worth it?",
    "A higher salary",
    "A trial project",
    "Shorter hours",
  ],
  couple: [
    "What would you most like to protect?",
    "Our savings",
    "Both careers",
    "Time together",
  ],
  other: [
    "Which part should we explore first?",
    "Work",
    "Moving",
    "Our relationship",
  ],
};
export const experiments = {
  business: [
    "Ask one customer to commit to a paid trial.",
    "Price a smaller launch and compare the upfront cost.",
    "Block one weekend for a small pilot.",
  ],
  move: [
    "Ask for a written deposit advance date.",
    "Ask about a delayed start before committing to a lease.",
    "Map a typical week including travel home.",
  ],
  career: [
    "Ask for the take-home figure in writing.",
    "Try a small project before paying for training.",
    "Ask a teammate about a typical workweek.",
  ],
  couple: [
    "Set a joint cap for extra rent.",
    "Check whether one employer allows a transfer.",
    "Try a shared weekly schedule before moving.",
  ],
};

"use client";
import { useState } from "react";
import { classify, prompts, experiments } from "./dialogue";
import type { Twin } from "./model";
type Intent = ReturnType<typeof classify>;
export default function Guide({
  question,
  compare,
  enabled,
  relationship,
}: {
  relationship: boolean;
  question: string;
  compare: (f: Twin["focus"], s: string, time: boolean) => void;
  enabled: boolean;
}) {
  const [intent, set] = useState<Intent>(
      relationship ? "talk" : classify(question),
    ),
    [answer, pick] = useState(-1),
    [topic, write] = useState(question),
    [goal, change] = useState(""),
    [reply, show] = useState(""),
    [loading, wait] = useState(false),
    [both, pair] = useState(false),
    [first, choose] = useState(""),
    [second, next] = useState(""),
    [done, finish] = useState(false);
  const safe =
    intent === "safety" ||
    classify(topic) === "safety" ||
    classify(goal) === "safety";
  if (safe)
    return (
      <section>
        <h2>Put your safety first</h2>
        <p>
          You don’t need to involve your partner. If there’s immediate danger,
          contact local emergency services. Consider reaching out to someone you
          trust from a safe device.
        </p>
        <button onClick={() => location.replace("/")}>Leave this screen</button>
      </section>
    );
  function reset(i: Intent) {
    set(i);
    pick(-1);
    change("");
    show("");
    pair(false);
    choose("");
    next("");
    finish(false);
  }
  async function ask() {
    wait(true);
    show("");
    try {
      const r = await fetch("/api/dialogue", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-elsevoy": "1" },
        body: JSON.stringify({ topic, goal, focus: intent }),
      });
      if (!r.ok) throw Error();
      show((await r.json()).text);
    } catch {
      show("AI unavailable. You can still use the guided options below.");
    } finally {
      wait(false);
    }
  }
  const coach = enabled ? (
    <aside>
      <p>
        Optional AI coaching sends only the situation and your selected priority
        to the configured AI service (Groq or OpenAI). Leave out names and private messages.
      </p>
      <button disabled={loading || !topic.trim() || !goal} onClick={ask}>
        {loading ? "Thinking…" : "Ask for a follow-up"}
      </button>
      <p role="status">{reply}</p>
    </aside>
  ) : (
    <p>
      Guided demo · Rule-based suggestions. This conversation isn’t saved. Use
      fictional details.
    </p>
  );
  const talk = intent === "talk";
  const needs = [
    "A reliable time to talk",
    "Space after work",
    "A little reassurance",
  ];
  return (
    <div className="guide">
      <small>
        {talk ? "Together" : "Decision guide"}　 /　{" "}
        {both ? "Shared screen" : "Just me"}
      </small>
      <h1>{talk ? "Let’s hear each other." : "Let’s think it through."}</h1>
      {!both && (
        <>
          <label>
            {talk ? "What happened?" : "What are you deciding?"}
            <textarea
              disabled={loading}
              rows={3}
              value={topic}
              maxLength={240}
              placeholder="We missed our evening call twice this week."
              onChange={(e) => {
                write(e.target.value);
                show("");
              }}
            />
          </label>
          <select
            aria-label="Change topic"
            disabled={loading}
            value={intent}
            onChange={(e) => reset(e.target.value as Intent)}
          >
            {Object.entries({
              other: "Something else",
              business: "Start a business",
              career: "Change jobs",
              move: "Relocate",
              couple: "Make a shared decision",
              talk: "Understand a disagreement",
            }).map(([v, n]) => (
              <option key={v} value={v}>
                {n}
              </option>
            ))}
          </select>
        </>
      )}
      {talk ? (
        both ? (
          <section>
            <h2>Two sides, one situation</h2>
            <p>
              Fictional role-play only. Everyone here can see both choices. No
              AI call or account sharing.
            </p>
            {!done ? (
              [0, 1].map((i) => (
                <label key={i}>
                  {i ? "Kabir" : "Riya"} · choose what to include
                  <select
                    value={i ? second : first}
                    onChange={(e) => (i ? next : choose)(e.target.value)}
                  >
                    <option value="">Leave out</option>
                    {needs.map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              ))
            ) : (
              <>
                <p>
                  {first} · {second}
                </p>
                <h3>
                  {first === second
                    ? "A shared priority"
                    : "Two different needs"}
                </h3>
                <p>
                  {[...new Set([first, second])]
                    .map(
                      (n) =>
                        [
                          "Agree on a call time with a backup slot.",
                          "Leave a break after work before calling.",
                          "Send a short message when plans change.",
                        ][needs.indexOf(n)],
                    )
                    .join(" ")}
                </p>
                <p>
                  After a week, ask separately what helped and what felt like
                  pressure.
                </p>
              </>
            )}
            <button
              className="primary"
              disabled={!first || !second}
              onClick={() => finish(!done)}
            >
              {done ? "Change priorities" : "Compare included choices"}
            </button>
            <button onClick={() => reset("talk")}>Return to solo</button>
          </section>
        ) : (
          <>
            <section>
              <h2>What do you need most?</h2>
              {needs.map((n, i) => (
                <button
                  key={n}
                  disabled={loading}
                  className={goal === n ? "selected" : ""}
                  onClick={() => {
                    pick(i);
                    change(n);
                    show("");
                  }}
                >
                  {n}
                </button>
              ))}
              {answer >= 0 && (
                <>
                  <p>
                    Your account is one perspective. The other person’s
                    intentions are still unknown.
                  </p>
                  <label>
                    Try this opener · edit before using
                    <textarea
                      key={answer}
                      rows={4}
                      defaultValue={
                        [
                          "I’d like to make time for us. Could we find a time that works for both of us?",
                          "I need a little time to unwind. Could we talk after dinner?",
                          "I’ve been feeling unsure. Could we check in about how we’re both doing?",
                        ][answer]
                      }
                    />
                  </label>
                  {coach}
                </>
              )}
            </section>
            <button
              disabled={loading}
              onClick={() => {
                write("");
                pair(true);
                show("");
              }}
            >
              Clear my text and try both roles →
            </button>
            <a href="/demo/index.html#together">
              Discovery games & shared plans →
            </a>
          </>
        )
      ) : (
        <>
          <section>
            <h2>{prompts[intent][0]}</h2>
            {prompts[intent].slice(1).map((n, i) => (
              <button
                disabled={loading}
                key={n}
                className={goal === n ? "selected" : ""}
                onClick={() => {
                  if (intent === "other")
                    return reset((["career", "move", "talk"] as const)[i]);
                  pick(i);
                  change(n);
                  show("");
                }}
              >
                {n}
              </button>
            ))}
            {answer >= 0 && intent !== "other" && (
              <>
                <div className="line">
                  <small>One small test</small>
                  <h3>{experiments[intent][answer]}</h3>
                </div>
                {coach}
                <button
                  className="primary"
                  onClick={() => compare(intent, topic, answer === 2)}
                >
                  Compare three paths →
                </button>
              </>
            )}
          </section>
          <button disabled={loading} onClick={() => reset("talk")}>
            Talk through a disagreement
          </button>
        </>
      )}
    </div>
  );
}

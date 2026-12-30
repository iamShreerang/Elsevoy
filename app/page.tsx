"use client";
import Guide from "./Guide";
import { Chart, Icon } from "./visual";
import { useState, useEffect } from "react";
import { stories, names, sample, simulate, type Twin } from "./model";
const server = process.env.NEXT_PUBLIC_MODE === "server",
  key = "elsevoy10";
const money = (n: number) =>
  (n < 0 ? "−" : "") + "₹" + Math.abs(n).toLocaleString("en-IN");
const fields = [
  "Available cash",
  "Monthly take-home",
  "Monthly expenses",
  "Hours per week",
  "New take-home",
  "New expenses",
  "Upfront payment",
  "New hours per week",
  "Unpaid months",
];
const priorities = {
  money: "Cash security",
  time: "Free time",
  together: "Time together",
};
const date = (i: number) =>
  i < 0 ? "None this year" : i === 0 ? "Today" : "Month " + i;
async function api(url: string, method = "GET", body?: unknown) {
  const r = await fetch("/api/" + url, {
    method,
    headers: { "x-elsevoy": "1", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok)
    throw Error(
      typeof data.detail === "string"
        ? data.detail
        : "Check the details and try again.",
    );
  return data;
}
export default function App() {
  const [p, set] = useState<Twin>(sample("move")),
    [saved, remember] = useState<Twin | null>(null),
    [page, step] = useState(0),
    [q, ask] = useState(""),
    [msg, say] = useState(""),
    [user, login] = useState(""),
    [wait, busy] = useState(false),
    [ai, reply] = useState("");
  function go(i: number) {
    if(page===6 || page===7 || i===0) ask("");
    step(i);
    say("");
    reply("");
    window.scrollTo(0, 0);
  }
  async function run(fn: () => Promise<void>) {
    busy(true);
    say("");
    try {
      await fn();
    } catch (e) {
      say((e as Error).message);
    } finally {
      busy(false);
    }
  }
  useEffect(() => {
    run(async () => {
      if (server) {
        const a = await api("account");
        login(a.username || "");
        remember(a.profile);
      } else remember(JSON.parse(localStorage.getItem(key) || "null"));
    });
  }, []);
  function select(f: Twin["focus"], text = "") {
    set({ ...sample(f), decision: text || stories[f][0] });
    go(1);
  }
  function start() {
    const s = q.trim();
    if (!s) return say("Choose an example or type a question.");
    go(6);
  }
  function save(clear = false) {
    run(async () => {
      if (server) {
        if (!user) {
          go(5);
          return;
        }
        await api(
          "account/profile",
          clear ? "DELETE" : "PUT",
          clear ? undefined : p,
        );
      } else if (clear) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(p));
      remember(clear ? null : p);
      if (clear) {
        ask("");
        set(sample("move"));
        go(0);
      }
      say(
        clear
          ? "Saved twin deleted."
          : server
            ? "Saved to your account."
            : "Saved on this browser. Anyone using it can see this twin.",
      );
    });
  }
  let a = simulate(p),
    b = simulate(p, 3),
    isPair = p.focus === "couple",
    time = isPair ? "hours together" : "free hours";
  const edit = (lo: number, hi: number) => (
    <form
      key={page}
      onSubmit={(e) => {
        e.preventDefault();
        let data = new FormData(e.currentTarget);
        set({
          ...p,
          ...Object.fromEntries([...data].map(([k, v]) => [k, Number(v)])),
        });
        go(page + 1);
      }}
    >
      <div className="grid">
        {names.slice(lo, hi).map((n, i) => (
          <label key={n}>
            {fields[lo + i]}
            {["hours", "free", "gap"].includes(n) ? "" : " (₹)"}
            <input
              name={n}
              defaultValue={p[n]}
              required
              min="0"
              max={n === "gap" ? 12 : ["hours", "free"].includes(n) ? 168 : 1e9}
              type="number"
              inputMode="numeric"
            />
          </label>
        ))}
      </div>
      <button className="primary">
        {page === 2 ? "Next · new plan" : "Compare my paths"} →
      </button>
    </form>
  );
  return (
    <>
      <div className={page === 0 ? "land" : "inside"} aria-hidden="true">
        <div className="sparks">
          {Array.from({ length: 32 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37) % 100) + "%",
                top: ((i * 17) % 92) + "%",
                animationDelay: -i * 0.7 + "s",
              }}
            />
          ))}
        </div>
      </div>
      <header>
        <button className="brand" onClick={() => go(0)}>
          <svg width="43" height="32" viewBox="0 0 50 32">
            <path
              d="M25 16C8 -9 -6 28 12 28S31 4 39 4C58 4 40 45 25 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path d="M13 2l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="currentColor" />
          </svg>
          Elsevoy
        </button>
        <nav>
          <button className={page === 0 ? "active" : ""} onClick={() => go(0)}>
            <Icon i={0} />
            Home
          </button>
          <a href="/demo/index.html">
            <Icon i={1} />
            Explore
          </a>
          <button
            onClick={() => {
              ask("");
              go(7);
            }}
          >
            <Icon i={2} />
            Together
          </button>
          <button className={page === 5 ? "active" : ""} onClick={() => go(5)}>
            <Icon i={3} />
            My twin
          </button>
        </nav>
        <button className="account" onClick={() => go(5)}>
          <span>{server ? user || "Sign in" : "Demo mode"}</span>
          <Icon i={3} />
        </button>
      </header>
      <main key={page} className={page === 0 ? "wide" : "inner"}>
        {page === 0 ? (
          <>
            <article>
              <small>
                <Icon i={4} /> ONE LIFE. INFINITE POSSIBILITIES.
              </small>
              <h1>
                What if you took
                <br />
                <em>another path?</em>
              </h1>
              <p>
                See how one choice could change your time, money and
                relationships.
              </p>
              <div className="search">
                <Icon i={4} />
                <input
                  aria-label="Your decision"
                  maxLength={240}
                  value={q}
                  placeholder="Should I move abroad?"
                  onChange={(e) => ask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") start();
                  }}
                />
                <button className="primary" onClick={start}>
                  Explore <Icon i={5} />
                </button>
              </div>
              <span role="status">
                {msg || "Try a question about work, moving or life together."}
              </span>
            </article>
            {saved && (
              <button
                className="resume"
                onClick={() => {
                  set(saved);
                  go(4);
                }}
              >
                <Icon i={7} /> Resume · {saved.decision} <Icon i={5} />
              </button>
            )}
            <div className="heading">
              <h2>Explore a possibility</h2>
              <a href="/demo/index.html">
                All stories <Icon i={5} />
              </a>
            </div>
            <div className="cards">
              {(Object.keys(stories) as Twin["focus"][]).map((f, i) => (
                <button key={f} onClick={() => select(f, q.trim())}>
                  <img src={"/story" + i + ".webp"} alt="" />
                  <small>
                    {["Business", "Relocation", "Career", "Together"][i]}
                  </small>
                  <h3>{stories[f][0]}</h3>
                  <Icon i={6} />
                </button>
              ))}
            </div>
            <button
              style={{ width: "100%", alignItems: "start" }}
              className="pair"
              onClick={() => {
                ask("");
                go(7);
              }}
            >
              <small>TOGETHER　 /　 SHARED SCREEN</small>
              <h2>We see things differently. Can we talk?</h2>Explore both
              perspectives →
            </button>
          </>
        ) : null}
        {(page === 6 || page === 7) && (
          <Guide
            key={page}
            relationship={page === 7}
            question={page === 7 ? "" : q}
            enabled={server && !!user}
            compare={(f, text, t) => {
              const draft = sample(f);
              set({
                ...draft,
                decision: text.trim() || draft.decision,
                priority: t ? (f === "couple" ? "together" : "time") : "money",
              });
              go(2);
            }}
          />
        )}
        {page > 0 && page < 4 && (
          <>
            <small>ABOUT YOU　 /　 {page} OF 3</small>
            <progress max="3" value={page} />
            <h1>
              {page === 1
                ? "What matters most?"
                : page === 2
                  ? "Where are you today?"
                  : "What would change?"}
            </h1>
            <p>{p.decision}</p>
            <section>
              {page === 1 ? (
                <>
                  <p>
                    Using the <b>{p.focus}</b> example. Adjust the story before
                    comparing.
                  </p>
                  <label>
                    Your question
                    <input
                      maxLength={240}
                      value={p.decision}
                      onChange={(e) => set({ ...p, decision: e.target.value })}
                    />
                  </label>
                  <label>
                    Start with
                    <select
                      value={p.focus}
                      onChange={(e) =>
                        select(e.target.value as Twin["focus"], p.decision)
                      }
                    >
                      {Object.keys(stories).map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                    </select>
                  </label>
                  {(Object.keys(priorities) as Twin["priority"][])
                    .filter(
                      (k) =>
                        k === "money" || k === (isPair ? "together" : "time"),
                    )
                    .map((k) => (
                      <button
                        key={k}
                        className={p.priority === k ? "selected" : ""}
                        onClick={() => set({ ...p, priority: k })}
                      >
                        {priorities[k]}
                      </button>
                    ))}
                  <button
                    className="primary block"
                    disabled={!p.decision.trim()}
                    onClick={() => go(2)}
                  >
                    Continue →
                  </button>
                </>
              ) : (
                <>
                  <p>
                    {isPair
                      ? "Use combined household figures and hours together."
                      : "Use individual figures and free hours."}{" "}
                    Review the example values. Unpaid months start when the
                    change begins.
                  </p>
                  {page === 2 ? edit(0, 4) : edit(4, 9)}
                </>
              )}
            </section>
            <button onClick={() => go(page - 1)}>← Back</button>
          </>
        )}
        {page === 4 && (
          <>
            <small>
              YOUR DECISION　 /　 {priorities[p.priority].toUpperCase()}
            </small>
            <h1>{p.decision}</h1>
            <p>
              {p.priority === "money"
                ? a.low < 0
                  ? "Changing now needs " + money(-a.low) + " in extra funds."
                  : "Changing now stays funded under these assumptions."
                : Math.abs(a.hours) +
                  " " +
                  (a.hours < 0 ? "fewer" : "extra") +
                  " " +
                  time +
                  " over the next year if you switch now."}
            </p>
            {a.low < 0 && (
              <div className="warning">
                First shortfall · {date(a.first)}
                <br />
                First recovery · {date(a.recovery)}
                <br />
                Lowest balance · {money(a.low)}
              </div>
            )}
            <Chart
              series={[
                Array.from(
                  { length: 13 },
                  (_, i) => p.savings + i * (p.income - p.expenses),
                ),
                [p.savings - p.upfront, ...a.months],
                [p.savings, ...b.months],
              ]}
            />
            <h2>After 12 months</h2>
            {[
              ["Stay as you are", a.base, Math.min(a.base, p.savings), 0],
              ["Change now", a.end, a.low, a.hours],
              ["Wait three months", b.end, b.low, b.hours],
            ].map(([title, n, low, h]) => (
              <section key={title}>
                <div className="row">
                  <b>{title}</b>
                  <strong>{money(+n)}</strong>
                </div>
                <meter
                  min={Math.min(a.low, b.low, a.base, 0)}
                  max={Math.max(a.end, b.end, a.base, 1)}
                  value={+n}
                />
                <span>
                  Lowest cash {money(+low)} · {+h > 0 ? "+" : ""}
                  {h} {time} vs today’s routine
                </span>
              </section>
            ))}
            <details>
              <summary>Monthly balances & assumptions</summary>
              <p>
                Starting cash {money(p.savings)}. Upfront {money(p.upfront)}{" "}
                before new income. Negative cash means uncovered costs. No
                interest or borrowing assumed.
              </p>
              <div className="row">
                <b>Month</b>
                <b>Now</b>
                <b>Wait 3 mo</b>
              </div>
              {a.months.map((v, i) => (
                <div className="row" key={i}>
                  {i + 1}
                  <span>{money(v)}</span>
                  <span>{money(b.months[i])}</span>
                </div>
              ))}
            </details>
            <section>
              <small>TRY THIS FIRST</small>
              <h2>{stories[p.focus][11]}</h2>
              <p>{stories[p.focus][10]}</p>
              {server && user && (
                <>
                  <p>
                    Optional AI follow-up sends this question, priority and
                    figures to the configured AI service (Groq or OpenAI).
                  </p>
                  <button
                    disabled={wait}
                    onClick={() =>
                      run(async () =>
                        reply((await api("coach", "POST", p)).text),
                      )
                    }
                  >
                    Ask AI for another option
                  </button>
                  <p>{ai}</p>
                </>
              )}
            </section>
            <button onClick={() => go(1)}>Edit answers</button>
            <button className="primary" disabled={wait} onClick={() => save()}>
              {server && !user
                ? "Sign in to save"
                : saved
                  ? "Replace saved twin"
                  : "Save twin"}
            </button>
          </>
        )}
        {page === 5 && (
          <>
            <small>MY DIGITAL TWIN</small>
            <h1>What I remember</h1>
            <p>
              {server
                ? "Profiles save to the account database."
                : "One editable profile on this browser. Use fictional details on shared devices."}{" "}
              The original demo has separate Journey records.
            </p>
            {server && !user && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = Object.fromEntries(
                    new FormData(e.currentTarget),
                  );
                  const action = (
                    e.nativeEvent as SubmitEvent
                  ).submitter?.getAttribute("value");
                  run(async () => {
                    const a = await api("account/auth/" + action, "POST", data);
                    login(a.username);
                    remember(a.profile);
                    say("Signed in. Return to the draft to save it.");
                  });
                }}
              >
                <input
                  required
                  name="username"
                  placeholder="Username (3–32 letters, digits or _)"
                  autoComplete="username"
                />
                <input
                  name="password"
                  required
                  type="password"
                  minLength={12}
                  placeholder="Password (12+ characters)"
                />
                <button value="login" disabled={wait}>
                  Sign in
                </button>
                <button value="register" disabled={wait}>
                  Register
                </button>
              </form>
            )}
            {saved ? (
              <section>
                <h2>{saved.decision}</h2>
                <p>Confirmed by you · {priorities[saved.priority]}</p>
                {names.map((n, i) => (
                  <div key={n} className="row">
                    {fields[i]}
                    <b>{[3, 7, 8].includes(i) ? saved[n] : money(saved[n])}</b>
                  </div>
                ))}
                <button
                  onClick={() => {
                    set(saved);
                    go(1);
                  }}
                >
                  Edit twin
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete saved twin?")) save(true);
                  }}
                >
                  Forget
                </button>
              </section>
            ) : (
              <p>No saved profile here yet.</p>
            )}
            <button onClick={() => go(4)}>View current draft</button>
            {user && (
              <button
                onClick={() =>
                  run(async () => {
                    await api("account/logout", "POST");
                    login("");
                    remember(null);
                    set(sample("move"));
                    ask("");
                    go(0);
                  })
                }
              >
                Sign out
              </button>
            )}
          </>
        )}
        <p hidden={page === 0} role="status">
          {wait ? "Working…" : msg}
        </p>
        {!page && (
          <footer>
            Fictional examples · Keyword matching · Save only when you choose
          </footer>
        )}
      </main>
    </>
  );
}

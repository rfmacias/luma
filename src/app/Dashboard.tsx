"use client";
import { useEffect, useState, useRef } from "react";
import WebBackup, { validProfile } from "./WebBackup";
import Listening from "./Listening";
import Reading from "./Reading";
import Writing from "./Writing";
import Image from "next/image";
import {
  House,
  BookOpen,
  Compass,
  MessagesSquare,
  UserRound,
  Bookmark,
  Settings,
  ArrowRight,
  ChevronRight,
  Clock3,
  Layers3,
  Check,
  Sparkles,
  Volume2,
  X,
  GraduationCap,
  Play,
  Download,
  PenLine,
  RotateCcw,
  CalendarDays,
} from "lucide-react";
import type course from "../../luma/app/src/main/assets/course.json";
type Lesson = (typeof course.lessons)[number];
type Step = Lesson["steps"][number];
type Progress = {
  index: number;
  answer: string;
  checked: boolean;
  score: number;
};
export type Profile = {
  name: string;
  goal: number;
  days: string[];
  saved: Record<string, number>;
  sessions: Record<string, Progress>;
  finished: string[];
  current: number;
  reviews: number;
  attempts: number;
  right: number;
};
const initial: Profile = {
  name: "",
  goal: 5,
  days: [],
  saved: {},
  sessions: {},
  finished: [],
  current: 0,
  reviews: 0,
  attempts: 0,
  right: 0,
};
const blank: Progress = { index: 0, answer: "", checked: false, score: 0 };
const tabs = ["Home", "Learn", "Explore", "Talk", "Me"];
const icons = [House, BookOpen, Compass, MessagesSquare, UserRound];
const practice = ["Flashcards", "Listening", "Speaking"];
const key = "lumo.profile.v1";
const dateKey = (d: Date) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
function matches(step: Step, input: string) {
  const normalize = (text: string) =>
    text
      .trim()
      .toLowerCase()
      .replace(/[.!?]+$/, "");
  return step.answers.some((v) => normalize(v) === normalize(input));
}
function Art({ id }: { id: number }) {
  return (
    <Image
      alt=""
      src={`/item${id}.webp`}
      width={120}
      height={120}
      unoptimized
    />
  );
}
function Sun() {
  return (
    <svg width="37" height="37" viewBox="0 0 40 40" aria-hidden>
      <circle cx="20" cy="20" r="10" fill="#ffbf32" />
      {Array.from({ length: 10 }, (_, i) => (
        <path
          key={i}
          d="M20 2v4"
          stroke="#ffae18"
          strokeWidth="3"
          transform={`rotate(${i * 36} 20 20)`}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
export default function Dashboard({ lessons }: { lessons: Lesson[] }) {
  const [p, set] = useState(initial),
    [now, time] = useState<Date | null>(null),
    [error, fail] = useState("");
  const [tab, visit] = useState("Home"),
    [modal, show] = useState(""),
    [idx, pick] = useState(0),
    [reveal, flip] = useState(false),
    [notice, tell] = useState(""),
    [card, select] = useState("");
  const locked = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const load = () => {
      time(new Date());
      try {
        locked.current = false;
        const value = localStorage.getItem(key);
        if (value) {
          const data = JSON.parse(value);
          if (!validProfile(data)) throw Error();
          set(data);
        }
      } catch {
        locked.current = true;
        fail("Local data unavailable. Changes won’t be saved. Restore a browser backup in Me.");
      }
    };
    load();
    const t = setInterval(() => time(new Date()), 30000);
    window.addEventListener("storage", load);
    return () => {
      clearInterval(t);
      window.removeEventListener("storage", load);
    };
  }, []);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
    dialog.current?.scrollTo(0, 0);
  }, [modal]);
  function save(change: Partial<Profile>, study = false) {
    const next = { ...p, ...change };
    if (study)
      next.days = Array.from(new Set([...p.days, dateKey(new Date())]));
    set(next);
    if (locked.current) return;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      fail("Could not save. Check browser storage.");
    }
  }
  const all = lessons.flatMap((l) => l.steps),
    saved = all
      .filter((s) => s.id in p.saved)
      .sort((a, b) => p.saved[a.id] - p.saved[b.id]);
  const due = saved.filter((s) => p.saved[s.id] <= (now?.getTime() ?? 0));
  const today = now ? dateKey(now) : "";
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now?.getTime() ?? 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + i);
    return d;
  });
  const count = week.filter((d) => p.days.includes(dateKey(d))).length;
  const index = p.sessions[lessons[p.current].id]
    ? p.current
    : lessons.findIndex((l) => p.sessions[l.id] || !p.finished.includes(l.id));
  const rec = index < 0 ? 0 : index,
    next = lessons[rec],
    active = p.sessions[next.id];
  const l = lessons[idx],
    session = p.sessions[l.id] ?? blank,
    s = l.steps[session.index],
    correct = matches(s, session.answer);
  const currentCard = all.find((a) => a.id === card) ?? saved[0] ?? all[0];
  function open(name: string, i = 0) {
    window.speechSynthesis?.cancel();
    tell("");
    flip(false);
    pick(i);
    show(name);
    if (name === "Flashcards") select(saved[0]?.id ?? all[0].id);
    if (name === "lesson")
      save({
        current: i,
        sessions: {
          ...p.sessions,
          [lessons[i].id]: p.sessions[lessons[i].id] ?? blank,
        },
      });
  }
  function nav(name: string) {
    open("");
    visit(name);
    window.scrollTo(0, 0);
  }
  function change(update: Partial<Progress>, check = false) {
    save(
      {
        sessions: { ...p.sessions, [l.id]: { ...session, ...update } },
        ...(check
          ? { attempts: p.attempts + 1, right: p.right + Number(correct) }
          : {}),
      },
      check,
    );
  }
  function finish() {
    const sessions = { ...p.sessions };
    delete sessions[l.id];
    save(
      { sessions, finished: Array.from(new Set([...p.finished, l.id])) },
      true,
    );
    tell(`${session.score} of ${l.steps.length} correct on this round`);
    show("done");
  }
  function bookmark(a: Step) {
    const has = a.id in p.saved;
    return (
      <button
        className={"save " + (has ? "on" : "")}
        aria-pressed={has}
        onClick={() => {
          const copy = { ...p.saved };
          if (has) delete copy[a.id];
          else copy[a.id] = 0;
          save({ saved: copy });
        }}
      >
        <Bookmark size={18} fill={has ? "currentColor" : "none"} />
        {has ? "Saved" : "Save expression"}
      </button>
    );
  }
  function speak(text: string, rate = 0.9) {
    const synth = window.speechSynthesis;
    const missing = () => {
      tell("No local US voice available. Read the transcript instead.");
      flip(true);
    };
    const voice = synth
      ?.getVoices()
      .find((v) => v.localService && v.lang.replace("_", "-") === "en-US");
    if (!voice) return missing();
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.rate = rate;
    utterance.onerror = (e) => {
      if (e.error !== "canceled" && e.error !== "interrupted") missing();
    };
    synth.speak(utterance);
  }
  const hero = (
    <section className="hero">
      <div className="tag">
        <Sparkles size={16} fill="currentColor" /> Today’s lesson
      </div>
      <h2>{next.title}</h2>
      <p>{next.goal}</p>
      <div className="meta">
        <GraduationCap /> A1 <i /> <Clock3 /> 5 min <i />
        <Layers3 /> {next.steps.length} exercises
      </div>
      <button className="primary" onClick={() => open("lesson", rec)}>
        {active
          ? "Resume lesson"
          : index < 0
            ? "Practice again"
            : "Start lesson"}{" "}
        <ArrowRight size={20} />
      </button>
    </section>
  );
  const path = (
    <section>
      <div className="heading">
        <h2>{tab === "Learn" ? "City life · A1" : "Your learning path"}</h2>
        {tab === "Home" && (
          <button className="link" onClick={() => nav("Learn")}>
            View all <ChevronRight size={17} />
          </button>
        )}
      </div>
      <div className="list">
        {lessons.slice(0, tab === "Home" ? 2 : 3).map((a, i) => (
          <button className="row" key={a.id} onClick={() => open("lesson", i)}>
            <span className={"tile t" + i}>
              <Art id={3 + i} />
            </span>
            <span>
              <small>Lesson 0{i + 1}</small>
              <strong>{a.title}</strong>
              {tab === "Learn" && <p>{a.goal}</p>}
            </span>
            <span className="status">
              {p.sessions[a.id]
                ? "In progress"
                : p.finished.includes(a.id)
                  ? "Completed"
                  : i === rec
                    ? "Up next"
                    : "5 min"}
            </span>
            <ChevronRight />
          </button>
        ))}
      </div>
    </section>
  );
  const phrases = (items: Step[]) =>
    items.map((a) => (
      <article key={a.id}>
        <div>
          <h3>{a.phrase}</h3>
          <p>{a.cue}</p>
        </div>
        {bookmark(a)}
      </article>
    ));
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="brand" onClick={() => nav("Home")}>
            <svg viewBox="0 0 44 44" width="42" height="42" aria-hidden>
              <path
                fill="#5747ed"
                d="M2 9Q2 6 5 7Q17 9 21 16V39Q14 33 5 33Q2 33 2 30Z"
              />
              <path
                fill="#7664ff"
                d="M24 21Q30 16 39 16Q42 16 42 19V31Q42 34 39 34Q30 34 24 39Z"
              />
              <path
                fill="#5645ed"
                d="M30 0Q31 9 40 10Q31 11 30 20Q29 11 20 10Q29 9 30 0"
              />
            </svg>
            Lumo
          </button>
          <nav>
            {tabs.map((name, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={name}
                  aria-current={tab === name ? "page" : undefined}
                  onClick={() => nav(name)}
                >
                  <Icon size={20} strokeWidth={2.1} />
                  {name}
                </button>
              );
            })}
          </nav>
          <div className="tools">
            <button
              aria-label="Saved expressions"
              onClick={() => open("Saved")}
            >
              <Bookmark />
            </button>
            <button aria-label="Settings" onClick={() => open("Profile")}>
              <Settings />
            </button>
            <button
              className="avatar"
              aria-label="My profile"
              onClick={() => nav("Me")}
            >
              {p.name ? (
                p.name[0].toUpperCase()
              ) : (
                <UserRound size={23} strokeWidth={2.2} />
              )}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {error && <p role="alert">{error}</p>}
        {tab === "Home" && (
          <>
            <div className="welcome">
              <div>
                <h1>
                  Good{" "}
                  {now && now.getHours() >= 17
                    ? "evening"
                    : now && now.getHours() >= 12
                      ? "afternoon"
                      : "morning"}
                  {p.name ? ", " + p.name : ""}! <Sun />
                </h1>
                <p>
                  {now?.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <button
                className="week"
                aria-label="Weekly practice goal"
                onClick={() => open("Profile")}
              >
                {week.map((d, i) => (
                  <span
                    key={i}
                    className={
                      (today === dateKey(d) ? "today " : "") +
                      (p.days.includes(dateKey(d)) ? "studied" : "")
                    }
                  >
                    {"MTWTFSS"[i]}
                    <b>
                      {p.days.includes(dateKey(d)) ? (
                        <Check size={16} />
                      ) : now ? (
                        d.getDate()
                      ) : (
                        ""
                      )}
                    </b>
                  </span>
                ))}
              </button>
            </div>
            {hero}
            <section>
              <div className="heading">
                <h2>Quick practice</h2>
                <div className="skills">
                <button className="link writing" onClick={() => open("Reading")}>
                  <BookOpen size={17} /> Reading
                </button>
                <button
                  className="link writing"
                  onClick={() => open("Writing topics")}
                >
                  <PenLine size={17} /> Writing
                </button>
                </div>
              </div>
              <div className="grid">
                {practice.map((name, i) => (
                  <button
                    key={name}
                    className={"quick t" + i}
                    onClick={() => open(name, rec)}
                  >
                    <Art id={i} />
                    <span>
                      <strong>{name}</strong>
                      <small className={i === 0 && due.length ? "due-count" : undefined}>
                        {
                          [
                            saved.length
                              ? <>{due.length}<span> due for review</span></>
                              : "Review expressions",
                            "Train your ear",
                            "Speak out loud",
                          ][i]
                        }
                      </small>
                    </span>
                    <ChevronRight size={19} />
                  </button>
                ))}
              </div>
            </section>
            {path}
          </>
        )}
        {tab === "Learn" && (
          <>
            <h1>Learn</h1>
            {hero}
            {path}
          </>
        )}
        {tab === "Explore" && (
          <>
            <h1>Explore</h1>
            <p>Everyday American English · Phrase book</p>
            {lessons.map((a) => (
              <section key={a.id}>
                <h2>{a.title}</h2>
                <p className="story">{a.dialog}</p>
                {phrases(a.steps)}
              </section>
            ))}
          </>
        )}
        {tab === "Talk" && (
          <>
            <h1>Talk</h1>
            <p>
              Practice out loud in your own words, then compare with a model. No
              recording.
            </p>
            {lessons.map((a, i) => (
              <article key={a.id}>
                <div>
                  <h2>{a.title}</h2>
                  <p>{a.oral}</p>
                </div>
                <button className="primary" onClick={() => open("Speaking", i)}>
                  Practice <ArrowRight size={18} />
                </button>
              </article>
            ))}
          </>
        )}
        {tab === "Me" && (
          <>
            <div className="heading">
              <h1>{p.name || "My profile"}</h1>
              <button className="link" onClick={() => open("Profile")}>
                <Settings size={19} /> Edit profile
              </button>
            </div>
            <p>
              Your progress stays in this browser. Android uses its own local
              profile.
            </p>
            <article>
              <div>
                <h3>Weekly practice</h3>
                <p>
                  {count} of {p.goal} days · {p.finished.length}{" "}
                  {p.finished.length === 1 ? "lesson" : "lessons"} completed
                </p>
              </div>
              <CalendarDays />
            </article>
            <article>
              <div>
                <h3>Practice history</h3>
                <p>
                  {p.right} correct out of {p.attempts} answers · {p.reviews}{" "}
                  flashcard {p.reviews === 1 ? "review" : "reviews"}
                </p>
              </div>
              <RotateCcw />
            </article>
            <section>
              <h2>Saved expressions</h2>
              {saved.length ? (
                phrases(saved)
              ) : (
                <button className="link" onClick={() => nav("Explore")}>
                  Find phrases to save <ArrowRight size={18} />
                </button>
              )}
            </section>
            <section>
              <WebBackup profile={p} storageKey={key} restored={data => { locked.current = false; set(data); fail(""); }} />
            </section>
            <section>
              <h2>Android · Preview build</h2>
              <p>
                Android 8 or newer. Debug build for personal testing. Progress
                stays on each device. If signatures don’t match, don’t uninstall
                your existing app: you’ll lose your progress.
              </p>
              <a download href="/lumo-debug.apk">
                <Download size={18} /> Download APK
              </a>
              <a download href="/lumo-source.zip">
                <Download size={18} /> Android source
              </a>
            </section>
          </>
        )}
      </main>
      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          open("");
        }}
        onClick={(e) => {
          if (e.target === dialog.current) open("");
        }}
        aria-label={modal || "Practice"}
      >
        <div className="inside">
          <button aria-label="Close" className="close" onClick={() => open("")}>
            <X />
          </button>
          {modal === "Reading" && <Reading finish={() => open("")} />}
          {modal === "Profile" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                save({
                  name: String(f.get("name")).trim(),
                  goal: Number(f.get("goal")),
                });
                open("");
              }}
            >
              <h2>Personalize Lumo</h2>
              <p>
                Learn everyday American English at your own pace. Your profile
                stays on this device.
              </p>
              <label>
                First name (optional)
                <input
                  name="name"
                  defaultValue={p.name}
                  maxLength={20}
                  placeholder="Your name"
                />
              </label>
              <label>
                Weekly goal
                <select name="goal" defaultValue={p.goal}>
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "day" : "days"} a week
                    </option>
                  ))}
                </select>
              </label>
              <p>
                {count} of {p.goal} practice days this week
              </p>
              <button className="primary">Save profile</button>
            </form>
          )}
          {modal === "Saved" && (
            <>
              <h2>Saved expressions</h2>
              {saved.length ? (
                <>
                  {phrases(saved)}
                  <button
                    className="primary"
                    onClick={() => open("Flashcards")}
                  >
                    Review saved
                  </button>
                </>
              ) : (
                <>
                  <p>
                    Bookmark useful expressions in lessons or the phrase book to
                    practice them here.
                  </p>
                  <button className="primary" onClick={() => nav("Explore")}>
                    Explore phrases <ArrowRight />
                  </button>
                </>
              )}
            </>
          )}
          {modal === "lesson" && (
            <>
              <div className="eyebrow">
                {l.title} · {session.index + 1}/{l.steps.length}
              </div>
              <progress
                value={session.index + Number(session.checked)}
                max={l.steps.length}
              />
              <p>{l.scene}</p>
              <h2>{s.prompt}</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!session.checked && session.answer.trim())
                    change(
                      { checked: true, score: session.score + Number(correct) },
                      true,
                    );
                }}
              >
                {s.options.length ? (
                  s.options.map((a) => (
                    <button
                      key={a}
                      type="button"
                      className={
                        "choice " + (a === session.answer ? "chosen" : "")
                      }
                      disabled={session.checked}
                      onClick={() => change({ answer: a })}
                    >
                      {a}
                    </button>
                  ))
                ) : (
                  <input
                    disabled={session.checked}
                    placeholder="Type the missing word"
                    aria-label="Missing word"
                    maxLength={80}
                    value={session.answer}
                    onChange={(e) => change({ answer: e.target.value })}
                  />
                )}
                {!session.checked ? (
                  <button className="primary" disabled={!session.answer.trim()}>
                    Check answer
                  </button>
                ) : (
                  <>
                    <div className="feedback" role="status">
                      <h3>
                        {correct ? "That’s right!" : "Answer: " + s.answers[0]}
                      </h3>
                      <p>{s.why}</p>
                      <b>{s.phrase}</b>
                      {bookmark(s)}
                    </div>
                    <button
                      className="primary"
                      type="button"
                      onClick={() => {
                        if (session.index + 1 === l.steps.length) finish();
                        else
                          change({
                            ...blank,
                            index: session.index + 1,
                            score: session.score,
                          });
                        dialog.current?.scrollTo(0, 0);
                      }}
                    >
                      {session.index + 1 === l.steps.length
                        ? "Finish lesson"
                        : "Continue"}{" "}
                      <ArrowRight size={18} />
                    </button>
                  </>
                )}
              </form>
            </>
          )}
          {modal === "Writing topics" && (
            <>
              <h2>Writing practice</h2>
              <p>
                Choose a topic. Write two replies in new situations. Results are
                for this round only.
              </p>
              {lessons.map((lesson, i) => (
                <button
                  className="choice"
                  key={lesson.id}
                  onClick={() => open("Writing", i)}
                >
                  {lesson.title}
                </button>
              ))}
            </>
          )}
          {modal === "Writing" && (
            <Writing id={l.id} title={l.title} finish={() => open("")} />
          )}
          {modal === "done" && (
            <>
              <div className="eyebrow">{l.title}</div>
              <h2>Lesson complete!</h2>
              <p>{notice}</p>
              <p className="story">Try it out loud: {l.oral}</p>
              <button className="link" onClick={() => open("Writing", idx)}>
                <PenLine size={18} />
                Practice writing
              </button>
              <button className="primary" onClick={() => open("Flashcards")}>
                Review expressions
              </button>
              <button className="link" onClick={() => nav("Home")}>
                Back home
              </button>
            </>
          )}
          {modal === "Recall" && (
            <Writing
              id={currentCard.id}
              title="Recall"
              inContext
              finish={() => {
                flip(true);
                show("Flashcards");
              }}
            />
          )}
          {modal === "reviewed" && (
            <>
              <h2>Review recorded</h2>
              <p>{notice}</p>
              <button className="primary" onClick={() => open("Flashcards")}>
                Practice again
              </button>
              <button className="link" onClick={() => open("")}>
                End review
              </button>
            </>
          )}
          {modal === "Listening" && <Listening finish={() => open("")} dialogues={() => open("Dialogue", idx)} />}
          {["Flashcards", "Speaking", "Dialogue"].includes(modal) && (
            <>
              <div className="eyebrow">
                {modal} ·{" "}
                {modal === "Flashcards"
                  ? saved.length
                    ? "Saved expressions"
                    : "Starter deck"
                  : l.title}
              </div>
              {modal === "Flashcards" ? (
                <>
                  <h2>{currentCard.cue}</h2>
                  {notice && <p role="status">{notice}</p>}
                  {!reveal ? (
                    <>
                      {p.saved[currentCard.id] > (now?.getTime() ?? 0) && (
                        <p>Practicing early</p>
                      )}
                      <button className="primary" onClick={() => show("Recall")}>
                        <PenLine size={18} /> Try a new situation
                      </button>
                      <button className="link" onClick={() => flip(true)}>
                        Reveal expression
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="feedback">
                        <h2>{currentCard.phrase}</h2>
                        <p>{currentCard.why}</p>
                        {bookmark(currentCard)}
                      </div>
                      <p>Rate your recall to save and schedule this card.</p>
                      <div className="ratings">
                        {["Again", "Hard", "Good", "Easy"].map((name, i) => (
                          <button
                            key={name}
                            onClick={() => {
                              const delay = [0, 600000, 86400000, 259200000][i];
                              save(
                                {
                                  reviews: p.reviews + 1,
                                  saved: {
                                    ...p.saved,
                                    [currentCard.id]: Date.now() + delay,
                                  },
                                },
                                true,
                              );
                              tell(
                                `Saved · Next review: ${["now", "in 10 minutes", "in 1 day", "in 3 days"][i]}`,
                              );
                              const another = due.find(
                                (a) => a.id !== currentCard.id,
                              );
                              if (another) select(another.id);
                              else show("reviewed");
                              flip(false);
                            }}
                          >
                            {name}
                            <small>
                              {["Now", "10 min", "1 day", "3 days"][i]}
                            </small>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  <button className="link" onClick={() => open("")}>
                    End review
                  </button>
                </>
              ) : (
                <>
                  <h2>
                    {modal === "Dialogue"
                      ? "Listen for the key phrases"
                      : l.oral}
                  </h2>
                  {modal === "Dialogue" ? (
                    <>
                      <p>{l.scene}</p>
                      <button
                        className="primary"
                        onClick={() => speak(l.dialog)}
                      >
                        <Play size={16} /> Play dialogue
                      </button>
                      <button
                        className="link"
                        onClick={() => speak(l.dialog, 0.68)}
                      >
                        <Volume2 size={19} /> Slow playback
                      </button>
                    </>
                  ) : (
                    <p>
                      Speak out loud first. There’s more than one way to say it.
                    </p>
                  )}
                  {notice && <p>{notice}</p>}
                  <button className="choice" onClick={() => flip(!reveal)}>
                    {reveal ? "Hide" : "Show"}{" "}
                    {modal === "Dialogue" ? "transcript" : "model answer"}
                  </button>
                  {reveal && (
                    <p className="story">
                      {modal === "Dialogue" ? l.dialog : l.model}
                    </p>
                  )}
                  <button
                    className="link"
                    onClick={() => open(modal, (idx + 1) % lessons.length)}
                  >
                    Next scenario <ArrowRight size={18} />
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </dialog>
    </>
  );
}

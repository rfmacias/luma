import { useState } from "react";
import { ArrowRight, Lightbulb } from "lucide-react";
import catalog from "../../luma/app/src/main/assets/writing.json";

import recall from "../../luma/app/src/main/assets/recall.json";

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/,/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.!?]+$/, "")
    .trim()
    .replace(/^excuse me /, "");
}

export default function Writing({
  id,
  title,
  inContext = false,
  finish,
}: {
  id: string;
  title: string;
  inContext?: boolean;
  finish: () => void;
}) {
  const tasks = inContext
    ? [recall[id as keyof typeof recall]]
    : catalog[id as keyof typeof catalog];
  const [results, setResults] = useState<boolean[]>([]);
  const [answer, type] = useState("");
  const [hint, showHint] = useState(false);
  const [retry, retrying] = useState(false);
  const [checked, check] = useState(false);
  const task = tasks[results.length];
  const assisted = hint || retry;
  if (!task) {
    const independent = results.filter(Boolean).length;
    return (
      <>
        <div className="eyebrow">Writing · {title}</div>
        <h2>Practice complete!</h2>
        <p>
          {independent} of {tasks.length} matched on your first try without a
          hint.
        </p>
        <p>{tasks.length - independent} with help or after a retry.</p>
        <p className="story">
          Try saying both replies out loud without looking.
        </p>
        <button className="primary" onClick={finish}>
          Done
        </button>
      </>
    );
  }
  const matched = task.answers.some((a) => normalize(a) === normalize(answer));
  return (
    <>
      <div className="eyebrow">
        {inContext ? "Recall in context" : `Writing · ${title} · ${results.length + 1} / ${tasks.length}`}
      </div>
      <h2>What would you say?</h2>
      <p className="story">{task.scene}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (answer.trim()) check(true);
        }}
      >
        <label>
          Your reply
          <input
            autoComplete="off"
            maxLength={160}
            disabled={checked}
            value={answer}
            onChange={(e) => type(e.target.value)}
            placeholder="Write in English"
          />
        </label>
        {!checked ? (
          <>
            {hint ? (
              <p role="status">{task.hint}</p>
            ) : (
              <button
                type="button"
                className="link"
                onClick={() => showHint(true)}
              >
                <Lightbulb size={18} />
                Show a hint
              </button>
            )}
            <button className="primary" disabled={!answer.trim()}>
              Check reply
            </button>
          </>
        ) : (
          <>
            <div role="status" className="feedback">
              <h3>
                {matched
                  ? assisted
                    ? "Matched with practice"
                    : "Matched without help!"
                  : "Compare your reply"}
              </h3>
              {!matched && <p>Other replies may work. Try this pattern:</p>}
              <b>{task.answers[0]}</b>
              <p>{task.why}</p>
            </div>
            <button
              type="button"
              className="primary"
              onClick={() => {
                if (matched && inContext) return finish();
                if (matched) setResults([...results, !assisted]);
                retrying(!matched);
                showHint(false);
                type("");
                check(false);
              }}
            >
              {!matched
                ? "Try again"
                : inContext
                  ? "Rate my recall"
                  : results.length + 1 === tasks.length
                  ? "See results"
                  : "Next situation"}
              <ArrowRight size={18} />
            </button>
            {inContext && !matched && (
              <button type="button" className="link" onClick={finish}>
                Rate my recall
              </button>
            )}
          </>
        )}
      </form>
    </>
  );
}

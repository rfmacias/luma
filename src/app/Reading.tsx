import { useState } from "react";
import notices from "../../luma/app/src/main/assets/reading.json";

const tasks = notices.flatMap(notice => notice.tasks.map(task => ({notice, task})));

export default function Reading({ finish }: { finish: () => void }) {
  const [index, advance] = useState(0);
  const [first, count] = useState(0);
  const [answer, choose] = useState(-1);
  const [line, cite] = useState(-1);
  const [hint, help] = useState(false);
  const [retry, tried] = useState(false);
  const [checked, check] = useState(false);
  if (index === tasks.length) return <>
    <h2>Reading complete!</h2>
    <p>You matched the answer and the line on your first try without a hint in {first} of {tasks.length} tasks.</p>
    <p>Try explaining the last bus schedule to a friend without looking.</p>
    <button className="primary" onClick={finish}>Done</button>
  </>;
  const {notice, task} = tasks[index];
  const correct = answer === task.answer && line === task.line;
  function choices(items: string[], selected: number, select: (i:number) => void) {
    return items.map((text,i) => <button key={text} className={'choice' + (selected === i ? ' chosen' : '')}
      disabled={checked} aria-pressed={selected === i} onClick={() => select(i)}>{text}</button>);
  }
  return <>
    <div className="eyebrow">Reading · {index + 1} / {tasks.length}</div>
    <h2>{notice.title}</h2>
    <h3>{task.ask}</h3>
    <div className="notice"><strong>Select the line that helps you.</strong>{choices(notice.lines, line, cite)}</div>
    <strong>Choose your answer.</strong>
    {choices(task.options, answer, choose)}
    {checked ? <>
      <p role="status"><strong>{correct ? 'Both match!' : answer === task.answer ? 'Right answer. Check the line again.' : line === task.line ? 'Right line. Check your answer again.' : 'Read the sign again.'}</strong> {correct ? task.why : task.hint}</p>
      <button className="primary" onClick={e => {
        if (correct) {
          if (!hint && !retry) count(first + 1);
          advance(index + 1);
          help(false);
        }
        tried(!correct); choose(-1); cite(-1); check(false);
        e.currentTarget.closest('dialog')?.scrollTo(0,0);
      }}>{!correct ? 'Try again' : index + 1 === tasks.length ? 'See results' : 'Next question'}</button>
    </> : <>
      {hint ? <p role="status">{task.hint}</p> : <button className="link" onClick={() => help(true)}>Show a hint</button>}
      <button className="primary" disabled={line < 0 || answer < 0} onClick={() => check(true)}>Check both</button>
    </>}
  </>;
}

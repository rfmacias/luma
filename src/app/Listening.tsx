import { useEffect, useRef, useState } from "react";
import { Headphones, Play, Square } from "lucide-react";
import tasks from "../../luma/app/src/main/assets/listening.json";

type Props = { finish: () => void; dialogues: () => void };
export default function Listening({ finish, dialogues }: Props) {
  const [index, advance] = useState(0);
  const [first, count] = useState(0);
  if (index === tasks.length) return <>
    <h2>Listening complete!</h2>
    <p>{first} of {tasks.length} correct on your first try at normal speed without the transcript.</p>
    <p>Tell a friend when the bus usually leaves and what changed today.</p>
    <button className="primary" onClick={finish}>Done</button>
  </>;
  return <Clip key={index} index={index} dialogues={dialogues} next={independent => {
    if (independent) count(first + 1);
    advance(index + 1);
  }} />;
}

function Clip({ index, next, dialogues }: { index: number; next: (independent: boolean) => void; dialogues: () => void }) {
  const task = tasks[index];
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, fail] = useState(false);
  const [ready, enable] = useState(false);
  const [shown, reveal] = useState(false);
  const [assisted, help] = useState(false);
  const [answer, choose] = useState(-1);
  const [checked, check] = useState(false);
  const correct = answer === task.answer;
  useEffect(() => {
    const player = audio.current!;
    const pause = () => { if (document.hidden) player.pause(); };
    document.addEventListener('visibilitychange', pause);
    return () => {
      player.pause();
      document.removeEventListener('visibilitychange', pause);
    };
  }, []);
  async function play(rate: number) {
    const player = audio.current!;
    if (!checked && rate < 1) help(true);
    try {
      if (failed) player.load();
      fail(false);
      player.currentTime = 0;
      player.playbackRate = rate;
      await player.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) fail(true);
    }
  }
  return <>
    <div className="eyebrow">Listening · {index + 1} / {tasks.length}</div>
    <progress aria-label="Clips completed" value={index} max={tasks.length} />
    <h2>{task.ask}</h2>
    <p>Play the full clip or read the transcript. Slow audio and text count as help.</p>
    <audio ref={audio} src={`/audio/${task.id}.mp3`} preload="auto"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onEnded={() => enable(true)} onError={() => { fail(true); setPlaying(false); }} />
    <div className="clip-controls">
      {playing ? <button onClick={() => audio.current?.pause()}><Square size={16} /> Stop audio</button> : <>
        <button onClick={() => play(1)}><Play size={16} /> Play clip</button>
        <button onClick={() => play(0.8)}>Slow audio · 0.8×</button>
      </>}
    </div>
    {failed && <p role="alert">Audio unavailable. Try again or read the transcript.</p>}
    <button className="link" aria-expanded={shown} onClick={() => {
      reveal(!shown); enable(true); if (!checked) help(true);
    }}>{shown ? 'Hide' : 'Show'} transcript</button>
    {shown && <p className="story">{task.text}</p>}
    {task.options.map((text, i) => <button key={text} className={'choice' + (answer === i ? ' chosen' : '')}
      aria-pressed={answer === i} disabled={checked} onClick={() => choose(i)}>{text}</button>)}
    {checked ? <>
      <p role="status"><strong>{correct ? 'That’s right!' : 'Listen again.'}</strong> {correct ? task.why : task.hint}</p>
      <button className="primary" onClick={event => {
        event.currentTarget.closest('dialog')?.scrollTo(0,0);
        if (correct) next(!assisted);
        else { check(false); choose(-1); }
      }}>{!correct ? 'Try again' : index === tasks.length - 1 ? 'See results' : 'Next clip'}</button>
    </> : <button className="primary" disabled={!ready || answer < 0} onClick={() => {
      check(true); if (!correct) help(true);
    }}>Check answer</button>}
    {index === 0 && <button className="link" onClick={dialogues}><Headphones size={17} /> Listen to lesson dialogues</button>}
  </>;
}

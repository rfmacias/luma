import { useRef, useState } from 'react';
import course from '../../luma/app/src/main/assets/course.json';
import type { Profile } from './Dashboard';

const format = 'lumo.web.v1';
const limit = 512 * 1024;
const lessons = course.lessons;
const cards = lessons.flatMap(l => l.steps.map(s => s.id));
const integer = (n: number, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= 0 && n <= max;
const record = (o: unknown) => o !== null && typeof o === 'object' && !Array.isArray(o);
const unique = (a: string[]) => Array.isArray(a) && new Set(a).size === a.length;
function day(value: string) {
  if (typeof value !== 'string' || !/^\d{4}-\d{1,2}-\d{1,2}$/.test(value)) return false;
  const [y,m,d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y,m-1,d));
  return [date.getUTCFullYear(),date.getUTCMonth()+1,date.getUTCDate()].join('-') === value;
}
export function validProfile(p: Profile) {
  return record(p) && Object.keys(p).length === 10 && typeof p.name === 'string' && p.name.length <= 20 &&
    integer(p.current, lessons.length-1) && integer(p.goal,7) && p.goal > 0 &&
    integer(p.reviews) && integer(p.attempts) && integer(p.right,p.attempts) &&
    unique(p.days) && p.days.every(day) && unique(p.finished) && p.finished.every(id => lessons.some(l => l.id === id)) &&
    record(p.saved) && Object.entries(p.saved).every(([id,time]) => cards.includes(id) && integer(time,8640000000000000)) &&
    record(p.sessions) && Object.entries(p.sessions).every(([id,s]) => {
      const lesson = lessons.find(l => l.id === id);
      return !!lesson && record(s) && Object.keys(s).length === 4 && integer(s.index, lesson.steps.length-1) &&
        typeof s.checked === 'boolean' && typeof s.answer === 'string' && s.answer.length <= 80 &&
        (!s.checked || !!s.answer.trim()) && integer(s.score,s.index + Number(s.checked));
    });
}

export default function WebBackup({profile, storageKey, restored}: {profile: Profile, storageKey: string, restored: (p:Profile)=>void}) {
  const input = useRef<HTMLInputElement>(null);
  const [message, tell] = useState('');
  const [pending, preview] = useState<{data:Profile, previous:string|null} | null>(null);
  const [busy, wait] = useState(false);
  function download() {
    const file = new Blob([JSON.stringify({format, profile})], {type:'application/json'});
    if (file.size > limit || !validProfile(profile)) return tell('Cannot export this profile.');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = 'lumo-web.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  async function inspect(file: File) {
    wait(true); preview(null); tell('');
    try {
      if (file.size > limit) throw Error();
      const payload = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()));
      if (payload.format !== format || !validProfile(payload.profile)) throw Error();
      preview({data:payload.profile, previous:localStorage.getItem(storageKey)});
    } catch { tell('Not a valid Lumo web backup. Nothing changed.'); }
    finally { wait(false); }
  }
  function replace() {
    if (!pending) return;
    try {
      if (localStorage.getItem(storageKey) !== pending.previous) return tell('Profile changed. Select the file again.');
      localStorage.setItem(storageKey, JSON.stringify(pending.data));
      restored(pending.data);
      tell('Profile restored.');
    } catch { tell('Restore failed. Check browser storage. Nothing changed.'); }
    finally { preview(null); }
  }
  return <section>
    <h2>Browser backup</h2>
    <p>Includes your saved profile, drafts and review dates. Keep this unencrypted file private. Only web backups work here.</p>
    <div className="backup-actions">
      <button className="link" onClick={download}>Export backup</button>
      <input hidden style={{display:'none'}} type="file" accept=".json,application/json" ref={input} aria-label="Backup file" onChange={e=>{
        const file = e.target.files?.[0]; e.target.value=''; if (file) void inspect(file);
      }}/>
      <button className="link" disabled={busy} onClick={()=>input.current?.click()}>Import backup</button>
    </div>
    {pending && <div className="notice">
      <h3>Replace your profile?</h3>
      <p>{pending.data.name || 'Learner'} · {pending.data.finished.length} lessons completed · {Object.keys(pending.data.saved).length} saved expressions. This replaces all current progress. Export first to keep a copy.</p>
      <div className="backup-actions"><button className="primary" onClick={replace}>Replace profile</button><button className="link" onClick={()=>preview(null)}>Cancel</button></div>
    </div>}
    <p role="status">{message}</p>
  </section>;
}

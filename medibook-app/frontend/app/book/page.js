'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, getUser, SLOTS, todayStr } from '../../lib/api';
import { t12 } from '../../components';

export default function Book() {
  const r = useRouter();
  const [deps, setDeps] = useState([]);
  const [docs, setDocs] = useState([]);
  const [dep, setDep] = useState('0');
  const [f, setF] = useState({ doctorId: '', date: todayStr(), time: '09:00', reason: '' });
  const [taken, setTaken] = useState([]);
  const [err, setErr] = useState('');
  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'patient') { r.replace('/login'); return; }
    api('/departments').then(setDeps);
    api('/doctors').then((d) => { setDocs(d); const q = new URLSearchParams(location.search).get('doctor'); if (q) setF((x) => ({ ...x, doctorId: q })); });
  }, []);
  useEffect(() => {
    if (!f.doctorId || !f.date) { setTaken([]); return; }
    api(`/appointments/slots?doctor=${f.doctorId}&date=${f.date}`).then((d) => {
      setTaken(d.taken);
      if (d.taken.includes(f.time)) { const n = SLOTS.find((s) => !d.taken.includes(s)); if (n) setF((x) => ({ ...x, time: n })); }
    });
  }, [f.doctorId, f.date]);
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!f.doctorId) return setErr('Select a doctor.');
    try {
      await api('/appointments', { method: 'POST', body: { doctorId: Number(f.doctorId), date: f.date, time: f.time, reason: f.reason } });
      r.push('/dashboard?booked=1');
    } catch (x) { setErr(x.message); }
  };
  const list = docs.filter((d) => dep === '0' || String(d.department.id) === dep);
  return (
    <div className="auth"><div className="box bk">
      <div className="hd"><h1>Book an appointment</h1><p>Choose a doctor and an open time slot.</p></div>
      <form onSubmit={submit}>
        {err && <div className="msg err">{err}</div>}
        <div className="row2">
          <div><label>Department</label><select value={dep} onChange={(e) => { setDep(e.target.value); setF({ ...f, doctorId: '' }); }}><option value="0">All departments</option>{deps.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
          <div><label>Doctor</label><select value={f.doctorId} onChange={(e) => setF({ ...f, doctorId: e.target.value })}><option value="">Select doctor</option>{list.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
        </div>
        <div className="row2">
          <div><label>Preferred date</label><input type="date" min={todayStr()} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
          <div><label>Preferred time</label><select value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })}>{SLOTS.map((s) => <option key={s} value={s} disabled={taken.includes(s)}>{t12(s)}{taken.includes(s) ? ' (booked)' : ''}</option>)}</select></div>
        </div>
        <label>Reason for visit</label><textarea rows="3" value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /><br />
        <div style={{ textAlign: 'right' }}><Link className="btn o" href="/dashboard">Cancel</Link> <button>Confirm booking</button></div>
      </form>
    </div></div>
  );
}

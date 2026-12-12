'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, getUser, todayStr } from '../../lib/api';
import { Av, Pill, t12 } from '../../components';

export default function Dashboard() {
  const r = useRouter();
  const [u, setU] = useState(null);
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');
  const load = useCallback(() => api('/appointments/mine').then(setRows).catch((e) => setMsg(e.message)), []);
  useEffect(() => {
    const me = getUser();
    if (!me || me.role !== 'patient') { r.replace('/login'); return; }
    setU(me); if (new URLSearchParams(location.search).get('booked')) setMsg('Appointment requested. Status: Pending.'); load();
  }, [load, r]);
  const cancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return;
    try { await api(`/appointments/${id}/cancel`, { method: 'PATCH' }); setMsg('Appointment cancelled.'); load(); } catch (e) { setMsg(e.message); }
  };
  const n = (s) => rows.filter((x) => x.status === s).length;
  const up = rows.filter((x) => x.date >= todayStr() && ['pending', 'approved'].includes(x.status));
  const ev = rows.filter((x) => x.status !== 'pending').slice(-3).reverse();
  if (!u) return null;
  return (
    <>
      {msg && <div className="msg">{msg}</div>}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div><h1 className="t">Welcome back, {u.name}</h1><div className="sub">Your appointments at a glance.</div></div><span className="sp" /><Link className="btn" href="/book">Book appointment</Link>
      </div>
      <div className="stats" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        <div className="stat"><small>Total appointments</small><b>{rows.length}</b></div><div className="stat"><small>Pending</small><b>{n('pending')}</b></div><div className="stat"><small>Completed</small><b>{n('completed')}</b></div>
      </div>
      <div className="cols">
        <div className="card"><h3 style={{ marginTop: 0 }}>Upcoming appointments</h3>
          {up.map((x) => {
            const d = new Date(x.date + 'T00:00:00');
            return (
              <div className="row" key={x.id}>
                <div className="date">{d.toLocaleString('en', { month: 'short' })}<br />{d.getDate()}</div><Av name={x.doctor.name} />
                <div><b>{x.doctor.name}</b><br /><span className="sub">{x.doctor.department.name}, {t12(x.time)}</span></div><span className="sp" /><Pill s={x.status} />
                <button className="s r" onClick={() => cancel(x.id)}>Cancel</button>
              </div>
            );
          })}
          {up.length === 0 && <p className="sub">No upcoming appointments.</p>}
        </div>
        <div>
          <div className="card" style={{ marginBottom: 16 }}><h3 style={{ marginTop: 0 }}>Recent updates</h3>
            {ev.map((x) => <div className="note" key={x.id}><b>Appointment {x.status}</b>{x.doctor.name} on {x.date}.</div>)}
            {ev.length === 0 && <p className="sub">No updates yet.</p>}
          </div>
          <div className="card"><h3 style={{ marginTop: 0 }}>Quick actions</h3><Link className="btn o w" style={{ marginBottom: 8 }} href="/book">Book a new appointment</Link><Link className="btn o w" href="/doctors">Find a specialist</Link></div>
        </div>
      </div>
    </>
  );
}

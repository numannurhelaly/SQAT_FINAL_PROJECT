'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, SLOTS, todayStr } from '../lib/api';
import { Av, t12 } from '../components';

export default function Home() {
  const [ds, setDs] = useState([]);
  const [taken, setTaken] = useState({});
  useEffect(() => {
    (async () => {
      try {
        const d = (await api('/doctors')).slice(0, 3);
        setDs(d);
        const o = {};
        for (const x of d) o[x.id] = (await api(`/appointments/slots?doctor=${x.id}&date=${todayStr()}`)).taken;
        setTaken(o);
      } catch (e) {}
    })();
  }, []);
  return (
    <div className="hero">
      <div>
        <h1>Find your doctor.<br />Book your slot.</h1>
        <p>Search doctors by name or department, pick an open time and follow your appointment from request to visit.</p>
        <Link className="btn" href="/doctors">Find a doctor</Link> <Link className="btn o" href="/book">Book appointment</Link>
        <div className="feat"><span>Search and filter</span><span>Open slots only</span><span>Live status</span></div>
      </div>
      <div>
        <svg className="art" viewBox="0 0 300 200" role="img" aria-label="Doctor with an appointment calendar"><use href="#scene" /></svg>
        {ds.map((d) => {
          let first = false;
          return (
            <div className="slot" key={d.id}>
              <Av name={d.name} /><div><b>{d.name}</b><small>{d.department.name}</small></div>
              <div className="chips">
                {SLOTS.slice(2, 5).map((s) => {
                  const t = (taken[d.id] || []).includes(s);
                  const c = t ? 'd' : !first ? 'x' : '';
                  if (c === 'x') first = true;
                  return <i key={s} className={c}>{t12(s).replace(/ (AM|PM)/, '')}</i>;
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

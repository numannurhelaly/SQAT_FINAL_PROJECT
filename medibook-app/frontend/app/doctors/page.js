'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../lib/api';
import { Av } from '../../components';

export default function Doctors() {
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('0');
  const [rows, setRows] = useState(null);
  const [deps, setDeps] = useState([]);
  const search = async (e) => { if (e) e.preventDefault(); setRows(await api(`/doctors?q=${encodeURIComponent(q)}&dept=${dept}`)); };
  useEffect(() => { api('/departments').then(setDeps); search(); }, []);
  return (
    <>
      <h1 className="t">Our doctors</h1><div className="sub">Search by name or filter by department.</div>
      <form className="bar" onSubmit={search}>
        <input placeholder="Search doctor by name" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={dept} onChange={(e) => setDept(e.target.value)}><option value="0">All departments</option>{deps.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
        <button>Search</button>
      </form>
      {rows && rows.length === 0 && <div className="msg err">No results found.</div>}
      <div className="grid">
        {(rows || []).map((d) => (
          <div className="card big" key={d.id}><Av name={d.name} /><br /><b>{d.name}</b><br /><span className="tag">{d.department.name}</span><div className="sub">{d.schedule}</div><br />
            <Link className="btn w" href={`/book?doctor=${d.id}`}>Book now</Link></div>
        ))}
      </div>
    </>
  );
}

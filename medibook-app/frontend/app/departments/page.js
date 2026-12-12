'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';

export default function Departments() {
  const [rows, setRows] = useState([]);
  useEffect(() => { api('/departments').then(setRows); }, []);
  return (
    <>
      <h1 className="t">Departments</h1><div className="sub">Choose a department to find the right doctor.</div>
      <div className="grid">{rows.map((d) => <div className="card" key={d.id}><b>{d.name}</b><div className="sub">{d.doctors} doctor(s)</div></div>)}</div>
    </>
  );
}

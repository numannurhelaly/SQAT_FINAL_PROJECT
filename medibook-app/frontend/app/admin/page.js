'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, getUser, logout } from '../../lib/api';
import { Av, Logo, Pill, fmtDate, t12 } from '../../components';

const TABS = ['dashboard', 'patients', 'doctors', 'departments', 'appointments', 'notifications'];

export default function Admin() {
  const r = useRouter();
  const [tab, setTab] = useState('dashboard');
  const [d, setD] = useState({ stats: {}, ap: [], pt: [], dc: [], dp: [] });
  const [msg, setMsg] = useState('');
  const [f, setF] = useState({ name: '', departmentId: '', schedule: '', dep: '' });
  const load = useCallback(async () => {
    try {
      const [stats, ap, pt, dc, dp] = await Promise.all([api('/admin/stats'), api('/admin/appointments'), api('/admin/patients'), api('/doctors'), api('/departments')]);
      setD({ stats, ap, pt, dc, dp });
    } catch (e) { setMsg(e.message); }
  }, []);
  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'admin') { r.replace('/login'); return; }
    load();
  }, [load, r]);
  const act = async (fn, ok = 'Saved.') => { try { await fn(); setMsg(ok); await load(); } catch (e) { setMsg(e.message); } };
  const setStatus = (id, status) => act(() => api(`/admin/appointments/${id}/status`, { method: 'PATCH', body: { status } }));

  const Apts = ({ rows }) => (
    <table><thead><tr><th>Patient</th><th>Doctor</th><th>Date and time</th><th>Status</th><th>Action</th></tr></thead><tbody>
      {rows.map((x) => (
        <tr key={x.id}><td>{x.patient.name}</td><td>{x.doctor.name}</td><td>{fmtDate(x.date)}, {t12(x.time)}</td><td><Pill s={x.status} /></td>
          <td>
            {x.status === 'pending' && <><button className="s" onClick={() => setStatus(x.id, 'approved')}>Approve</button> <button className="s r" onClick={() => setStatus(x.id, 'rejected')}>Reject</button></>}
            {x.status === 'approved' && <button className="s" onClick={() => setStatus(x.id, 'completed')}>Complete</button>}
          </td></tr>
      ))}
    </tbody></table>
  );
  const Note = ({ x }) => <div className="note" key={x.id}><b>{x.status === 'cancelled' ? 'Appointment cancelled' : 'Appointment ' + x.status}</b>{x.patient.name} with {x.doctor.name} on {x.date}.</div>;

  return (
    <div className="adm" style={{ margin: '-28px -5vw' }}>
      <div className="side">
        <div className="logo"><Logo />MediBook Admin</div>
        {TABS.map((t) => <a key={t} href="#" className={tab === t ? 'cur' : ''} onClick={(e) => { e.preventDefault(); setTab(t); setMsg(''); }}>{t[0].toUpperCase() + t.slice(1)}</a>)}
        <span className="sp" /><a href="#" onClick={(e) => { e.preventDefault(); logout(); r.push('/login'); }}>Logout</a>
      </div>
      <div className="body">
        {msg && <div className="msg">{msg}</div>}
        {tab === 'dashboard' && (<>
          <h1 className="t">Admin dashboard</h1><div className="sub">Platform overview and statistics.</div>
          <div className="stats">
            <div className="stat"><small>Total patients</small><b>{d.stats.patients}</b></div><div className="stat"><small>Total doctors</small><b>{d.stats.doctors}</b></div>
            <div className="stat"><small>Departments</small><b>{d.stats.departments}</b></div><div className="stat"><small>Appointments</small><b>{d.stats.appointments}</b></div>
          </div>
          <div className="cols"><div className="card"><h3 style={{ marginTop: 0 }}>Recent appointments</h3><Apts rows={d.ap.slice(0, 6)} /></div>
            <div className="card"><h3 style={{ marginTop: 0 }}>Notifications</h3>{d.ap.slice(0, 4).map((x) => <Note key={x.id} x={x} />)}</div></div>
        </>)}
        {tab === 'appointments' && (<><h1 className="t">Appointments</h1><br /><div className="card"><Apts rows={d.ap} /></div></>)}
        {tab === 'notifications' && (<><h1 className="t">Notifications</h1><br /><div className="card">{d.ap.map((x) => <Note key={x.id} x={x} />)}</div></>)}
        {tab === 'patients' && (<><h1 className="t">Patients</h1><br /><div className="card"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Status</th><th></th></tr></thead><tbody>
          {d.pt.map((x) => <tr key={x.id}><td>{x.name}</td><td>{x.email}</td><td>{x.phone}</td><td>{x.address}</td><td>{x.active ? 'Active' : 'Deactivated'}</td>
            <td><button className="s" onClick={() => act(() => api(`/admin/patients/${x.id}/toggle`, { method: 'PATCH' }))}>{x.active ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table></div></>)}
        {tab === 'doctors' && (<><h1 className="t">Doctors</h1><br /><div className="card"><table><thead><tr><th>Name</th><th>Department</th><th>Schedule</th></tr></thead><tbody>
          {d.dc.map((x) => <tr key={x.id}><td><Av name={x.name} /> {x.name}</td><td>{x.department.name}</td><td>{x.schedule}</td></tr>)}</tbody></table></div>
          <form className="card bar" onSubmit={(e) => { e.preventDefault(); act(() => api('/admin/doctors', { method: 'POST', body: { name: f.name, departmentId: Number(f.departmentId), schedule: f.schedule } }), 'Doctor added.'); }}>
            <input placeholder="Doctor name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <select value={f.departmentId} onChange={(e) => setF({ ...f, departmentId: e.target.value })}><option value="">Department</option>{d.dp.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
            <input placeholder="Schedule" value={f.schedule} onChange={(e) => setF({ ...f, schedule: e.target.value })} /><button>Add doctor</button></form></>)}
        {tab === 'departments' && (<><h1 className="t">Departments</h1><br /><div className="card"><table><tbody>
          {d.dp.map((x) => <tr key={x.id}><td>{x.name}</td><td style={{ textAlign: 'right' }}><button className="s r" onClick={() => act(() => api(`/admin/departments/${x.id}`, { method: 'DELETE' }), 'Department removed.')}>Remove</button></td></tr>)}</tbody></table></div>
          <form className="card bar" onSubmit={(e) => { e.preventDefault(); act(() => api('/admin/departments', { method: 'POST', body: { name: f.dep } }), 'Department added.'); }}>
            <input placeholder="New department" value={f.dep} onChange={(e) => setF({ ...f, dep: e.target.value })} /><button>Add department</button></form></>)}
      </div>
    </div>
  );
}

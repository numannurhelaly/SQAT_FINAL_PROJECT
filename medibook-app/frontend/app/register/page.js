'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';

export default function Register() {
  const r = useRouter();
  const [f, setF] = useState({ name: '', phone: '', email: '', address: '', password: '', confirm: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = async (e) => {
    e.preventDefault(); setErr('');
    if (f.password !== f.confirm) return setErr('Passwords do not match.');
    try {
      const { confirm, ...body } = f;
      await api('/auth/register', { method: 'POST', body });
      r.push('/login?registered=1');
    } catch (x) { setErr(x.message); }
  };
  return (
    <div className="auth"><form className="box wd" onSubmit={go}>
      <svg className="ar" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice"><use href="#scene" /></svg>
      <h1>Create your account</h1><p className="s">It takes about a minute.</p>
      {err && <div className="msg err">{err}</div>}
      <div className="row2"><div><label>Full name</label><input value={f.name} onChange={set('name')} /></div><div><label>Phone number</label><input placeholder="01XXXXXXXXX" value={f.phone} onChange={set('phone')} /></div></div>
      <label>Email address</label><input value={f.email} onChange={set('email')} />
      <label>Address</label><input value={f.address} onChange={set('address')} />
      <div className="row2"><div><label>Password</label><input type="password" value={f.password} onChange={set('password')} /></div><div><label>Confirm password</label><input type="password" value={f.confirm} onChange={set('confirm')} /></div></div><br />
      <button className="w">Create account</button>
      <div className="ft">Already registered? <Link href="/login">Sign in</Link></div>
    </form></div>
  );
}

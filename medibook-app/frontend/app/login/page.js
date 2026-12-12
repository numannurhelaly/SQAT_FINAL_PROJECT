'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';

export default function Login() {
  const r = useRouter();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => { if (new URLSearchParams(location.search).get('registered')) setMsg('Registration successful. Please log in.'); }, []);
  const go = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const d = await api('/auth/login', { method: 'POST', body: f });
      localStorage.setItem('mb_token', d.token); localStorage.setItem('mb_user', JSON.stringify(d.user));
      r.push(d.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (x) { setErr(x.message); }
  };
  return (
    <div className="auth"><form className="box" onSubmit={go}>
      <svg className="ar" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice"><use href="#scene" /></svg>
      <h1>Sign in to MediBook</h1><p className="s">Use your email and password to continue.</p>
      {msg && <div className="msg">{msg}</div>}{err && <div className="msg err">{err}</div>}
      <label>Email address</label><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      <label>Password</label><input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /><br /><br />
      <button className="w">Sign in</button>
      <div className="ft">New to MediBook? <Link href="/register">Create an account</Link></div>
    </form></div>
  );
}

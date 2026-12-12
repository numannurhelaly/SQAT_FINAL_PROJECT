'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getUser, logout } from './lib/api';

const DEFS = "<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\"><defs><symbol id=\"dr\" viewBox=\"0 0 100 100\"><clipPath id=\"cc\"><circle cx=\"50\" cy=\"50\" r=\"50\"/></clipPath><circle cx=\"50\" cy=\"50\" r=\"50\" style=\"fill:var(--bg,#cdeeea)\"/><g clip-path=\"url(#cc)\"><path d=\"M10 100c2-22 17-31 40-31s38 9 40 31z\" fill=\"#fff\"/><path d=\"M38 71l12 15 12-15\" fill=\"#0d9488\"/><rect x=\"43\" y=\"57\" width=\"14\" height=\"17\" style=\"fill:var(--skin,#f1c9a5)\"/><path d=\"M35 72c-5 12-1 21 10 21\" stroke=\"#334155\" stroke-width=\"2.5\" fill=\"none\"/><circle cx=\"46\" cy=\"93\" r=\"3\" fill=\"#334155\"/><ellipse cx=\"50\" cy=\"43\" rx=\"15\" ry=\"17\" style=\"fill:var(--skin,#f1c9a5)\"/><path d=\"M34 42c0-14 8-21 17-21s15 7 15 19c-4-7-10-10-17-10s-11 3-15 12z\" style=\"fill:var(--hair,#2a1c17)\"/><circle cx=\"44\" cy=\"45\" r=\"1.6\" fill=\"#222\"/><circle cx=\"56\" cy=\"45\" r=\"1.6\" fill=\"#222\"/><path d=\"M45 52q5 4 10 0\" stroke=\"#8a4b3a\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/></g></symbol><symbol id=\"dr2\" viewBox=\"0 0 100 100\"><use href=\"#dr\"/><path d=\"M34 42c-5 14-3 27 4 31M66 42c5 14 3 27-4 31\" stroke-width=\"6\" fill=\"none\" stroke-linecap=\"round\" style=\"stroke:var(--hair,#2a1c17)\"/></symbol><symbol id=\"scene\" viewBox=\"0 0 300 200\"><rect width=\"300\" height=\"200\" rx=\"18\" fill=\"#d5f1ee\"/><circle cx=\"255\" cy=\"34\" r=\"46\" fill=\"#b4e6df\"/><circle cx=\"36\" cy=\"176\" r=\"40\" fill=\"#c2ebe6\"/><rect x=\"150\" y=\"32\" width=\"122\" height=\"114\" rx=\"12\" fill=\"#fff\"/><path d=\"M150 44a12 12 0 0 1 12-12h98a12 12 0 0 1 12 12v14H150z\" fill=\"#0d9488\"/><path d=\"M170 76h92M170 96h92M170 116h92\" stroke=\"#cfe6e3\" stroke-width=\"12\" stroke-dasharray=\"12 8\" stroke-linecap=\"round\"/><rect x=\"190\" y=\"90\" width=\"12\" height=\"12\" rx=\"3\" fill=\"#0d9488\"/><rect x=\"230\" y=\"110\" width=\"12\" height=\"12\" rx=\"3\" fill=\"#f59e0b\"/><use href=\"#dr2\" x=\"22\" y=\"44\" width=\"128\" height=\"128\" style=\"--bg:#b4e6df;--skin:#d9a37c;--hair:#1f1713\"/><rect x=\"172\" y=\"154\" width=\"104\" height=\"28\" rx=\"14\" fill=\"#fff\"/><circle cx=\"188\" cy=\"168\" r=\"7\" fill=\"#16a34a\"/><path d=\"M184.5 168l3 3 5-6\" stroke=\"#fff\" fill=\"none\" stroke-width=\"2\"/><text x=\"202\" y=\"172\" font-size=\"12\" font-weight=\"700\" fill=\"#0f2a2c\" font-family=\"sans-serif\">Booked</text></symbol></defs></svg>";
export function Defs() { return <div dangerouslySetInnerHTML={{ __html: DEFS }} />; }

export function Logo() {
  return (<svg viewBox="0 0 32 32" width="32" height="32"><rect width="32" height="32" rx="9" fill="#0d9488" /><rect x="7" y="9" width="18" height="16" rx="3" fill="none" stroke="#fff" strokeWidth="2" /><path d="M7 14h18M12 6v5M20 6v5M16 17v5M13.5 19.5h5" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></svg>);
}

const LOOK = { 'Dr. Tanvir Ahmed': ['dr', '#c99772', '#1f1713'], 'Dr. Farhana Islam': ['dr2', '#e8b896', '#2a1c17'], 'Dr. Mahmudul Hasan': ['dr', '#b9825a', '#3a2a22'], 'Dr. Nasrin Sultana': ['dr2', '#dfaa84', '#1f1b18'], 'Dr. Rafiqul Karim': ['dr', '#d0a07a', '#2c211b'], 'Dr. Shamima Akter': ['dr2', '#e6b793', '#33241c'] };
export function Av({ name }) {
  const l = LOOK[name] || [name.length % 2 ? 'dr' : 'dr2', '#d9a37c', '#2a1c17'];
  return (<span className="av"><svg viewBox="0 0 100 100" style={{ '--skin': l[1], '--hair': l[2] }}><use href={'#' + l[0]} /></svg></span>);
}
export const Pill = ({ s }) => <span className={'pill ' + s}>{s[0].toUpperCase() + s.slice(1)}</span>;
export const t12 = (t) => { const [h, m] = t.split(':'); return `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`; };
export const fmtDate = (d) => { const [y, m, x] = d.split('-'); return `${+m}/${+x}/${y}`; };

export function Nav() {
  const p = usePathname();
  const r = useRouter();
  const [u, setU] = useState(null);
  useEffect(() => { setU(getUser()); }, [p]);
  if (p.startsWith('/admin')) return null;
  const L = (h, n) => <Link href={h} className={p === h ? 'cur' : ''}>{n}</Link>;
  return (
    <nav>
      <Link className="logo" href="/"><Logo />MediBook</Link>
      {L('/', 'Home')}{L('/doctors', 'Doctors')}{L('/departments', 'Departments')}{L('/about', 'About')}
      <span className="sp" />
      {u ? (<>{L(u.role === 'admin' ? '/admin' : '/dashboard', u.role === 'admin' ? 'Admin' : 'Dashboard')}
        <a className="btn o" href="#" onClick={(e) => { e.preventDefault(); logout(); setU(null); r.push('/login'); }}>Logout</a></>)
        : (<>{L('/login', 'Log in')}<Link className="btn" href="/register">Sign up</Link></>)}
    </nav>
  );
}

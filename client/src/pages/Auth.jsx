import { useState } from 'react';
import { Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Aperture } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';

function Shell({ title, sub, children }) {
  return <div className="relative mx-auto max-w-md px-4 py-14 sm:py-20"><div className="pointer-events-none absolute left-1/2 top-10 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-lens-soft/60 blur-3xl" /><div className="card p-6 shadow-[0_18px_60px_rgba(18,32,43,.08)] sm:p-9"><div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-lens-soft text-lens"><Aperture size={25} /></div><p className="section-kicker">RentEase account</p><h1 className="mt-2 text-3xl font-bold">{title}</h1><p className="mb-6 mt-2 text-ink/60">{sub}</p>{children}</div><p className="mt-5 text-center text-xs text-ink/45">A better way to get the gear you need.</p></div>;
}
function useForm(path, fields, ok) {
  const [v, setV] = useState(fields); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const submit = async e => { e.preventDefault(); setErr(''); setBusy(true);
    try { await ok((await api.post(path, v)).data); } catch (er) { setErr(errMsg(er)); } finally { setBusy(false); } };
  const bind = k => ({ value: v[k], onChange: e => setV({ ...v, [k]: e.target.value }), className: 'input mt-1' });
  return { submit, bind, busy, err };
}
const Field = ({ label, ...p }) => <label className="block text-sm font-medium">{label}<input {...p} /></label>;
const Err = ({ m }) => m ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{m}</p> : null;

export function Login() {
  const { start } = useAuth(); const nav = useNavigate(); const from = useLocation().state?.from || '/dashboard';
  const f = useForm('/auth/login', { email: '', password: '' }, d => { start(d); toast.success('Welcome back'); nav(from, { replace: true }); });
  return <Shell title="Log in" sub="Welcome back to RentEase."><form onSubmit={f.submit} className="space-y-4">
    <Field label="Email" type="email" required autoComplete="email" {...f.bind('email')} /><Field label="Password" type="password" required autoComplete="current-password" {...f.bind('password')} />
    <Err m={f.err} /><button className="btn w-full" disabled={f.busy}>{f.busy ? 'Logging in…' : 'Log in'}</button>
    <p className="text-sm"><Link to="/forgot" className="text-lens">Forgot password?</Link> · <Link to="/signup" className="text-lens">Create an account</Link></p></form></Shell>;
}
export function Signup() {
  const { start } = useAuth(); const nav = useNavigate();
  const f = useForm('/auth/register', { name: '', email: '', password: '' }, d => { start(d); toast.success('Account created'); nav('/dashboard'); });
  return <Shell title="Create your account" sub="One account to rent and to list."><form onSubmit={f.submit} className="space-y-4">
    <Field label="Full name" required maxLength={60} {...f.bind('name')} /><Field label="Email" type="email" required {...f.bind('email')} />
    <Field label="Password (8+ characters)" type="password" required minLength={8} autoComplete="new-password" {...f.bind('password')} />
    <Err m={f.err} /><button className="btn w-full" disabled={f.busy}>{f.busy ? 'Creating…' : 'Sign up'}</button>
    <p className="text-sm">Already registered? <Link to="/login" className="text-lens">Log in</Link></p></form></Shell>;
}
export function Forgot() {
  const [sent, setSent] = useState(false);
  const f = useForm('/auth/forgot', { email: '' }, () => setSent(true));
  return <Shell title="Reset your password" sub="Enter your email and we'll send a reset link.">{sent ? <p className="rounded-lg bg-lens-soft p-4">If that email exists, a reset link is on its way. It expires in 1 hour.</p> :
    <form onSubmit={f.submit} className="space-y-4"><Field label="Email" type="email" required {...f.bind('email')} /><Err m={f.err} /><button className="btn w-full" disabled={f.busy}>Send reset link</button></form>}</Shell>;
}
export function Reset() {
  const { token } = useParams(); const { start } = useAuth(); const nav = useNavigate();
  const f = useForm(`/auth/reset/${token}`, { password: '' }, d => { start(d); toast.success('Password updated'); nav('/dashboard'); });
  return <Shell title="Choose a new password" sub="Use at least 8 characters."><form onSubmit={f.submit} className="space-y-4">
    <Field label="New password" type="password" required minLength={8} {...f.bind('password')} /><Err m={f.err} /><button className="btn w-full" disabled={f.busy}>Save password</button></form></Shell>;
}

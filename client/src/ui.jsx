import { Link, NavLink, Navigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Star, Menu, X, Loader2, Aperture, MapPin, MessageSquareText } from 'lucide-react';
import { useAuth } from './AuthContext';
import { money } from './api';

export const Spinner = () => <div className="flex justify-center py-16"><Loader2 className="animate-spin text-lens" size={32} aria-label="Loading" /></div>;
export const Empty = ({ title, hint, children }) => <div className="card mx-auto max-w-xl p-10 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-lens-soft text-lens"><Aperture size={22} /></span><p className="mt-4 font-display text-xl font-bold">{title}</p><p className="mt-1 text-ink/60">{hint}</p><div className="mt-5">{children}</div></div>;
export const Stars = ({ value = 0, count }) => <span className="inline-flex shrink-0 items-center gap-1 text-sm"><Star size={15} className="fill-shutter text-shutter" />{count ? <><span className="font-semibold">{Number(value).toFixed(1)}</span><span className="text-ink/50">({count})</span></> : <span className="text-ink/50">New</span>}</span>;
const tone = { Pending: 'bg-amber-100 text-amber-800', Approved: 'bg-lens-soft text-lens-dark', Rejected: 'bg-red-100 text-red-700', Completed: 'bg-ink/10 text-ink' };
export const Status = ({ s }) => <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone[s]}`}>{s}</span>;

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth(); const loc = useLocation();
  if (loading) return <Spinner />;
  return user ? children : <Navigate to="/login" state={{ from: loc.pathname }} replace />;
}

export function Card({ e }) {
  return (
    <Link to={`/equipment/${e._id}`} className="card group overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-lens/25 hover:shadow-[0_18px_40px_rgba(18,32,43,0.10)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-mist"><img src={e.images?.[0]} alt={e.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" /><span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm">{e.category}</span><span className={`absolute right-3 top-3 rounded-full px-2.5 py-1.5 text-[11px] font-bold shadow-sm ${e.available ? 'bg-emerald-50 text-emerald-800' : 'bg-white/90 text-ink/50'}`}>{e.available ? 'Available' : 'Unavailable'}</span></div>
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2"><h3 className="line-clamp-1 text-lg font-bold transition-colors group-hover:text-lens">{e.name}</h3><Stars value={e.ratingAvg} count={e.ratingCount} /></div>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink/60"><MapPin size={14} className="shrink-0 text-lens" />{e.location}</p>
        <div className="mt-4 flex items-end justify-between border-t border-ink/[0.07] pt-3">
          <p><span className="text-xl font-bold">{money(e.pricePerDay)}</span><span className="text-sm text-ink/55"> / day</span></p>
          <span className="text-xs font-semibold text-lens-dark opacity-0 transition group-hover:opacity-100">View details →</span>
        </div>
      </div>
    </Link>);
}

export function Navbar() {
  const { user, logout } = useAuth(); const [open, setOpen] = useState(false);
  const l = ({ isActive }) => `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-lens-soft/70 text-lens-dark' : 'text-ink/65 hover:bg-ink/[0.04] hover:text-ink'}`;
  const links = <>
    <NavLink to="/" end className={l} onClick={() => setOpen(false)}>Home</NavLink>
    <NavLink to="/explore" className={l} onClick={() => setOpen(false)}>Explore Equipment</NavLink>
    <NavLink to="/nearby" className={l} onClick={() => setOpen(false)}>Nearby Stores</NavLink>
    <NavLink to="/list" className={l} onClick={() => setOpen(false)}>List equipment</NavLink>
    {user ? <><NavLink to="/messages" className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? 'text-lens' : 'text-ink/65 hover:text-lens'}`} onClick={() => setOpen(false)}><MessageSquareText size={16} />Messages</NavLink><NavLink to="/dashboard" className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? 'text-lens' : 'text-ink/65 hover:text-lens'}`} onClick={() => setOpen(false)} title={`Signed in as ${user.name}`} aria-label={`Dashboard, signed in as ${user.name}`}><span className="flex h-8 w-8 items-center justify-center rounded-full bg-lens-soft font-bold text-lens-dark">{user.name?.trim()?.charAt(0)?.toUpperCase() || 'U'}</span><span>Dashboard</span></NavLink><button onClick={() => { logout(); setOpen(false); }} className="btn btn-ghost !px-4 !py-2">Log out</button></>
      : <><NavLink to="/login" className={l} onClick={() => setOpen(false)}>Log in</NavLink><Link to="/signup" className="btn !px-4 !py-2" onClick={() => setOpen(false)}>Sign up</Link></>}
  </>;
  return (
    <header className="sticky top-0 z-30 border-b border-ink/[0.07] bg-white/95 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2 font-display text-2xl font-extrabold tracking-tight"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lens text-white shadow-sm"><Aperture size={21} /></span><span>Rent<span className="text-lens">Ease</span></span></Link>
        <div className="hidden items-center gap-1 lg:flex">{links}</div>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
      </nav>
      {open && <div className="flex flex-col items-start gap-1 border-t px-4 pb-4 lg:hidden">{links}</div>}
    </header>);
}
export const Footer = () => (
  <footer className="mt-20 bg-[#102d35] text-white/70"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 py-12 sm:flex-row sm:px-6">
    <div><p className="font-display text-xl font-bold text-white">RentEase</p><p className="mt-1 max-w-xs text-sm">Rent gear from people nearby. List what you own and earn from it.</p></div>
    <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm"><Link to="/explore">Browse equipment</Link><Link to="/nearby">Nearby stores</Link><Link to="/list">List equipment</Link><Link to="/dashboard">Dashboard</Link></div>
  </div><p className="pb-6 text-center text-xs">© {new Date().getFullYear()} RentEase</p></footer>);

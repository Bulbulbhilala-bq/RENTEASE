import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Camera, Aperture, Plane, Laptop, Projector, Mic, Package, ArrowRight, ShieldCheck, MessageCircle, CalendarCheck, Clock3, Sparkles } from 'lucide-react';
import api from '../api';
import { Card, Spinner } from '../ui';

const cats = [['Cameras', Camera], ['Lenses', Aperture], ['Drones', Plane], ['Laptops', Laptop], ['Projectors', Projector], ['Microphones', Mic], ['Other', Package]];
const benefits = [[MapPin, 'Find gear nearby', 'Explore listings by city and area, then check the details before you book.'], [CalendarCheck, 'See costs up front', 'Choose your rental dates and review the daily price and deposit first.'], [MessageCircle, 'Talk to the owner', 'Ask questions directly through RentEase before making plans.']];
const brands = ['Canon', 'FUJIFILM', 'Nikon', 'OLYMPUS', 'SONY'];

export default function Home() {
  const nav = useNavigate(); const [q, setQ] = useState(''); const [loc, setLoc] = useState('');
  const [feat, setFeat] = useState(); const [recent, setRecent] = useState();
  useEffect(() => {
    api.get('/equipment?sort=rating&limit=4').then(r => setFeat(r.data.items)).catch(() => setFeat([]));
    api.get('/equipment?limit=4').then(r => setRecent(r.data.items)).catch(() => setRecent([]));
  }, []);
  const go = e => { e.preventDefault(); nav(`/explore?q=${encodeURIComponent(q)}&location=${encodeURIComponent(loc)}`); };
  const Grid = ({ items }) => !items ? <Spinner /> : items.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{items.map(e => <Card key={e._id} e={e} />)}</div>
    : <div className="rounded-2xl border border-dashed border-ink/15 bg-white p-8 text-center text-ink/60">No listings yet. <Link to="/list" className="font-semibold text-lens">Add the first one.</Link></div>;
  return <>
    <section className="relative overflow-hidden bg-[#faf9fd]">
      <div className="pointer-events-none absolute -right-28 top-10 h-[32rem] w-[32rem] rounded-full bg-[#E6F4F2]" />
      <div className="pointer-events-none absolute right-28 top-24 h-72 w-72 rounded-full border-[34px] border-white/70" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1fr_.95fr] lg:py-20">
        <div className="hero-in z-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#DDF1EF] px-3 py-1.5 text-sm font-medium text-[#08605C]"><Sparkles size={15} />Discount 15% for new users</div>
          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.08] text-[#1e2330] sm:text-6xl">Frame your story with ease — <span className="text-[#0B7A75]">camera rentals</span> made simple.</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#737581] sm:text-lg">Rent high-quality cameras and photography equipment easily and quickly, with options to suit every project.</p>
          <form onSubmit={go} className="mt-7 grid gap-2 rounded-2xl border border-black/[0.05] bg-white p-2 shadow-[0_18px_55px_rgba(47,39,84,.10)] sm:grid-cols-[1fr_1fr_auto]">
            <label className="flex min-w-0 items-center gap-3 rounded-xl px-3"><Search size={18} className="shrink-0 text-[#0B7A75]" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Camera, lens or gear" aria-label="Equipment name" className="min-w-0 flex-1 py-3 outline-none placeholder:text-ink/40" /></label>
            <label className="flex min-w-0 items-center gap-3 rounded-xl px-3 sm:border-l sm:border-ink/10"><MapPin size={18} className="shrink-0 text-[#0B7A75]" /><input value={loc} onChange={e => setLoc(e.target.value)} placeholder="City or area" aria-label="Location" className="min-w-0 flex-1 py-3 outline-none placeholder:text-ink/40" /></label>
            <button className="btn bg-[#0B7A75] px-6 hover:bg-[#08605C]"><Search size={17} />Find gear</button>
          </form>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#797986]"><span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-[#0B7A75]" />Trusted local rentals</span><span>Clear daily pricing</span><span>Message owners directly</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-xl lg:pl-4">
          <div className="relative mx-auto w-[88%] overflow-hidden rounded-[2rem] bg-white p-2 shadow-[0_25px_70px_rgba(55,45,91,.18)]">
            <img src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85" alt="Camera ready for a creative project" className="h-[310px] w-full rounded-[1.5rem] object-cover sm:h-[410px]" />
            <div className="absolute bottom-5 left-5 rounded-2xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF1EF] text-[#0B7A75]"><Camera size={20}/></span><div><p className="text-xs text-ink/55">Ready for your next idea</p><p className="font-bold text-ink">Find your perfect camera</p></div></div></div>
          </div>
          <div className="absolute -left-1 top-12 hidden rounded-2xl bg-white px-4 py-3 shadow-xl sm:block"><p className="text-xs text-ink/55">Flexible rental</p><p className="font-bold text-[#292638]">Daily, weekly, monthly</p><div className="mt-2 flex gap-1"><span className="h-1.5 w-8 rounded-full bg-[#0B7A75]"/><span className="h-1.5 w-8 rounded-full bg-[#cfe7e4]"/></div></div>
          <div className="absolute -right-1 bottom-14 hidden rounded-2xl bg-white px-4 py-3 shadow-xl sm:block"><p className="text-xs text-ink/55">Loved by creators</p><p className="font-bold text-[#292638]">★ 4.9 <span className="font-normal text-ink/50">community rating</span></p></div>
          <span className="absolute right-4 top-3 h-3 w-3 rounded-full bg-[#D9953F]"/><span className="absolute bottom-4 left-4 h-2.5 w-2.5 rotate-45 bg-[#0B7A75]"/>
        </div>
      </div>
    </section>
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 sm:py-16">
      <section className="border-y border-ink/[0.06] py-7"><p className="mb-5 text-sm font-semibold text-[#757582]">Available brands</p><div className="grid grid-cols-2 items-center gap-5 text-center sm:grid-cols-5">{brands.map((b, i) => <span key={b} className={`font-display text-xl font-extrabold tracking-tight text-[#a7a9b2] sm:text-2xl ${i===2?'italic':''}`}>{b}</span>)}</div></section>
      <section className="grid items-center gap-9 md:grid-cols-2 md:gap-16"><div className="relative mx-auto w-full max-w-md"><img src="https://images.unsplash.com/photo-1495707902641-75cac588d2e9?auto=format&fit=crop&w=900&q=85" alt="Camera and photography gear" className="h-[330px] w-full rounded-[1.8rem] object-cover shadow-xl sm:h-[390px]"/><div className="absolute -right-2 bottom-7 max-w-[220px] rounded-2xl bg-white p-5 shadow-[0_16px_45px_rgba(32,24,60,.16)] sm:-right-5"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FEF4E5] text-[#D9953F]"><Clock3 size={23}/></span><p className="mt-3 font-bold">Flexible rental</p><p className="text-sm text-ink/55">Daily, weekly, monthly.</p></div></div><div><p className="section-kicker !text-[#0B7A75]">A simpler way to create</p><h2 className="mt-3 max-w-lg text-3xl font-bold text-[#202431] sm:text-4xl">We are the solution for your next big idea.</h2><p className="mt-4 leading-7 text-[#737581]">Welcome to RentEase, your go-to platform for camera and equipment rentals. Find the right gear for a special moment or a creative project, without the cost of owning everything.</p><Link to="/explore" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B7A75] px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-[#08605C]">Explore equipment <ArrowRight size={17}/></Link></div></section>
      <section><div className="mb-6 flex items-end justify-between gap-4"><div><p className="section-kicker !text-[#0B7A75]">Browse by category</p><h2 className="mt-2 text-2xl font-bold sm:text-3xl">What are you creating?</h2></div><Link to="/explore" className="hidden items-center gap-1 text-sm font-semibold text-[#08605C] sm:inline-flex">Explore all <ArrowRight size={16} /></Link></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">{cats.map(([c, I]) => <Link key={c} to={`/explore?category=${c}`} className="group flex flex-col items-start gap-5 rounded-2xl border border-ink/[0.08] bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-[#0B7A75]/40 hover:shadow-lg sm:p-5"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF1EF] text-[#0B7A75] transition group-hover:bg-[#0B7A75] group-hover:text-white"><I size={22} /></span><span className="font-semibold">{c}</span></Link>)}</div></section>
      <section><div className="mb-6 flex items-end justify-between gap-4"><div><p className="section-kicker !text-[#0B7A75]">Community favourites</p><h2 className="mt-2 text-2xl font-bold sm:text-3xl">Top rated gear</h2></div><Link to="/explore?sort=rating" className="inline-flex items-center gap-1 text-sm font-semibold text-[#08605C]">See all <ArrowRight size={16} /></Link></div><Grid items={feat} /></section>
      <section><div className="mb-6"><p className="section-kicker !text-[#0B7A75]">Fresh on RentEase</p><h2 className="mt-2 text-2xl font-bold sm:text-3xl">Recently listed</h2></div><Grid items={recent} /></section>
      <section className="rounded-[2rem] bg-[#EAF4F2] p-6 sm:p-10"><div className="mb-8"><p className="section-kicker !text-[#0B7A75]">Built for easy rentals</p><h2 className="mt-2 text-2xl font-bold sm:text-3xl">Everything you need to rent with confidence.</h2></div><div className="grid gap-4 md:grid-cols-3">{benefits.map(([Icon, title, body]) => <article key={title} className="card p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF1EF] text-[#0B7A75]"><Icon size={22} /></span><h3 className="mt-5 text-xl font-bold">{title}</h3><p className="mt-2 leading-6 text-ink/65">{body}</p></article>)}</div></section>
      <section className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-[#0B7A75] px-6 py-8 text-white sm:flex-row sm:items-center sm:px-10 sm:py-9"><div><p className="text-sm font-semibold text-white/75">Have gear sitting idle?</p><h2 className="mt-1 text-2xl font-bold">Put it to work for someone nearby.</h2></div><Link to="/list" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-[#08605C] transition hover:bg-white/90">List your equipment <ArrowRight size={17} /></Link></section>
    </div>
  </>;
}

import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Search, SlidersHorizontal } from 'lucide-react';
import api, { CATEGORIES, errMsg } from '../api';
import { Card, Spinner, Empty } from '../ui';
import toast from 'react-hot-toast';

export default function Explore() {
  const [sp, setSp] = useSearchParams(); const [data, setData] = useState();
  const f = Object.fromEntries(sp);
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }); };
  useEffect(() => {
    setData(); const t = setTimeout(() => api.get('/equipment?' + sp.toString()).then(r => setData(r.data)).catch(e => { toast.error(errMsg(e)); setData({ items: [], total: 0 }); }), 250);
    return () => clearTimeout(t);
  }, [sp]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="section-kicker">Find your next essential</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">Explore equipment</h1><p className="mt-2 max-w-xl text-ink/60">Compare trusted local listings and find the right gear for your next project.</p></div>
        <Link to="/nearby" className="inline-flex w-fit items-center gap-2 rounded-xl border border-lens/20 bg-white px-4 py-2.5 text-sm font-semibold text-lens-dark transition hover:bg-lens-soft/50"><MapPin size={16} />Find electronics stores</Link>
      </div>
      <section className="card mt-7 p-4 sm:p-5" aria-label="Equipment filters">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold"><SlidersHorizontal size={16} className="text-lens" />Refine your search</div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <label className="relative lg:col-span-2"><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" /><input className="input pl-11" placeholder="Search by name" value={f.q || ''} onChange={e => set('q', e.target.value)} aria-label="Search by name" /></label>
          <select className="input" value={f.category || ''} onChange={e => set('category', e.target.value)} aria-label="Category"><option value="">All categories</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
          <input className="input" placeholder="City or area" value={f.location || ''} onChange={e => set('location', e.target.value)} aria-label="Location" />
          <div className="flex gap-2"><input type="number" min="0" className="input min-w-0" placeholder="Min ₹" value={f.minPrice || ''} onChange={e => set('minPrice', e.target.value)} aria-label="Minimum price" /><input type="number" min="0" className="input min-w-0" placeholder="Max ₹" value={f.maxPrice || ''} onChange={e => set('maxPrice', e.target.value)} aria-label="Maximum price" /></div>
          <select className="input" value={f.sort || ''} onChange={e => set('sort', e.target.value)} aria-label="Sort"><option value="">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="rating">Top rated</option></select>
        </div>
      </section>
      <div className="mt-7">{!data ? <Spinner /> : data.items.length ? <>
        <div className="mb-4 flex items-center justify-between"><p className="text-sm text-ink/60">Showing <span className="font-semibold text-ink">{data.items.length}</span> of <span className="font-semibold text-ink">{data.total}</span> listings</p><button className="text-sm font-semibold text-lens-dark hover:underline" onClick={() => setSp({})}>Clear filters</button></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{data.items.map(e => <Card key={e._id} e={e} />)}</div></>
        : <Empty title="No equipment matches" hint="Try another search, a different city, or a wider price range."><button className="btn" onClick={() => setSp({})}>Clear filters</button></Empty>}</div>
    </div>);
}

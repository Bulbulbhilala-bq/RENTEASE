import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, ShieldCheck, MessageCircle } from 'lucide-react';
import api, { errMsg, money, fmt } from '../api';
import { useAuth } from '../AuthContext';
import { Spinner, Stars } from '../ui';

const iso = d => d.toISOString().slice(0, 10);
export default function Detail() {
  const { id } = useParams(); const { user } = useAuth(); const nav = useNavigate();
  const [d, setD] = useState(); const [img, setImg] = useState(0); const [busy, setBusy] = useState(false);
  const [start, setStart] = useState(''); const [end, setEnd] = useState('');
  const load = () => api.get(`/equipment/${id}`).then(r => setD(r.data)).catch(e => { toast.error(errMsg(e)); nav('/explore'); });
  useEffect(() => { load(); }, [id]);
  if (!d) return <Spinner />;
  const { item, reviews, booked } = d; const mine = user?._id === item.owner._id;
  const days = start && end && end >= start ? Math.round((new Date(end) - new Date(start)) / 864e5) + 1 : 0;
  const clash = days && booked.some(b => iso(new Date(b.startDate)) <= end && iso(new Date(b.endDate)) >= start);
  const book = async e => {
    e.preventDefault();
    if (!user) return nav('/login', { state: { from: `/equipment/${id}` } });
    setBusy(true);
    try { await api.post('/bookings', { equipment: id, startDate: start, endDate: end }); toast.success('Request sent to the owner'); nav('/dashboard'); }
    catch (er) { toast.error(errMsg(er)); load(); } finally { setBusy(false); }
  };
  return (
    <div className="mx-auto grid max-w-7xl gap-7 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[1fr_390px] lg:gap-10">
      <div>
        <div className="overflow-hidden rounded-2xl border border-ink/[0.06] bg-white p-1.5 shadow-sm"><img src={item.images[img]} alt={item.name} className="aspect-[4/3] w-full rounded-xl object-cover" /></div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">{item.images.map((u, i) => <button key={u} onClick={() => setImg(i)} aria-label={`View photo ${i + 1}`} className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${i === img ? 'border-lens shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'}`}><img src={u} alt="" className="h-full w-full object-cover" /></button>)}</div>
        <h1 className="mt-6 text-3xl font-bold">{item.name}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-4 text-ink/70"><Stars value={item.ratingAvg} count={item.ratingCount} /><span className="flex items-center gap-1"><MapPin size={15} />{item.location}</span><span className="rounded-full bg-lens-soft px-2.5 py-0.5 text-sm font-semibold text-lens-dark">{item.category}</span></div>
        <p className="mt-5 whitespace-pre-line leading-relaxed">{item.description}</p>
        <div className="card mt-6 p-5"><p className="font-semibold">Listed by {item.owner.name}</p><p className="text-sm text-ink/60">{item.owner.city || 'Location not shared'} · Member since {new Date(item.owner.createdAt).getFullYear()}</p>{item.owner.bio && <p className="mt-2 text-sm">{item.owner.bio}</p>}</div>
        {!mine && <div className="card mt-6 p-5">
          <p className="font-semibold">Contact {item.owner.name}</p>
          <button type="button" onClick={async () => {
            if (!user) return nav('/login', { state: { from: `/equipment/${id}` } });
            try { const r = await api.post('/messages/start', { equipment: id }); nav(`/messages/${r.data._id}`); }
            catch (e) { toast.error(errMsg(e)); }
          }} className="btn mt-3 inline-flex items-center gap-2"><MessageCircle size={18} />Message owner</button>
        </div>}
        {booked.length > 0 && <div className="mt-6"><h2 className="text-xl font-bold">Already booked</h2><ul className="mt-2 space-y-1 text-sm text-ink/70">{booked.map((b, i) => <li key={i}>{fmt(b.startDate)} to {fmt(b.endDate)}</li>)}</ul></div>}
        <h2 className="mt-8 text-xl font-bold">Reviews</h2>
        <div className="mt-3 space-y-3">{reviews.length ? reviews.map(r => <div key={r._id} className="card p-4"><div className="flex justify-between"><b>{r.reviewer?.name}</b><Stars value={r.rating} count={1} /></div>{r.comment && <p className="mt-1 text-ink/80">{r.comment}</p>}</div>) : <p className="text-ink/60">No reviews yet. Reviews appear after a rental is completed.</p>}</div>
      </div>
      <aside className="h-fit lg:sticky lg:top-24"><form onSubmit={book} className="card space-y-4 p-5 shadow-[0_14px_42px_rgba(18,32,43,.08)] sm:p-6">
        <div className="border-b border-ink/[0.07] pb-4"><p className="section-kicker">Reserve this gear</p><p className="mt-2"><span className="text-3xl font-bold">{money(item.pricePerDay)}</span><span className="text-ink/60"> / day</span></p></div>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium">Start<input type="date" required min={iso(new Date())} value={start} onChange={e => { setStart(e.target.value); if (end < e.target.value) setEnd(''); }} className="input mt-1" /></label>
          <label className="text-sm font-medium">End<input type="date" required min={start || iso(new Date())} value={end} onChange={e => setEnd(e.target.value)} className="input mt-1" /></label></div>
        {days > 0 && <dl className="space-y-1 border-t pt-3 text-sm">
          <div className="flex justify-between"><dt>{money(item.pricePerDay)} × {days} day{days > 1 && 's'}</dt><dd className="font-semibold">{money(days * item.pricePerDay)}</dd></div>
          <div className="flex justify-between text-ink/70"><dt className="flex items-center gap-1"><ShieldCheck size={14} />Security deposit (refundable)</dt><dd>{money(item.securityDeposit)}</dd></div>
          <div className="flex justify-between border-t pt-2 text-base font-bold"><dt>Rental total</dt><dd>{money(days * item.pricePerDay)}</dd></div></dl>}
        {clash && <p className="text-sm font-medium text-red-600">Those dates overlap an existing booking. Choose other dates.</p>}
        {mine ? <Link to={`/list/${item._id}`} className="btn btn-ghost w-full">Edit your listing</Link>
          : <button className="btn w-full" disabled={busy || !item.available || clash}>{!item.available ? 'Currently unavailable' : busy ? 'Sending…' : 'Request to book'}</button>}
        <p className="text-center text-xs text-ink/50">You won't be charged until the owner approves.</p>
      </form></aside>
    </div>);
}

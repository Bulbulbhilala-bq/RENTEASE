import { useEffect, useState, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg, money, fmt } from '../api';
import { useAuth } from '../AuthContext';
import { Spinner, Empty, Status } from '../ui';

const tabs = [['rentals', 'My Rentals'], ['listings', 'My Listed Equipment'], ['requests', 'Booking Requests'], ['history', 'Booking History'], ['profile', 'Profile Settings']];

function ReviewForm({ b, done }) {
  const [rating, setRating] = useState(5); const [comment, setComment] = useState('');
  const send = async e => { e.preventDefault(); try { await api.post('/reviews', { booking: b._id, rating, comment }); toast.success('Review posted'); done(); } catch (er) { toast.error(errMsg(er)); } };
  return <form onSubmit={send} className="mt-3 flex flex-wrap gap-2 border-t pt-3"><select className="input !w-auto" value={rating} onChange={e => setRating(+e.target.value)} aria-label="Rating">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} star{n > 1 && 's'}</option>)}</select>
    <input className="input flex-1" placeholder="How was it?" maxLength={500} value={comment} onChange={e => setComment(e.target.value)} /><button className="btn">Post review</button></form>;
}
async function loadRazorpay() {
  if (window.Razorpay) return;
  await new Promise((resolve, reject) => {
    const script = document.createElement('script'); script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve; script.onerror = () => reject(new Error('Could not load secure checkout')); document.body.appendChild(script);
  });
}
function PayButton({ booking, reload }) {
  const [busy, setBusy] = useState(false);
  const pay = async () => {
    setBusy(true);
    try {
      await loadRazorpay();
      const { data: order } = await api.post(`/bookings/${booking._id}/payment-order`);
      const checkout = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, name: 'RentEase', description: `Rental: ${order.equipment}`, order_id: order.orderId,
        prefill: { name: booking.renter?.name, email: booking.renter?.email }, theme: { color: '#8573d1' },
        handler: async response => {
          try { await api.post(`/bookings/${booking._id}/verify-payment`, response); toast.success('Payment confirmed'); reload(); }
          catch (e) { toast.error(errMsg(e)); setBusy(false); }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      checkout.on('payment.failed', response => { toast.error(response.error?.description || 'Payment failed. You can try again.'); setBusy(false); });
      checkout.open();
    } catch (e) { toast.error(errMsg(e)); setBusy(false); }
  };
  return <button className="btn !py-1.5" onClick={pay} disabled={busy}>{busy ? 'Opening…' : 'Pay online'}</button>;
}
function Row({ b, who, actions, reload, review }) {
  return <div className="card p-4 transition hover:border-lens/20 sm:p-5"><div className="flex flex-wrap items-center gap-4">
    <img src={b.equipment?.images?.[0]} alt="" className="h-20 w-24 rounded-xl border border-ink/[0.06] object-cover" />
    <div className="min-w-0 flex-1"><Link to={`/equipment/${b.equipment?._id}`} className="font-bold hover:text-lens">{b.equipment?.name}</Link>
      <p className="text-sm text-ink/60">{fmt(b.startDate)} to {fmt(b.endDate)} · {b.days} day{b.days > 1 && 's'}{who && ` · ${who}`}</p>
      <p className="text-sm">Rental {money(b.rentalTotal)} · Deposit {money(b.securityDeposit)}</p></div>
    {b.status === 'Approved' && b.paymentStatus !== 'NotRequired' && <p className={`text-xs font-semibold ${b.paymentStatus === 'Paid' ? 'text-emerald-700' : 'text-amber-700'}`}>Payment {b.paymentStatus || 'Unpaid'}</p>}
    <Status s={b.status} /><div className="flex gap-2">{actions}{reload && b.status === 'Approved' && b.paymentStatus !== 'Paid' && <PayButton booking={b} reload={reload} />}</div></div>
    {review && b.status === 'Completed' && !b.reviewed && <ReviewForm b={b} done={reload} />}</div>;
}

export default function Dashboard() {
  const { state } = useLocation(); const [tab, setTab] = useState(state?.tab || 'rentals');
  const [data, setData] = useState({}); const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try { const [a, b, c] = await Promise.all([api.get('/bookings/mine'), api.get('/bookings/requests'), api.get('/equipment/mine')]); setData({ mine: a.data, req: b.data, list: c.data }); }
    catch (e) { toast.error(errMsg(e)); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const setStatus = async (id, status) => { try { await api.patch(`/bookings/${id}/status`, { status }); toast.success(`Booking ${status.toLowerCase()}`); load(); } catch (e) { toast.error(errMsg(e)); } };
  const del = async id => { if (!confirm('Delete this listing?')) return; try { await api.delete(`/equipment/${id}`); toast.success('Listing deleted'); load(); } catch (e) { toast.error(errMsg(e)); } };
  const { mine = [], req = [], list = [] } = data;
  const open = ['Pending', 'Approved'];
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><p className="section-kicker">Your RentEase account</p><h1 className="mt-1 text-3xl font-bold sm:text-4xl">Dashboard</h1><p className="mt-1 text-sm text-ink/55">Manage your rentals, listings, and account details.</p></div><Link to="/messages" className="btn btn-ghost"><span>Messages</span></Link></div>
      <div className="flex gap-1 overflow-x-auto rounded-xl border border-ink/[0.06] bg-mist/70 p-1">{tabs.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition ${tab === k ? 'bg-white text-lens-dark shadow-sm' : 'text-ink/60 hover:text-ink'}`}>{l}{k === 'requests' && req.filter(r => r.status === 'Pending').length > 0 && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">{req.filter(r => r.status === 'Pending').length}</span>}</button>)}</div>
      <div className="mt-6 space-y-3">{loading ? <Spinner /> : <>
        {tab === 'rentals' && (mine.filter(b => open.includes(b.status)).length ? mine.filter(b => open.includes(b.status)).map(b => <Row key={b._id} b={b} who={`Owner: ${b.owner?.name}`} reload={load} />) : <Empty title="No active rentals" hint="Find gear for your next shoot or project."><Link to="/explore" className="btn">Explore equipment</Link></Empty>)}
        {tab === 'listings' && <>
          <Link to="/list" className="btn inline-flex">Add equipment</Link>
          {list.length ? <div className="grid gap-3 md:grid-cols-2">{list.map(e => <div key={e._id} className="card flex gap-4 p-4"><img src={e.images[0]} alt="" className="h-20 w-24 rounded-lg object-cover" />
            <div className="flex-1"><p className="font-bold">{e.name}</p><p className="text-sm text-ink/60">{money(e.pricePerDay)}/day · {e.available ? 'Available' : 'Hidden'}</p>
              <div className="mt-2 flex gap-2"><Link to={`/list/${e._id}`} className="btn btn-ghost !px-3 !py-1.5 text-sm">Edit</Link><button onClick={() => del(e._id)} className="btn btn-ghost !px-3 !py-1.5 text-sm text-red-600">Delete</button></div></div></div>)}</div>
            : <Empty title="You haven't listed anything" hint="Idle gear can earn money. Add your first listing in a few minutes." />}</>}
        {tab === 'requests' && (req.filter(b => open.includes(b.status)).length ? req.filter(b => open.includes(b.status)).map(b => <Row key={b._id} b={b} who={`Renter: ${b.renter?.name} (${b.renter?.email})`}
          actions={b.status === 'Pending' ? <><button className="btn !py-1.5" onClick={() => setStatus(b._id, 'Approved')}>Accept</button><button className="btn btn-ghost !py-1.5" onClick={() => setStatus(b._id, 'Rejected')}>Reject</button></> : b.paymentStatus !== 'Unpaid' ? <button className="btn !py-1.5" onClick={() => setStatus(b._id, 'Completed')}>Mark returned</button> : <span className="self-center text-xs text-ink/55">Waiting for renter payment</span>} />) : <Empty title="No open requests" hint="New booking requests for your equipment show up here." />)}
        {tab === 'history' && (() => { const h = [...mine.filter(b => !open.includes(b.status)).map(b => ({ b, r: true })), ...req.filter(b => !open.includes(b.status)).map(b => ({ b, r: false }))];
          return h.length ? h.map(({ b, r }) => <Row key={b._id + r} b={b} who={r ? 'You rented' : `Renter: ${b.renter?.name}`} review={r} reload={load} />) : <Empty title="No history yet" hint="Completed and rejected bookings are kept here." />; })()}
        {tab === 'profile' && <Profile />}</>}</div>
    </div>);
}
function Profile() {
  const { user, setUser } = useAuth(); const [v, setV] = useState({ name: user.name, phone: user.phone || '', city: user.city || '', bio: user.bio || '' }); const [busy, setBusy] = useState(false);
  const b = k => ({ value: v[k], onChange: e => setV({ ...v, [k]: e.target.value }), className: 'input mt-1' });
  const save = async e => { e.preventDefault(); setBusy(true); try { setUser((await api.put('/auth/me', v)).data); toast.success('Profile saved'); } catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); } };
  return <form onSubmit={save} className="card max-w-lg space-y-4 p-6">
    <label className="block text-sm font-medium">Email<input className="input mt-1 bg-mist" value={user.email} disabled /></label>
    <label className="block text-sm font-medium">Name<input required {...b('name')} /></label><label className="block text-sm font-medium">Phone<input {...b('phone')} /></label>
    <label className="block text-sm font-medium">City<input {...b('city')} /></label><label className="block text-sm font-medium">About you<textarea rows={3} maxLength={300} {...b('bio')} /></label>
    <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></form>;
}

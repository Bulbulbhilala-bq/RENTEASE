import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { CATEGORIES, errMsg } from '../api';
import { Spinner } from '../ui';

const blank = { name: '', description: '', category: '', location: '', pricePerDay: '', securityDeposit: '', available: true };
export default function ListEquipment() {
  const { id } = useParams(); const nav = useNavigate();
  const [v, setV] = useState(blank); const [files, setFiles] = useState([]); const [busy, setBusy] = useState(false); const [ready, setReady] = useState(!id);
  useEffect(() => { if (id) api.get(`/equipment/${id}`).then(r => { setV(r.data.item); setReady(true); }).catch(e => { toast.error(errMsg(e)); nav('/dashboard'); }); }, [id]);
  if (!ready) return <Spinner />;
  const b = k => ({ value: v[k] ?? '', onChange: e => setV({ ...v, [k]: e.target.value }), className: 'input mt-1' });
  const submit = async e => {
    e.preventDefault();
    if (!id && !files.length) return toast.error('Add at least one photo');
    const fd = new FormData();
    ['name', 'description', 'category', 'location', 'pricePerDay', 'securityDeposit', 'available'].forEach(k => fd.append(k, v[k] ?? ''));
    files.forEach(f => fd.append('images', f));
    setBusy(true);
    try { await (id ? api.put(`/equipment/${id}`, fd) : api.post('/equipment', fd)); toast.success(id ? 'Listing saved' : 'Listing published'); nav('/dashboard', { state: { tab: 'listings' } }); }
    catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="card mx-auto my-10 max-w-3xl space-y-5 px-5 py-7 shadow-[0_12px_42px_rgba(18,32,43,.06)] sm:my-14 sm:p-9">
      <div className="mb-2 border-b border-ink/[0.07] pb-5"><p className="section-kicker">Your gear, shared locally</p><h1 className="mt-2 text-3xl font-bold">{id ? 'Edit your listing' : 'List your equipment'}</h1><p className="mt-2 max-w-xl text-ink/60">Add clear details and photos so renters know exactly what to expect.</p></div>
      <label className="block text-sm font-semibold">Equipment name<input required maxLength={100} placeholder="e.g. Sony Alpha A7 III" {...b('name')} /></label>
      <label className="block text-sm font-semibold">Description<textarea required rows={5} maxLength={2000} placeholder="Describe the condition, included accessories, and anything renters should know." {...b('description')} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">Category<select required {...b('category')}><option value="">Choose a category</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
        <label className="block text-sm font-semibold">Pickup location<input required placeholder="City or area" {...b('location')} /></label>
        <label className="block text-sm font-medium">Price per day (₹)<input type="number" required min="1" {...b('pricePerDay')} /></label>
        <label className="block text-sm font-medium">Security deposit (₹)<input type="number" min="0" {...b('securityDeposit')} /></label></div>
      <label className="block text-sm font-medium">Photos (up to 5, 5 MB each){id && ' – upload new ones to replace current photos'}
        <input type="file" accept="image/*" multiple className="input mt-2 cursor-pointer file:mr-3 file:rounded-lg file:border-0 file:bg-lens-soft file:px-3 file:py-2 file:text-sm file:font-semibold file:text-lens-dark" onChange={e => setFiles([...e.target.files].slice(0, 5))} /></label>
      {files.length > 0 && <div className="flex flex-wrap gap-2">{files.map(f => <img key={f.name} src={URL.createObjectURL(f)} alt={`Preview: ${f.name}`} className="h-20 w-24 rounded-xl border border-ink/10 object-cover" />)}</div>}
      <label className="flex items-center gap-3 rounded-xl border border-ink/10 bg-mist/50 p-4 text-sm font-semibold"><input type="checkbox" checked={v.available === true || v.available === 'true'} onChange={e => setV({ ...v, available: e.target.checked })} className="h-4 w-4 accent-[#0B7A75]" />Available for rent</label>
      <button className="btn w-full" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Publish listing'}</button>
    </form>);
}

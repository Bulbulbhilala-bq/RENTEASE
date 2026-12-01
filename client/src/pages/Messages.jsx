import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';
import { Empty, Spinner } from '../ui';

export default function Messages() {
  const { id } = useParams(); const { user } = useAuth();
  const [conversations, setConversations] = useState([]); const [thread, setThread] = useState(null);
  const [text, setText] = useState(''); const [loading, setLoading] = useState(true); const [busy, setBusy] = useState(false);
  const loadInbox = useCallback(async () => { try { setConversations((await api.get('/messages')).data); } catch (e) { toast.error(errMsg(e)); } finally { setLoading(false); } }, []);
  const loadThread = useCallback(async () => { if (!id) { setThread(null); return; } try { setThread((await api.get(`/messages/${id}`)).data); } catch (e) { toast.error(errMsg(e)); setThread(null); } }, [id]);
  useEffect(() => { loadInbox(); }, [loadInbox]);
  useEffect(() => { loadThread(); }, [loadThread]);
  useEffect(() => { const timer = setInterval(() => { loadInbox(); if (id) loadThread(); }, 5000); return () => clearInterval(timer); }, [id, loadInbox, loadThread]);
  const send = async e => { e.preventDefault(); if (!text.trim()) return; setBusy(true); try { await api.post(`/messages/${id}`, { text }); setText(''); await Promise.all([loadThread(), loadInbox()]); } catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); } };
  return <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="section-kicker">Stay in touch</p><h1 className="mt-1 text-3xl font-bold sm:text-4xl">Messages</h1><p className="mt-1 text-sm text-ink/55">Chat with equipment owners and renters.</p></div><Link to="/dashboard" className="btn btn-ghost">Dashboard</Link></div>
    <div className="grid min-h-[420px] gap-4 md:grid-cols-[280px_1fr]">
      <section className="card p-3"><h2 className="px-2 pb-2 font-semibold">Conversations</h2>{loading ? <Spinner /> : conversations.length ? <div className="space-y-1">{conversations.map(c => { const other = c.owner?._id === user?._id ? c.renter : c.owner; return <Link key={c._id} to={`/messages/${c._id}`} className={`block rounded-lg p-3 hover:bg-mist ${id === c._id ? 'bg-mist' : ''}`}><p className="font-semibold">{other?.name} · {c.equipment?.name}</p><p className="truncate text-sm text-ink/60">{c.lastMessage || 'Start the conversation'}</p></Link>; })}</div> : <Empty title="No messages yet" hint="Open a listing and choose Message owner." />}</section>
      <section className="card flex min-h-[420px] flex-col p-4">{!id ? <div className="m-auto text-center text-ink/60">Choose a conversation to view messages.</div> : !thread ? <Spinner /> : <>
        <header className="border-b pb-3"><p className="font-bold">{thread.conversation.equipment?.name}</p><p className="text-sm text-ink/60">{thread.conversation.owner?._id === user?._id ? thread.conversation.renter?.name : thread.conversation.owner?.name}</p></header>
        <div className="flex-1 space-y-3 overflow-y-auto py-4">{thread.messages.length ? thread.messages.map(m => <div key={m._id} className={`max-w-[85%] rounded-xl p-3 ${m.sender?._id === user?._id ? 'ml-auto bg-lens-soft' : 'bg-mist'}`}><p className="mb-1 text-xs font-semibold">{m.sender?.name}</p><p className="whitespace-pre-wrap break-words">{m.text}</p></div>) : <p className="text-center text-sm text-ink/50">Send a message to start chatting.</p>}</div>
        <form onSubmit={send} className="flex gap-2 border-t pt-3"><input className="input flex-1" maxLength={2000} value={text} onChange={e => setText(e.target.value)} placeholder="Write a message…" /><button className="btn" disabled={busy || !text.trim()}>{busy ? 'Sending…' : 'Send'}</button></form>
      </>}</section>
    </div>
  </div>;
}

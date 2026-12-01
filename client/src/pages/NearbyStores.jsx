import { useState } from 'react';
import { ArrowUpRight, ExternalLink, LocateFixed, MapPin, MapPinned, Navigation, Search, ShieldCheck, Store } from 'lucide-react';

export default function NearbyStores() {
  const [location, setLocation] = useState('');
  const [query, setQuery] = useState('');
  const [queryLabel, setQueryLabel] = useState('');
  const [error, setError] = useState('');

  const search = (value = location, label = value) => {
    const clean = value.trim();
    if (!clean) {
      setError('Enter a city or area to find nearby electronics stores.');
      return;
    }
    setError('');
    setQuery(clean);
    setQueryLabel(label.trim() || clean);
  };

  const useMyLocation = () => {
    setError('');
    if (!navigator.geolocation) {
      setError('Location is not available in this browser. Enter a city or area instead.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation('');
        search(`${coords.latitude},${coords.longitude}`, 'your current location');
      },
      () => setError('Could not get your location. Check your browser permission or enter a city or area.'),
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const mapSearch = encodeURIComponent(`electronics stores near ${query}`);
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${mapSearch}`;

  return (
    <div className="pb-14">
      <section className="relative isolate overflow-hidden bg-[#102d35] text-white">
        <div className="pointer-events-none absolute -right-24 -top-40 h-[34rem] w-[34rem] rounded-full border border-white/[0.08]" />
        <div className="pointer-events-none absolute -right-8 -top-24 h-[26rem] w-[26rem] rounded-full border border-white/[0.08]" />
        <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 sm:pb-28 sm:pt-16">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/80"><MapPinned size={14} />Local electronics directory</span>
            <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-5xl">Find your next device, <span className="text-[#83d4c9]">close to home.</span></h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-white/70 sm:text-lg">Discover electronics shops around your neighborhood with Google Maps. Search any area or use your current location.</p>
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-0 right-[12%] hidden h-36 w-36 items-center justify-center rounded-full bg-[#83d4c9]/10 md:flex"><MapPin size={56} className="text-[#83d4c9]" /></div>
      </section>

      <div className="mx-auto -mt-12 max-w-7xl px-4 sm:px-6">
        <form onSubmit={e => { e.preventDefault(); search(); }} className="relative z-10 rounded-2xl border border-ink/[0.07] bg-white p-4 shadow-[0_18px_55px_rgba(18,32,43,.12)] sm:p-5">
          <label className="mb-2 block text-sm font-semibold text-ink">Where should we look?</label>
          <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto]">
            <label className="relative min-w-0">
              <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-lens" />
              <input className="input h-12 pl-11" value={location} onChange={e => setLocation(e.target.value)} placeholder="City, neighborhood, or postal code" aria-label="Search location" />
            </label>
            <button type="submit" className="btn h-12 px-6"><Search size={17} />Search stores</button>
            <button type="button" onClick={useMyLocation} className="btn btn-ghost h-12"><LocateFixed size={17} />Use my location</button>
          </div>
          {error && <p role="alert" className="mt-3 text-sm font-medium text-red-700">{error}</p>}
          <p className="mt-3 flex items-center gap-1.5 text-xs text-ink/50"><ShieldCheck size={14} />Your location is only used when you choose to share it.</p>
        </form>
      </div>

      {query ? (
        <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6" aria-label={`Google Maps search for electronics stores near ${queryLabel}`}>
          <div className="overflow-hidden rounded-2xl border border-ink/[0.08] bg-white shadow-[0_8px_30px_rgba(18,32,43,.05)]">
            <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-7">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-lens-soft text-lens-dark"><Store size={23} /></span>
                <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-lens">Your search is ready</p><h2 className="mt-1 text-xl font-bold sm:text-2xl">Electronics stores near {queryLabel}</h2><p className="mt-1 text-sm text-ink/55">See store locations, directions, and details on Google Maps.</p></div>
              </div>
              <a className="btn shrink-0" href={mapsLink} target="_blank" rel="noopener noreferrer">Open Google Maps <ArrowUpRight size={17} /></a>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-ink/[0.07] bg-[#fafcfb] px-5 py-3.5 text-xs font-medium text-ink/55 sm:px-7"><span className="inline-flex items-center gap-1.5"><MapPin size={14} className="text-lens" />Search area: {queryLabel}</span><span className="inline-flex items-center gap-1.5"><ExternalLink size={13} />Opens Google Maps in a new tab</span></div>
          </div>
        </section>
      ) : (
        <div className="mx-auto mt-8 grid max-w-7xl gap-4 px-4 sm:grid-cols-3 sm:px-6">
          {[[Search, 'Search any area', 'Enter a city, neighborhood, or postal code.'], [MapPin, 'Find nearby shops', 'See electronics stores around the place you choose.'], [Navigation, 'Get directions', 'Open Google Maps to check routes and store details.']].map(([Icon, title, body], i) => <article key={title} className="rounded-2xl border border-ink/[0.07] bg-white p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lens-soft text-lens-dark"><Icon size={19} /></span><p className="mt-4 text-xs font-bold uppercase tracking-[0.14em] text-ink/40">0{i + 1}</p><h2 className="mt-1 font-bold">{title}</h2><p className="mt-1 text-sm leading-6 text-ink/55">{body}</p></article>)}
        </div>
      )}
    </div>
  );
}

'use client';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

const API = ['https:', '', 'graphql.anilist.co'].join('/');
const GENRES = [
  { id: '', name: 'In Tendenza' },
  { id: 'Action', name: 'Azione' },
  { id: 'Adventure', name: 'Avventura' },
  { id: 'Fantasy', name: 'Fantasy' },
  { id: 'Romance', name: 'Romantico' },
  { id: 'Sci-Fi', name: 'Sci-Fi' },
  { id: 'Sports', name: 'Sport' },
];

function Catalogo() {
  const sp = useSearchParams();
  const query = sp.get('q') || '';
  const genre = sp.get('genre') || '';
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<'IT' | 'EN'>('IT');
  const [heroIt, setHeroIt] = useState('');

  useEffect(() => {
    setLoading(true);
    const q = `query ($s: String, $g: String) {
      Page(page: 1, perPage: 20) {
        media(type: ANIME, sort: TRENDING_DESC, search: $s, genre: $g, isAdult: false) {
          id title { romaji english } description(asHtml: false)
          bannerImage coverImage { extraLarge } averageScore episodes format genres
        }
      }
    }`;
    const vars: any = {};
    if (query) vars.s = query;
    if (genre) vars.g = genre;

    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: q, variables: vars }),
    })
      .then((r) => r.json())
      .then((j) => {
        const items = j.data?.Page?.media || [];
        setList(items);
        setLoading(false);
        if (items[0]?.description) {
          const clean = items[0].description.replace(/<[^>]*>?/gm, '').slice(0, 350);
          const tr = ['https:', '', 'api.mymemory.translated.net', 'get'].join('/');
          fetch(`${tr}?q=${encodeURIComponent(clean)}&langpair=en|it`)
            .then((r) => r.json())
            .then((d) => { if (d.responseData?.translatedText) setHeroIt(d.responseData.translatedText); })
            .catch(() => {});
        }
      })
      .catch(() => setLoading(false));
  }, [query, genre]);

  const top = list[0];
  const rawDesc = (top?.description || '').replace(/<[^>]*>?/gm, '');

  return (
    <div className="min-h-screen bg-[#07080c] text-gray-100 font-sans">
      <header className="sticky top-0 z-50 bg-[#07080c]/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center font-black text-white text-sm shadow-lg shadow-violet-600/30">AV</span>
            <span className="text-xl font-black tracking-tight">ANIME<span className="text-violet-400">VISION</span></span>
          </Link>
          <div className="flex items-center gap-2.5 flex-1 max-w-md justify-end">
            <form action="/" method="GET" className="relative w-full">
              <input type="text" name="q" defaultValue={query} placeholder={lang === 'IT' ? 'Cerca anime...' : 'Search...'} className="w-full pl-4 pr-16 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500" />
              <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-bold">{lang === 'IT' ? 'Cerca' : 'Go'}</button>
            </form>
            <button onClick={() => setLang(lang === 'IT' ? 'EN' : 'IT')} className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-violet-300 shrink-0">🌐 {lang}</button>
          </div>
        </div>
      </header>

      {!loading && !query && !genre && top && (
        <section className="relative w-full h-[460px] overflow-hidden">
          <img src={top.bannerImage || top.coverImage?.extraLarge} alt="" className="w-full h-full object-cover opacity-45 scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07080c] via-[#07080c]/55 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07080c] via-[#07080c]/80 to-transparent" />
          <div className="relative max-w-7xl mx-auto px-4 h-full flex flex-col justify-end pb-10">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="px-3 py-1 text-xs font-bold uppercase bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-full">🔥 In Tendenza</span>
              {top.genres?.slice(0, 3).map((g: string) => (<span key={g} className="px-2.5 py-1 text-xs bg-white/10 backdrop-blur rounded-full">{g}</span>))}
            </div>
            <h1 className="text-3xl md:text-5xl font-black max-w-2xl mb-3">{top.title?.english || top.title?.romaji}</h1>
            <p className="text-gray-300 text-sm max-w-xl line-clamp-2 mb-5">{lang === 'IT' && heroIt ? heroIt : rawDesc}</p>
            <div className="flex items-center gap-3">
              <Link href={`/anime/${top.id}`} className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 font-bold text-sm shadow-xl shadow-violet-600/25">▶ {lang === 'IT' ? 'Guarda Trailer e Scheda' : 'Watch Trailer'}</Link>
              {top.averageScore && <span className="px-4 py-3 rounded-xl bg-white/10 backdrop-blur text-sm font-bold text-amber-400">★ {(top.averageScore / 10).toFixed(1)}</span>}
            </div>
          </div>
        </section>
      )}

      <div className="max-w-7xl mx-auto px-4 pt-6 flex gap-2 overflow-x-auto pb-2">
        {GENRES.map((g) => (
          <Link key={g.name} href={g.id ? `/?genre=${g.id}` : '/'} className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${genre === g.id && !query ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'}`}>{g.name}</Link>
        ))}
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2.5">
          <span className="w-1.5 h-6 bg-gradient-to-b from-violet-500 to-fuchsia-500 rounded-full" />
          {query ? `Risultati per "${query}"` : genre ? GENRES.find((g) => g.id === genre)?.name : 'Catalogo Popolare'}
        </h2>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {[...Array(10)].map((_, i) => <div key={i} className="aspect-[2/3] bg-white/5 rounded-2xl animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {list.map((a) => (
              <Link key={a.id} href={`/anime/${a.id}`} className="group bg-[#0e1017] rounded-2xl overflow-hidden border border-white/10 hover:border-violet-500/60 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-violet-600/20">
                <div className="relative aspect-[2/3] overflow-hidden">
                  <img src={a.coverImage?.extraLarge} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e1017] via-transparent to-transparent opacity-90" />
                  <span className="absolute top-2.5 left-2.5 bg-black/70 backdrop-blur text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">{a.format || 'TV'}</span>
                  {a.averageScore && <span className="absolute top-2.5 right-2.5 bg-violet-600/90 text-xs font-bold px-2 py-0.5 rounded-md">★ {(a.averageScore / 10).toFixed(1)}</span>}
                </div>
                <div className="p-3.5">
                  <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-violet-400 transition-colors">{a.title?.english || a.title?.romaji}</h3>
                  <div className="flex justify-between text-[11px] text-gray-500 mt-2">
                    <span>{a.episodes ? `${a.episodes} Ep` : 'In corso'}</span>
                    <span className="text-violet-400/80">Trailer • {lang}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function Home() {
  return <Suspense fallback={<div className="min-h-screen bg-[#07080c] text-white p-8">Caricamento...</div>}><Catalogo /></Suspense>;
}

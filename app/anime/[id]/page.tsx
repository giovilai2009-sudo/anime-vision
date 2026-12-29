'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

const API = ['https:', '', 'graphql.anilist.co'].join('/');
const YT = ['https:', '', 'https://youtube.com', 'embed', ''].join('/');

export default function AnimePage() {
  const params = useParams();
  const id = Number(params?.id);
  const [anime, setAnime] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [plotIt, setPlotIt] = useState('');
  const [isIt, setIsIt] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    const q = `query ($id: Int) {
      Media(id: $id, type: ANIME) {
        id title { romaji english } description(asHtml: false) coverImage { extraLarge }
        trailer { id site } genres averageScore episodes status seasonYear
        recommendations(perPage: 5, sort: RATING_DESC) {
          nodes { mediaRecommendation { id title { romaji english } coverImage { extraLarge } } }
        }
      }
    }`;
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: q, variables: { id } }),
    })
      .then((r) => r.json())
      .then((j) => {
        const m = j.data?.Media || null;
        setAnime(m);
        setLoading(false);
        if (m?.description) {
          const clean = m.description.replace(/<[^>]*>?/gm, '').slice(0, 850);
          const tr = ['https:', '', 'api.mymemory.translated.net', 'get'].join('/');
          fetch(`${tr}?q=${encodeURIComponent(clean)}&langpair=en|it`)
            .then((r) => r.json())
            .then((d) => { if (d.responseData?.translatedText) setPlotIt(d.responseData.translatedText); })
            .catch(() => {});
        }
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen bg-[#07080c] text-white flex items-center justify-center"><div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!anime) return <div className="min-h-screen bg-[#07080c] text-white p-8">Anime non trovato.</div>;

  const title = anime.title?.english || anime.title?.romaji;
  const orig = (anime.description || 'Nessuna trama disponibile.').replace(/<[^>]*>?/gm, '');
  const recs = anime.recommendations?.nodes?.map((n: any) => n.mediaRecommendation).filter(Boolean) || [];

  return (
    <div className="min-h-screen bg-[#07080c] text-gray-100 font-sans">
      <header className="sticky top-0 z-50 bg-[#07080c]/80 backdrop-blur-xl border-b border-white/10 px-4 h-16 flex items-center">
        <div className="max-w-6xl mx-auto w-full flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center font-black text-white text-sm">AV</span>
            <span className="text-xl font-black tracking-tight">ANIME<span className="text-violet-400">VISION</span></span>
          </Link>
          <Link href="/" className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold">← Torna al catalogo</Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl md:text-4xl font-black mb-6">{title}</h1>
        <div className="mb-6 rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl">
          {anime.trailer?.site === 'youtube' && anime.trailer?.id ? (
            <div className="aspect-video w-full"><iframe src={`${YT}${anime.trailer.id}`} title={title} className="w-full h-full" allowFullScreen /></div>
          ) : (
            <div className="aspect-video w-full bg-[#0e1017] flex flex-col items-center justify-center text-gray-400 p-6 text-center">
              <p className="text-lg font-bold text-white mb-1">Trailer ufficiale non ancora disponibile</p>
              <p className="text-sm">Consulta la scheda informativa e i link ufficiali qui sotto.</p>
            </div>
          )}
        </div>

        <div className="mb-8 bg-[#0e1017] p-4 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs sm:text-sm font-semibold text-gray-300">Guarda gli episodi completi (Legale):</span>
          <div className="flex flex-wrap gap-2">
            <a href={`https://crunchyroll.com{encodeURIComponent(title)}`} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-xs font-bold">Crunchyroll</a>
            <a href={`https://netflix.com{encodeURIComponent(title)}`} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-bold">Netflix</a>
            <a href={`https://primevideo.com{encodeURIComponent(title)}`} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-bold">Prime Video</a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 bg-[#0e1017] p-6 rounded-2xl border border-white/10 mb-12">
          <div><img src={anime.coverImage?.extraLarge} alt={title} className="w-full rounded-xl shadow-xl" /></div>
          <div className="md:col-span-3 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex flex-wrap gap-2">
                {anime.genres?.map((g: string) => (<Link key={g} href={`/?genre=${encodeURIComponent(g)}`} className="bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/20 text-violet-300 text-xs font-semibold px-3 py-1 rounded-full">{g}</Link>))}
              </div>
              <button onClick={() => setIsIt(!isIt)} className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-violet-300">
                {isIt ? '🌐 Mostra originale (EN)' : '🌐 Traduci in Italiano (IT)'}
              </button>
            </div>
            <p className="text-gray-300 text-sm md:text-base leading-relaxed">{isIt && plotIt ? plotIt : orig}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10 text-sm">
              <div><span className="block text-gray-500 text-xs">Valutazione</span><span className="font-bold text-amber-400">★ {anime.averageScore ? (anime.averageScore / 10).toFixed(1) : 'N/D'}</span></div>
              <div><span className="block text-gray-500 text-xs">Episodi</span><span className="font-bold">{anime.episodes || 'In corso'}</span></div>
              <div><span className="block text-gray-500 text-xs">Stato</span><span className="font-bold">{anime.status}</span></div>
              <div><span className="block text-gray-500 text-xs">Anno</span><span className="font-bold">{anime.seasonYear || 'N/D'}</span></div>
            </div>
          </div>
        </div>

        {recs.length > 0 && (
          <section>
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><span className="w-1.5 h-5 bg-gradient-to-b from-violet-500 to-fuchsia-500 rounded-full" />Potrebbe piacerti anche</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {recs.map((r: any) => (
                <Link key={r.id} href={`/anime/${r.id}`} className="group bg-[#0e1017] rounded-2xl overflow-hidden border border-white/10 hover:border-violet-500/50 transition">
                  <div className="aspect-[2/3] overflow-hidden"><img src={r.coverImage?.extraLarge} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" /></div>
                  <div className="p-2.5"><h3 className="text-xs font-semibold line-clamp-2 group-hover:text-violet-400">{r.title?.english || r.title?.romaji}</h3></div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

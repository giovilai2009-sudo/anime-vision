'use client';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

const API = 'https://' + 'api.jikan.moe/v4';

const GENRES = [
  { id: '', name: 'Tutti i Popolari' },
  { id: '1', name: 'Azione' },
  { id: '2', name: 'Avventura' },
  { id: '10', name: 'Fantasy' },
  { id: '22', name: 'Romantico' },
  { id: '24', name: 'Sci-Fi' },
  { id: '30', name: 'Sport' },
];

function CatalogoContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const genre = searchParams.get('genre') || '';
  const [animeList, setAnimeList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    let url = `${API}/top/anime?filter=airing&limit=20`;
    if (query) url = `${API}/anime?q=${encodeURIComponent(query)}&order_by=popularity&limit=20`;
    else if (genre) url = `${API}/anime?genres=${genre}&order_by=score&sort=desc&limit=20`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => { setAnimeList(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [query, genre]);

  const featured = animeList[0];

  return (
    <div className="min-h-screen bg-[#0a0c10] text-gray-100 font-sans">
      <header className="sticky top-0 z-50 bg-[#0a0c10]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 text-2xl font-black tracking-tight">
            <span className="bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent">ANIME</span>
            <span className="text-white">VISION</span>
          </Link>
          <form action="/" method="GET" className="relative w-full max-w-md">
            <input type="text" name="q" defaultValue={query} placeholder="Cerca titolo, saga..." className="w-full pl-4 pr-16 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 transition" />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-xs font-bold">CERCA</button>
          </form>
        </div>
      </header>

      {!loading && !query && !genre && featured && (
        <section className="relative w-full h-[420px] md:h-[480px] overflow-hidden border-b border-white/10">
          <img src={featured.trailer?.images?.maximum_image_url || featured.images?.jpg?.large_image_url} alt={featured.title} className="w-full h-full object-cover opacity-40 scale-105 blur-[1px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c10] via-[#0a0c10]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0c10] via-[#0a0c10]/70 to-transparent" />
          <div className="relative max-w-7xl mx-auto px-4 h-full flex flex-col justify-end pb-12">
            <span className="inline-block w-fit px-3 py-1 mb-3 text-xs font-bold uppercase tracking-wider bg-violet-600 rounded-md">In Tendenza Ora</span>
            <h1 className="text-3xl md:text-5xl font-extrabold max-w-2xl leading-tight mb-3">{featured.title}</h1>
            <p className="text-gray-300 text-sm md:text-base max-w-xl line-clamp-2 mb-6">{featured.synopsis}</p>
            <div className="flex items-center gap-4">
              <Link href={`/anime/${featured.mal_id}`} className="px-6 py-3 rounded-lg bg-violet-600 hover:bg-violet-500 font-bold text-sm transition shadow-lg shadow-violet-600/30">▶ Guarda Trailer e Scheda</Link>
              {featured.score && <span className="px-3 py-2 rounded-lg bg-white/10 text-sm font-semibold">★ {featured.score}</span>}
            </div>
          </div>
        </section>
      )}

      <div className="max-w-7xl mx-auto px-4 pt-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {GENRES.map((g) => {
            const isActive = genre === g.id && !query;
            return (
              <Link key={g.name} href={g.id ? `/?genre=${g.id}` : '/'} className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${isActive ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30' : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white'}`}>
                {g.name}
              </Link>
            );
          })}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-violet-500 rounded-full inline-block" />
          {query ? `Risultati per "${query}"` : genre ? `Migliori Anime: ${GENRES.find((g) => g.id === genre)?.name}` : 'Catalogo Aggiornato'}
        </h2>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {[...Array(10)].map((_, i) => <div key={i} className="aspect-[2/3] bg-white/5 rounded-xl animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {animeList.map((anime) => (
              <Link key={anime.mal_id} href={`/anime/${anime.mal_id}`} className="group relative bg-[#12151e] rounded-xl overflow-hidden border border-white/5 hover:border-violet-500/50 transition-all duration-300 hover:-translate-y-1 shadow-lg">
                <div className="relative aspect-[2/3] overflow-hidden">
                  <img src={anime.images?.jpg?.large_image_url} alt={anime.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#12151e] via-transparent to-transparent opacity-80" />
                  <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm text-[10px] font-bold px-2 py-0.5 rounded uppercase">{anime.type || 'TV'}</div>
                  {anime.score && <div className="absolute top-2 right-2 bg-violet-600 text-xs font-bold px-2 py-0.5 rounded">★ {anime.score}</div>}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                    <span className="w-12 h-12 rounded-full bg-violet-600 flex items-center justify-center text-lg shadow-xl">▶</span>
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-violet-400 transition-colors">{anime.title}</h3>
                  <p className="text-xs text-gray-400 mt-1.5">{anime.episodes ? `${anime.episodes} Episodi` : 'In corso'}</p>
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
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0c10] text-white p-8">Caricamento...</div>}>
      <CatalogoContent />
    </Suspense>
  );
}
EOF~

ù



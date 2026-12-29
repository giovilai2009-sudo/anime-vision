'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function AnimePage() {
  const params = useParams();
  const id = Number(params?.id);
  const [anime, setAnime] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    const gqlQuery = `
      query ($id: Int) {
        Media(id: $id, type: ANIME) {
          id
          title { romaji english }
          description
          coverImage { extraLarge }
          trailer { id site }
          genres
          averageScore
          episodes
          status
          seasonYear
          recommendations(perPage: 5, sort: RATING_DESC) {
            nodes {
              mediaRecommendation {
                id
                title { romaji english }
                coverImage { extraLarge }
              }
            }
          }
        }
      }
    `;

    fetch('https://' + 'graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: gqlQuery, variables: { id } }),
    })
      .then((r) => r.json())
      .then((json) => {
        setAnime(json.data?.Media || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0c10] text-white flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!anime) {
    return <div className="min-h-screen bg-[#0a0c10] text-white p-8">Anime non trovato.</div>;
  }

  const recs = anime.recommendations?.nodes?.map((n: any) => n.mediaRecommendation).filter(Boolean) || [];

  return (
    <div className="min-h-screen bg-[#0a0c10] text-gray-100">
      <header className="bg-[#0a0c10]/90 backdrop-blur-md border-b border-white/10 px-4 h-16 flex items-center">
        <div className="max-w-6xl mx-auto w-full flex justify-between items-center">
          <Link href="/" className="text-2xl font-black tracking-tight">
            <span className="bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent">ANIME</span>
            <span className="text-white">VISION</span>
          </Link>
          <Link href="/" className="px-4 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-semibold transition">
            ← Torna al catalogo
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl md:text-4xl font-extrabold mb-6">
          {anime.title?.english || anime.title?.romaji}
        </h1>

        <div className="mb-8 rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl">
          {anime.trailer?.site === 'youtube' && anime.trailer?.id ? (
            <div className="aspect-video w-full">
              <iframe
                src={`https://youtube.com{anime.trailer.id}`}
                title={anime.title?.romaji}
                className="w-full h-full"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="aspect-video w-full bg-[#12151e] flex flex-col items-center justify-center text-gray-400 p-6 text-center">
              <p className="text-lg font-semibold text-white mb-1">Trailer non ancora disponibile</p>
              <p className="text-sm">Consulta la scheda informativa qui sotto.</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 bg-[#12151e] p-6 rounded-2xl border border-white/10 mb-12">
          <div>
            <img src={anime.coverImage?.extraLarge} alt={anime.title?.romaji} className="w-full rounded-xl shadow-lg" />
          </div>
          <div className="md:col-span-3 space-y-4">
            <div className="flex flex-wrap gap-2">
              {anime.genres?.map((g: string) => (
                <Link
                  key={g}
                  href={`/?genre=${encodeURIComponent(g)}`}
                  className="bg-violet-600/20 hover:bg-violet-600/40 text-violet-300 text-xs font-semibold px-3 py-1 rounded-full transition"
                >
                  {g}
                </Link>
              ))}
            </div>
            <p
              className="text-gray-300 text-sm md:text-base leading-relaxed"
              dangerouslySetInnerHTML={{ __html: anime.description || 'Nessuna trama disponibile.' }}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10 text-sm">
              <div>
                <span className="block text-gray-400 text-xs">Valutazione</span>
                <span className="font-bold text-violet-400">
                  ★ {anime.averageScore ? (anime.averageScore / 10).toFixed(1) : 'N/D'}
                </span>
              </div>
              <div>
                <span className="block text-gray-400 text-xs">Episodi</span>
                <span className="font-bold">{anime.episodes || 'In corso'}</span>
              </div>
              <div>
                <span className="block text-gray-400 text-xs">Stato</span>
                <span className="font-bold">{anime.status}</span>
              </div>
              <div>
                <span className="block text-gray-400 text-xs">Anno</span>
                <span className="font-bold">{anime.seasonYear || 'N/D'}</span>
              </div>
            </div>
          </div>
        </div>

        {recs.length > 0 && (
          <section>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-violet-500 rounded-full inline-block" />
              Potrebbe piacerti anche
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {recs.map((rec: any) => (
                <Link
                  key={rec.id}
                  href={`/anime/${rec.id}`}
                  className="group bg-[#12151e] rounded-xl overflow-hidden border border-white/5 hover:border-violet-500/50 transition"
                >
                  <div className="aspect-[2/3] overflow-hidden">
                    <img
                      src={rec.coverImage?.extraLarge}
                      alt={rec.title?.romaji}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="p-2.5">
                    <h3 className="text-xs font-semibold line-clamp-2 group-hover:text-violet-400">
                      {rec.title?.english || rec.title?.romaji}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

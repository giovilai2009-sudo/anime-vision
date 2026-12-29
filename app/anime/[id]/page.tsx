"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const API = ["https:", "", "graphql.anilist.co"].join("/");
const YT_WATCH = "https://www.youtube.com/watch?v=";

export default function AnimePage() {
  const params = useParams();
  const id = Number(params?.id);
  const [anime, setAnime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [plotIt, setPlotIt] = useState("");
  const [isIt, setIsIt] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    const q = `query ($id: Int) {
      Media(id: $id, type: ANIME) {
        id title { romaji english } description(asHtml: false)
        bannerImage coverImage { extraLarge }
        trailer { id site } genres averageScore episodes status seasonYear
        recommendations(perPage: 5, sort: RATING_DESC) {
          nodes { mediaRecommendation { id title { romaji english } coverImage { extraLarge } } }
        }
      }
    }`;
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: q, variables: { id } }),
    })
      .then((r) => r.json())
      .then((j) => {
        const m = j.data?.Media || null;
        setAnime(m);
        setLoading(false);
        if (m?.description) {
          const clean = m.description.replace(/<[^>]*>?/gm, "").slice(0, 850);
          const tr = ["https:", "", "api.mymemory.translated.net", "get"].join("/");
          fetch(`${tr}?q=${encodeURIComponent(clean)}&langpair=en|it`)
            .then((r) => r.json())
            .then((d) => { if (d.responseData?.translatedText) setPlotIt(d.responseData.translatedText); })
            .catch(() => {});
        }
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", fontWeight: 700 }}>Caricamento anime...</div>;
  if (!anime) return <div style={{ padding: 40 }}>Anime non trovato.</div>;

  const title = anime.title?.english || anime.title?.romaji;
  const orig = (anime.description || "Nessuna trama disponibile.").replace(/<[^>]*>?/gm, "");
  const recs = anime.recommendations?.nodes?.map((n) => n.mediaRecommendation).filter(Boolean) || [];
  const bigBanner = anime.bannerImage || anime.coverImage?.extraLarge;
  const ytLink = anime.trailer?.site === "youtube" && anime.trailer?.id ? YT_WATCH + anime.trailer.id : "https://www.youtube.com/results?search_query=" + encodeURIComponent(title + " official trailer");

  return (
    <div>
      <header>
        <div>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 900, fontSize: "1.3rem" }}>
            <span style={{ background: "linear-gradient(135deg,#8b5cf6,#d946ef)", padding: "4px 10px", borderRadius: 10 }}>AV</span>
            <span>ANIME<span style={{ color: "#a78bfa" }}>VISION</span></span>
          </Link>
          <Link href="/" style={{ padding: "8px 16px", borderRadius: 12, background: "rgba(255,255,255,0.08)", fontSize: "0.85rem", fontWeight: 600 }}>← Torna al catalogo</Link>
        </div>
      </header>

      <div className="hero-detail">
        <img src={bigBanner} alt={title} className="hero-detail-bg" />
        <div className="hero-detail-overlay" />
        <div className="hero-detail-content">
          <img src={anime.coverImage?.extraLarge} alt={title} className="hero-poster" />
          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
              {anime.genres?.map((g) => (
                <Link key={g} href={`/?genre=${encodeURIComponent(g)}`} style={{ background: "rgba(139,92,246,0.28)", border: "1px solid rgba(167,139,250,0.4)", padding: "4px 12px", borderRadius: 99, fontSize: "0.75rem", fontWeight: 700 }}>{g}</Link>
              ))}
            </div>
            <h1 style={{ fontSize: "2.3rem", fontWeight: 900, lineHeight: 1.15, marginBottom: 12 }}>{title}</h1>
            <div style={{ display: "flex", gap: 16, fontSize: "0.9rem", color: "#d1d5db", fontWeight: 600, marginBottom: 18 }}>
              <span style={{ color: "#fbbf24" }}>★ {anime.averageScore ? (anime.averageScore / 10).toFixed(1) : "N/D"}</span>
              <span>• {anime.episodes ? `${anime.episodes} Episodi` : "In corso"}</span>
              <span>• {anime.seasonYear || "Nuovo"}</span>
            </div>
            <a href={ytLink} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 24px", borderRadius: 14, background: "linear-gradient(135deg, #7c3aed, #db2777)", fontWeight: 800, fontSize: "0.95rem", boxShadow: "0 10px 25px rgba(139,92,246,0.45)" }}>
              ▶ Guarda Trailer Ufficiale su YouTube
            </a>
          </div>
        </div>
      </div>

      <main style={{ maxWidth: 1150 }}>
        <div className="detail-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
            <h2 style={{ margin: 0 }}>Trama</h2>
            <button onClick={() => setIsIt(!isIt)} style={{ padding: "8px 14px", borderRadius: 10, background: "rgba(139,92,246,0.2)", border: "1px solid rgba(139,92,246,0.4)", color: "#c4b5fd", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer" }}>
              {isIt ? "🌐 Mostra originale (EN)" : "🌐 Traduci in Italiano (IT)"}
            </button>
          </div>
          <p style={{ color: "#d1d5db", lineHeight: 1.7, fontSize: "1rem" }}>{isIt && plotIt ? plotIt : orig}</p>

          <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <p style={{ fontSize: "0.85rem", color: "#9ca3af", marginBottom: 6 }}>Guarda gli episodi completi sulle piattaforme ufficiali:</p>
            <a href={"https://www.crunchyroll.com/search?q=" + encodeURIComponent(title)} target="_blank" rel="noreferrer" className="btn-platform" style={{ background: "#ea580c" }}>Crunchyroll</a>
            <a href={"https://www.netflix.com/search?q=" + encodeURIComponent(title)} target="_blank" rel="noreferrer" className="btn-platform" style={{ background: "#dc2626" }}>Netflix</a>
            <a href={"https://www.primevideo.com/search?phrase=" + encodeURIComponent(title)} target="_blank" rel="noreferrer" className="btn-platform" style={{ background: "#0284c7" }}>Prime Video</a>
          </div>
        </div>

        {recs.length > 0 && (
          <section>
            <h2>Potrebbe piacerti anche</h2>
            <div className="grid">
              {recs.map((r) => (
                <Link key={r.id} href={`/anime/${r.id}`}>
                  <img src={r.coverImage?.extraLarge} alt="" />
                  <div>
                    <h3>{r.title?.english || r.title?.romaji}</h3>
                    <div><span>Scopri scheda</span><span>→</span></div>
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
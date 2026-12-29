"use client";
import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const API = ["https:", "", "graphql.anilist.co"].join("/");
const GENRES = [
  { id: "", name: "In Tendenza" },
  { id: "FAV", name: "♥ I Miei Preferiti" },
  { id: "Action", name: "Azione" },
  { id: "Adventure", name: "Avventura" },
  { id: "Fantasy", name: "Fantasy" },
  { id: "Romance", name: "Romantico" },
  { id: "Sci-Fi", name: "Sci-Fi" },
  { id: "Sports", name: "Sport" },
];

function Catalogo() {
  const sp = useSearchParams();
  const query = sp.get("q") || "";
  const genre = sp.get("genre") || "";
  const [list, setList] = useState([]);
  const [favs, setFavs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState("IT");
  const [heroIt, setHeroIt] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("anime_favs") || "[]");
      setFavs(saved);
    } catch {}
  }, []);

  const toggleFav = (e, anime) => {
    e.preventDefault();
    e.stopPropagation();
    const exists = favs.some((f) => f.id === anime.id);
    const updated = exists ? favs.filter((f) => f.id !== anime.id) : [anime, ...favs];
    setFavs(updated);
    localStorage.setItem("anime_favs", JSON.stringify(updated));
  };

  useEffect(() => {
    if (genre === "FAV") {
      setLoading(false);
      return;
    }
    setLoading(true);
    const q = `query ($s: String, $g: String) {
      Page(page: 1, perPage: 20) {
        media(type: ANIME, sort: TRENDING_DESC, search: $s, genre: $g, isAdult: false) {
          id title { romaji english } description(asHtml: false)
          bannerImage coverImage { extraLarge } averageScore episodes format genres
        }
      }
    }`;
    const vars = {};
    if (query) vars.s = query;
    if (genre) vars.g = genre;

    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: q, variables: vars }),
    })
      .then((r) => r.json())
      .then((j) => {
        const items = j.data?.Page?.media || [];
        setList(items);
        setLoading(false);
        if (items[0]?.description) {
          const clean = items[0].description.replace(/<[^>]*>?/gm, "").slice(0, 350);
          const tr = ["https:", "", "api.mymemory.translated.net", "get"].join("/");
          fetch(`${tr}?q=${encodeURIComponent(clean)}&langpair=en|it`)
            .then((r) => r.json())
            .then((d) => { if (d.responseData?.translatedText) setHeroIt(d.responseData.translatedText); })
            .catch(() => {});
        }
      })
      .catch(() => setLoading(false));
  }, [query, genre]);

  const displayedList = genre === "FAV" ? favs : list;
  const top = list[0];
  const rawDesc = (top?.description || "").replace(/<[^>]*>?/gm, "");

  return (
    <div className="min-h-screen bg-[#06070b] text-gray-100 font-sans">
      <header>
        <div>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 900, fontSize: "1.3rem" }}>
            <span style={{ background: "linear-gradient(135deg,#8b5cf6,#d946ef)", padding: "4px 10px", borderRadius: 10 }}>AV</span>
            <span>ANIME<span style={{ color: "#a78bfa" }}>VISION</span></span>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, maxWidth: 460, justifyContent: "flex-end" }}>
            <form action="/" method="GET">
              <input type="text" name="q" defaultValue={query} placeholder={lang === "IT" ? "Cerca anime..." : "Search..."} />
              <button type="submit">{lang === "IT" ? "Cerca" : "Go"}</button>
            </form>
            <button onClick={() => setLang(lang === "IT" ? "EN" : "IT")} style={{ padding: "10px 14px", borderRadius: 12, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", color: "#c4b5fd", fontWeight: 700, cursor: "pointer" }}>
              🌐 {lang}
            </button>
          </div>
        </div>
      </header>

      {!loading && !query && !genre && top && (
        <section className="relative">
          <img src={top.bannerImage || top.coverImage?.extraLarge} alt="" />
          <div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
              <span style={{ background: "linear-gradient(135deg,#8b5cf6,#d946ef)", padding: "4px 12px", borderRadius: 99, fontSize: "0.75rem", fontWeight: 800 }}>🔥 IN TENDENZA</span>
              {top.genres?.slice(0, 3).map((g) => (<span key={g} style={{ background: "rgba(255,255,255,0.12)", padding: "4px 12px", borderRadius: 99, fontSize: "0.75rem" }}>{g}</span>))}
            </div>
            <h1>{top.title?.english || top.title?.romaji}</h1>
            <p>{lang === "IT" && heroIt ? heroIt : rawDesc}</p>
            <div>
              <Link href={`/anime/${top.id}`}>▶ {lang === "IT" ? "Guarda Trailer e Scheda" : "Watch Trailer"}</Link>
              {top.averageScore && <span style={{ padding: "13px 18px", borderRadius: 14, background: "rgba(255,255,255,0.08)", fontWeight: 800, color: "#fbbf24" }}>★ {(top.averageScore / 10).toFixed(1)}</span>}
            </div>
          </div>
        </section>
      )}

      <div className="max-w-7xl pt-6">
        {GENRES.map((g) => (
          <Link key={g.name} href={g.id ? `/?genre=${g.id}` : "/"} style={genre === g.id && !query ? { background: "#7c3aed", borderColor: "#a78bfa" } : {}}>
            {g.name} {g.id === "FAV" && favs.length > 0 ? `(${favs.length})` : ""}
          </Link>
        ))}
      </div>

      <main>
        <h2>
          {query ? `Risultati per "${query}"` : genre ? GENRES.find((g) => g.id === genre)?.name : "Catalogo Popolare"}
        </h2>
        {loading ? (
          <div style={{ padding: "40px 0", color: "#9ca3af" }}>Caricamento catalogo...</div>
        ) : displayedList.length === 0 ? (
          <div style={{ padding: "40px 20px", background: "#0d0f17", borderRadius: 16, textAlign: "center", color: "#9ca3af" }}>
            {genre === "FAV" ? "Non hai ancora salvato nessun anime nei preferiti. Clicca sul cuore ♥ sulle locandine per aggiungerli!" : "Nessun risultato trovato."}
          </div>
        ) : (
          <div className="grid">
            {displayedList.map((a) => {
              const isFav = favs.some((f) => f.id === a.id);
              return (
                <Link key={a.id} href={`/anime/${a.id}`} style={{ position: "relative" }}>
                  <button
                    onClick={(e) => toggleFav(e, a)}
                    title={isFav ? "Rimuovi dai preferiti" : "Salva nei preferiti"}
                    style={{ position: "absolute", top: 10, right: 10, zIndex: 20, width: 34, height: 34, borderRadius: "50%", background: isFav ? "#e11d48" : "rgba(0,0,0,0.65)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", fontSize: "1rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                  >
                    {isFav ? "♥" : "♡"}
                  </button>
                  <img src={a.coverImage?.extraLarge} alt="" />
                  <div>
                    <h3>{a.title?.english || a.title?.romaji}</h3>
                    <div>
                      <span>{a.episodes ? `${a.episodes} Ep` : "In corso"}</span>
                      <span style={{ color: "#fbbf24", fontWeight: 700 }}>{a.averageScore ? `★ ${(a.averageScore / 10).toFixed(1)}` : ""}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default function Home() {
  return <Suspense fallback={<div style={{ padding: 40 }}>Caricamento...</div>}><Catalogo /></Suspense>;
}
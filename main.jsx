import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Blocks, Search, Home, Compass, Library, Layers, Settings,
  Download, ExternalLink, Menu, X, Sparkles, Box, Package,
  Image, Globe, Plug, Database
} from "lucide-react";
import "./styles.css";

const categories = [
  { id: "mod", label: "Mods", icon: Box },
  { id: "modpack", label: "Modpacks", icon: Package },
  { id: "shader", label: "Shaders", icon: Sparkles },
  { id: "resourcepack", label: "Resource packs", icon: Image },
  { id: "datapack", label: "Datapacks", icon: Database },
  { id: "plugin", label: "Plugins", icon: Plug },
  { id: "world", label: "Maps & mondes", icon: Globe }
];

function App() {
  const [activePage, setActivePage] = useState("Découvrir");
  const [category, setCategory] = useState("mod");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    fetch("/api/health")
      .then((response) => response.json())
      .then(setStatus)
      .catch(() => setStatus({ ok: false, curseForgeConfigured: false }));
  }, []);

  async function search(event) {
    event?.preventDefault();
    if (!query.trim()) {
      setError("Entre un nom ou un mot-clé pour lancer la recherche.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ query: query.trim(), type: category });
      const response = await fetch(`/api/search?${params}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "La recherche a échoué.");
      setResults(data.results || []);
      if (data.errors?.length && !data.results?.length) {
        setError(data.errors.join(" · "));
      }
    } catch (err) {
      setError(err.message || "Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  }

  const navItems = [
    { label: "Accueil", icon: Home },
    { label: "Découvrir", icon: Compass },
    { label: "Ma bibliothèque", icon: Library },
    { label: "Collections", icon: Layers },
    { label: "Paramètres", icon: Settings }
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Blocks size={23} /></div>
          <div><strong>MINECRAFT HUB</strong><span>Tout Minecraft, au même endroit</span></div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)} aria-label="Fermer"><X /></button>
        </div>
        <div className="nav-label">ESPACE</div>
        <nav>
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${activePage === label ? "selected" : ""}`}
              onClick={() => { setActivePage(label); setMobileMenu(false); }}>
              <Icon size={18} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="status-card">
            <span className={`status-dot ${status?.ok ? "online" : ""}`} />
            <div><strong>Services</strong><small>{status?.ok ? "API connectée" : "Vérification…"}</small></div>
          </div>
          <p>MINЕCRAFT HUB · VERSION 0.1</p>
        </div>
      </aside>

      {mobileMenu && <button className="scrim" onClick={() => setMobileMenu(false)} aria-label="Fermer le menu" />}

      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileMenu(true)} aria-label="Ouvrir le menu"><Menu /></button>
          <div className="breadcrumb">Minecraft Hub <span>/</span> {activePage}</div>
          <div className="top-pill"><span className="status-dot online" /> Java + Bedrock</div>
        </header>

        <section className="content">
          <div className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><Sparkles size={14} /> TON UNIVERS MINECRAFT</div>
              <h1>Tout Minecraft.<br /><em>Un seul hub.</em></h1>
              <p>Découvre des mods, modpacks, shaders et ressources pour créer ton expérience Minecraft.</p>
              <form className="search-box" onSubmit={search}>
                <Search size={20} />
                <input value={query} onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher un mod, shader, modpack…" aria-label="Recherche" />
                <button type="submit" disabled={loading}>{loading ? "Recherche…" : "Rechercher"}</button>
              </form>
              <div className="source-note">
                <span className="source-chip">Modrinth</span>
                <span className={`source-chip ${status?.curseForgeConfigured ? "active" : ""}`}>CurseForge {status?.curseForgeConfigured ? "connecté" : "à configurer"}</span>
              </div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <div className="cube"><div className="cube-top" /><div className="cube-front" /><div className="cube-side" /></div>
              <div className="floating-tag tag-one">MODS</div><div className="floating-tag tag-two">SHADERS</div>
            </div>
          </div>

          <section className="section">
            <div className="section-heading">
              <div><div className="eyebrow">CATALOGUE</div><h2>Explorer les contenus</h2></div>
              <span className="muted">Java et Bedrock · Catalogue en développement</span>
            </div>
            <div className="category-grid">
              {categories.map(({ id, label, icon: Icon }) => (
                <button key={id} className={`category-card ${category === id ? "active" : ""}`}
                  onClick={() => { setCategory(id); setResults([]); }}>
                  <span className="category-icon"><Icon size={21} /></span>
                  <strong>{label}</strong><span className="category-arrow">↗</span>
                </button>
              ))}
            </div>
          </section>

          <section className="section results-section">
            <div className="section-heading">
              <div><div className="eyebrow">RÉSULTATS</div><h2>{categories.find((item) => item.id === category)?.label}</h2></div>
              <span className="muted">{results.length} résultat(s)</span>
            </div>
            {error && <div className="error-message">{error}</div>}
            {!results.length && !loading && !error && (
              <div className="empty-state">
                <div className="empty-icon"><Search size={24} /></div>
                <strong>Prêt à explorer ?</strong>
                <p>Choisis une catégorie, saisis un terme, puis lance une recherche.</p>
              </div>
            )}
            <div className="results-grid">
              {results.map((item) => (
                <article className="result-card" key={`${item.source}-${item.id}`}>
                  {item.image ? <img className="result-image" src={item.image} alt="" /> : <div className="result-image placeholder"><Blocks /></div>}
                  <div className="result-body">
                    <div className="result-meta"><span>{item.source}</span><span>{Number(item.downloads).toLocaleString("fr-FR")} téléchargements</span></div>
                    <h3>{item.title}</h3>
                    <p>{item.description || "Aucune description disponible."}</p>
                    <div className="result-footer"><span>Par {item.author}</span><a href={item.url} target="_blank" rel="noreferrer">Voir le projet <ExternalLink size={14} /></a></div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <footer>MineHub est un projet indépendant et n'est pas affilié à Mojang, Microsoft, Modrinth ou CurseForge.</footer>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

const MODRINTH_TYPES = new Set([
  "mod", "modpack", "shader", "resourcepack", "datapack", "plugin"
]);

// CurseForge class IDs for the main Java catalogue categories.
// Modrinth remains available if a category has no CurseForge mapping.
const CURSEFORGE_CLASS_IDS = {
  mod: 6,
  modpack: 4471,
  resourcepack: 12,
  world: 6552
};

function normalizeModrinth(hit) {
  return {
    id: hit.project_id,
    title: hit.title,
    description: hit.description,
    image: hit.icon_url || null,
    downloads: hit.downloads ?? 0,
    author: hit.author || "Unknown",
    source: "Modrinth",
    url: `https://modrinth.com/${hit.project_type}/${hit.slug}`,
    projectType: hit.project_type,
    categories: hit.categories || []
  };
}

function normalizeCurseForge(mod) {
  return {
    id: String(mod.id),
    title: mod.name,
    description: mod.summary || "",
    image: mod.logo?.url || null,
    downloads: mod.downloadCount ?? 0,
    author: mod.authors?.[0]?.name || "Unknown",
    source: "CurseForge",
    url: mod.links?.websiteUrl || `https://www.curseforge.com/minecraft/mc-mods/${mod.slug}`,
    projectType: "curseforge",
    categories: (mod.categories || []).map((category) => category.name)
  };
}

async function searchModrinth(query, type) {
  if (!MODRINTH_TYPES.has(type)) return [];
  const facets = JSON.stringify([[`project_type:${type}`]]);
  const url = new URL("https://api.modrinth.com/v2/search");
  url.searchParams.set("query", query);
  url.searchParams.set("facets", facets);
  url.searchParams.set("limit", "20");

  const response = await fetch(url, {
    headers: { "User-Agent": "MinecraftHub/0.1.0 (starter project)" }
  });
  if (!response.ok) throw new Error(`Modrinth API error: ${response.status}`);
  const data = await response.json();
  return (data.hits || []).map(normalizeModrinth);
}

async function searchCurseForge(query, type) {
  const apiKey = process.env.CURSEFORGE_API_KEY;
  const classId = CURSEFORGE_CLASS_IDS[type];
  if (!apiKey || !classId) return [];

  const url = new URL("https://api.curseforge.com/v1/mods/search");
  url.searchParams.set("gameId", "432");
  url.searchParams.set("classId", String(classId));
  url.searchParams.set("searchFilter", query);
  url.searchParams.set("pageSize", "20");
  url.searchParams.set("sortField", "2");
  url.searchParams.set("sortOrder", "desc");

  const response = await fetch(url, {
    headers: {
      "x-api-key": apiKey,
      "Accept": "application/json"
    }
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(`CurseForge API error (${response.status}): ${message.slice(0, 180)}`);
  }
  const data = await response.json();
  return (data.data || []).map(normalizeCurseForge);
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, curseForgeConfigured: Boolean(process.env.CURSEFORGE_API_KEY) });
});

app.get("/api/search", async (req, res) => {
  const query = String(req.query.query || "").trim();
  const type = String(req.query.type || "mod").trim().toLowerCase();

  if (!query) return res.status(400).json({ error: "Écris un terme à rechercher." });
  if (!MODRINTH_TYPES.has(type) && !CURSEFORGE_CLASS_IDS[type]) {
    return res.status(400).json({ error: "Catégorie non prise en charge." });
  }

  const results = [];
  const errors = [];

  try {
    const modrinthResults = await searchModrinth(query, type);
    results.push(...modrinthResults);
  } catch (error) {
    errors.push(error.message);
  }

  try {
    const curseForgeResults = await searchCurseForge(query, type);
    results.push(...curseForgeResults);
  } catch (error) {
    errors.push(error.message);
  }

  // De-duplicate by source + ID, then sort by downloads.
  const unique = [...new Map(results.map((item) => [`${item.source}:${item.id}`, item])).values()];
  unique.sort((a, b) => b.downloads - a.downloads);

  res.json({
    results: unique,
    sources: {
      modrinth: unique.some((item) => item.source === "Modrinth"),
      curseforge: unique.some((item) => item.source === "CurseForge"),
      curseforgeConfigured: Boolean(process.env.CURSEFORGE_API_KEY)
    },
    errors
  });
});

app.listen(PORT, () => {
  console.log(`Minecraft Hub API running on http://localhost:${PORT}`);
});
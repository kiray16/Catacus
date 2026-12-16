const fs = require("fs");
const path = require("path");

const TMDB_BASE = "https://api.themoviedb.org/3";
const IMG_POSTER = "https://image.tmdb.org/t/p/w500";
const IMG_BACKDROP = "https://image.tmdb.org/t/p/w1280";

const EUROPE_COUNTRIES = [
  "GB", "FR", "DE", "ES", "IT", "SE", "NO", "DK",
  "NL", "BE", "PL", "IE", "CH", "AT", "PT", "CZ", "FI",
].join("|");

const MOVIE_GENRES_VI = {
  28: "Hành động",
  12: "Phiêu lưu",
  16: "Hoạt hình",
  35: "Hài",
  80: "Hình sự",
  99: "Tài liệu",
  18: "Chính kịch",
  10751: "Gia đình",
  14: "Giả tưởng",
  36: "Lịch sử",
  27: "Kinh dị",
  10402: "Âm nhạc",
  9648: "Bí ẩn",
  10749: "Lãng mạn",
  878: "Khoa học viễn tưởng",
  10770: "Phim truyền hình",
  53: "Gây cấn",
  10752: "Chiến tranh",
  37: "Miền Tây",
};

const TV_GENRES_VI = {
  10759: "Hành động & Phiêu lưu",
  16: "Hoạt hình",
  35: "Hài",
  80: "Hình sự",
  99: "Tài liệu",
  18: "Chính kịch",
  10751: "Gia đình",
  10762: "Thiếu nhi",
  9648: "Bí ẩn",
  10763: "Tin tức",
  10764: "Thực tế",
  10765: "Khoa học viễn tưởng & Giả tưởng",
  10766: "Phim dài tập",
  10767: "Talkshow",
  10768: "Chiến tranh & Chính trị",
  37: "Miền Tây",
};

function getRecentDateIso(monthsAgo) {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  return d.toISOString().slice(0, 10);
}

function buildManifest() {
  return {
    id: "community.nuvio.vn.catalog.github",
    version: "1.3.0",
    name: "Phim Việt Catalog (Nuvio)",
    description:
      "Danh mục phim hiển thị tiếng Việt cho Nuvio & Stremio (host trên GitHub Pages): Phim đề xuất, Mới cập nhật, Chiếu rạp, Châu Âu, Ghibli, Netflix VN, HBO, Disney+, Anime và Phim Hàn/Trung/Nhật.",
    logo: "https://www.themoviedb.org/assets/2/v4/logos/v2/blue_square_2-d537fb228cf3ded904ef09b136fe3fec72548ebc1fea3fbbd1ad9e36364db38b.svg",
    resources: [
      "catalog",
      {
        name: "meta",
        types: ["movie", "series"],
        idPrefixes: ["tmdb_"],
      },
    ],
    types: ["movie", "series"],
    idPrefixes: ["tt", "tmdb_"],
    catalogs: [
      {
        type: "movie",
        id: "vn-de-xuat",
        name: "Phim đề xuất",
        extra: [{ name: "skip" }],
      },
      {
        type: "series",
        id: "vn-moi-cap-nhat",
        name: "Phim mới cập nhật",
        extra: [{ name: "skip" }],
      },
      {
        type: "movie",
        id: "vn-chieu-rap-moi",
        name: "Phim chiếu rạp mới",
        extra: [{ name: "skip" }],
      },
      {
        type: "movie",
        id: "vn-le-chau-au",
        name: "Phim lẻ châu Âu",
        extra: [{ name: "skip" }],
      },
      {
        type: "movie",
        id: "vn-ghibli-studio",
        name: "Ghibli Studio",
        extra: [{ name: "skip" }],
      },
      {
        type: "series",
        id: "vn-netflix-series",
        name: "Netflix Series (VN)",
        extra: [{ name: "skip" }],
      },
      {
        type: "movie",
        id: "vn-netflix-movies",
        name: "Netflix Movies (VN)",
        extra: [{ name: "skip" }],
      },
      {
        type: "series",
        id: "vn-hbo-series",
        name: "HBO Series (VN)",
        extra: [{ name: "skip" }],
      },
      {
        type: "movie",
        id: "vn-hbo-movies",
        name: "HBO Movies (VN)",
        extra: [{ name: "skip" }],
      },
      {
        type: "movie",
        id: "vn-disney-plus-top",
        name: "Disney+ Top",
        extra: [{ name: "skip" }],
      },
      {
        type: "series",
        id: "vn-anime",
        name: "Anime",
        extra: [{ name: "skip" }],
      },
      {
        type: "movie",
        id: "vn-anime-movies",
        name: "Anime Movie",
        extra: [{ name: "skip" }],
      },
      {
        type: "series",
        id: "vn-phim-han",
        name: "Phim Hàn mới nổi",
        extra: [{ name: "skip" }],
      },
      {
        type: "series",
        id: "vn-phim-trung",
        name: "Phim Trung mới nổi",
        extra: [{ name: "skip" }],
      },
      {
        type: "series",
        id: "vn-phim-nhat",
        name: "Phim Nhật mới nổi",
        extra: [{ name: "skip" }],
      },
    ],
  };
}

function formatDateVi(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return "";
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

function formatEpisodeBadge(tvDetail) {
  const lastEp = tvDetail?.last_episode_to_air;
  if (!lastEp || !lastEp.episode_number) {
    if (tvDetail?.number_of_episodes) {
      return {
        shortBadge: `Tập ${tvDetail.number_of_episodes}`,
        releaseBadge: `Tập ${tvDetail.number_of_episodes}`,
        descPrefix: `🆕 Tổng cộng: ${tvDetail.number_of_episodes} tập`,
      };
    }
    return { shortBadge: "", releaseBadge: "", descPrefix: "" };
  }

  const seasonNum = Number(lastEp.season_number || 1);
  const epNum = Number(lastEp.episode_number);
  const seasonObj = Array.isArray(tvDetail.seasons)
    ? tvDetail.seasons.find((s) => Number(s.season_number) === seasonNum)
    : null;
  const totalInSeason = seasonObj?.episode_count ? Number(seasonObj.episode_count) : null;

  const epLabel = totalInSeason && totalInSeason >= epNum
    ? `Tập ${epNum}/${totalInSeason}`
    : `Tập ${epNum}`;

  const shortBadge = seasonNum > 1 ? `P${seasonNum} - Tập ${epNum}` : `Tập ${epNum}`;
  const releaseBadge = seasonNum > 1 ? `P${seasonNum} • ${epLabel}` : epLabel;

  const airDate = formatDateVi(lastEp.air_date);
  const epName = lastEp.name ? ` — ${lastEp.name}` : "";
  const datePart = airDate ? ` (${airDate})` : "";
  const descPrefix = `🆕 Mới ra: Phần ${seasonNum} - ${epLabel}${datePart}${epName}`;

  return { shortBadge, releaseBadge, descPrefix };
}

function mapGenres(genreIds, type) {
  if (!Array.isArray(genreIds)) return [];
  const table = type === "series" ? TV_GENRES_VI : MOVIE_GENRES_VI;
  return genreIds.map((id) => table[id]).filter(Boolean);
}

async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await fn(items[idx], idx);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

function renderIndexHtml(updatedAtIso, counts) {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Phim Việt Catalog cho Nuvio (GitHub Pages)</title>
  <style>
    :root {
      --bg: #0f172a;
      --card: #1e293b;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --ok: #22c55e;
      --border: #334155;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: radial-gradient(circle at top, #1e293b 0%, var(--bg) 65%);
      color: var(--text);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .card {
      width: 100%;
      max-width: 560px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 28px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
    }
    h1 { margin: 0 0 8px; font-size: 1.45rem; }
    p { margin: 0 0 18px; color: var(--muted); line-height: 1.5; font-size: 0.95rem; }
    ul { margin: 0 0 20px; padding-left: 20px; color: #e2e8f0; line-height: 1.8; font-size: 0.92rem; }
    .box {
      padding: 14px;
      border-radius: 10px;
      background: #0f172a;
      border: 1px solid var(--border);
    }
    code {
      display: block;
      word-break: break-all;
      color: var(--accent);
      font-size: 0.88rem;
      margin: 8px 0 12px;
    }
    .btn {
      width: 100%;
      padding: 12px 16px;
      border: none;
      border-radius: 10px;
      background: var(--ok);
      color: #052e16;
      font-weight: 700;
      font-size: 0.95rem;
      cursor: pointer;
    }
    .meta {
      margin-top: 16px;
      font-size: 0.84rem;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>Phim Việt Catalog cho Nuvio</h1>
    <p>Add-on danh mục phim tiếng Việt tự động cập nhật định kỳ qua GitHub Actions và phục vụ trực tiếp trên GitHub Pages.</p>
    <ul>
      <li><strong>Phim đề xuất</strong> (${counts["vn-de-xuat"] || 0} phim)</li>
      <li><strong>Phim mới cập nhật</strong> (${counts["vn-moi-cap-nhat"] || 0} phim bộ, kèm số tập mới ra)</li>
      <li><strong>Phim chiếu rạp mới</strong> (${counts["vn-chieu-rap-moi"] || 0} phim)</li>
      <li><strong>Phim lẻ châu Âu</strong> (${counts["vn-le-chau-au"] || 0} phim)</li>
      <li><strong>Ghibli Studio</strong> (${counts["vn-ghibli-studio"] || 0} phim)</li>
      <li><strong>Netflix Series (VN)</strong> (${counts["vn-netflix-series"] || 0} phim bộ)</li>
      <li><strong>Netflix Movies (VN)</strong> (${counts["vn-netflix-movies"] || 0} phim lẻ)</li>
      <li><strong>HBO Series (VN)</strong> (${counts["vn-hbo-series"] || 0} phim bộ)</li>
      <li><strong>HBO Movies (VN)</strong> (${counts["vn-hbo-movies"] || 0} phim lẻ)</li>
      <li><strong>Disney+ Top</strong> (${counts["vn-disney-plus-top"] || 0} phim)</li>
      <li><strong>Anime</strong> (${counts["vn-anime"] || 0} phim bộ)</li>
      <li><strong>Anime Movie</strong> (${counts["vn-anime-movies"] || 0} phim lẻ)</li>
      <li><strong>Phim Hàn mới nổi</strong> (${counts["vn-phim-han"] || 0} phim bộ)</li>
      <li><strong>Phim Trung mới nổi</strong> (${counts["vn-phim-trung"] || 0} phim bộ)</li>
      <li><strong>Phim Nhật mới nổi</strong> (${counts["vn-phim-nhat"] || 0} phim bộ)</li>
    </ul>
    <div class="box">
      <strong>Manifest URL để dán vào Nuvio:</strong>
      <code id="manifestUrl"></code>
      <button class="btn" id="copyBtn">Sao chép Manifest URL</button>
    </div>
    <div class="meta">
      Cài đặt trong <strong>Nuvio</strong>: <em>Settings → Addons → Add Addon</em> → dán Manifest URL → <em>Install Addon</em>.<br />
      Cập nhật lần cuối (UTC): ${updatedAtIso}
    </div>
  </div>
  <script>
    const base = window.location.href.replace(/index\\.html$/, "").replace(/\\/+$/, "");
    const manifestUrl = base + "/manifest.json";
    document.getElementById("manifestUrl").textContent = manifestUrl;
    const btn = document.getElementById("copyBtn");
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(manifestUrl);
        btn.textContent = "Đã sao chép!";
        setTimeout(() => (btn.textContent = "Sao chép Manifest URL"), 1800);
      } catch (_) {
        alert("Hãy bôi đen và sao chép thủ công đường dẫn trên.");
      }
    });
  </script>
</body>
</html>`;
}

async function buildStaticAddon({
  apiKey = process.env.TMDB_API_KEY,
  outputDir = path.join(__dirname, "..", "public"),
  pagesPerCatalog = Number(process.env.PAGES_PER_CATALOG || 3),
  fetchImpl = global.fetch,
} = {}) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error("Thiếu biến môi trường TMDB_API_KEY.");
  }

  const key = apiKey.trim();
  const movieImdbCache = new Map();
  const tvDetailCache = new Map();
  const fallbackMetas = [];

  async function tmdbFetch(endpoint, params = {}) {
    const url = new URL(`${TMDB_BASE}${endpoint}`);
    url.searchParams.set("api_key", key);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") {
        url.searchParams.set(k, String(v));
      }
    }
    const resp = await fetchImpl(url.toString());
    if (!resp.ok) {
      throw new Error(`TMDB HTTP ${resp.status} cho ${endpoint}`);
    }
    return resp.json();
  }

  async function getMovieImdbId(tmdbId) {
    if (movieImdbCache.has(tmdbId)) return movieImdbCache.get(tmdbId);
    try {
      const data = await tmdbFetch(`/movie/${tmdbId}/external_ids`);
      const imdbId = data?.imdb_id || "";
      movieImdbCache.set(tmdbId, imdbId);
      return imdbId;
    } catch (_) {
      return "";
    }
  }

  async function getTvDetails(tmdbId) {
    if (tvDetailCache.has(tmdbId)) return tvDetailCache.get(tmdbId);
    try {
      const data = await tmdbFetch(`/tv/${tmdbId}`, {
        language: "vi-VN",
        append_to_response: "external_ids",
      });
      tvDetailCache.set(tmdbId, data);
      return data;
    } catch (_) {
      return null;
    }
  }

  async function toMovieMetas(results) {
    const valid = (results || []).filter((x) => x && x.id && (x.title || x.original_title));
    return mapWithConcurrency(valid, 6, async (item) => {
      const imdbId = await getMovieImdbId(item.id);
      const id = imdbId || `tmdb_${item.id}`;
      const meta = {
        id,
        type: "movie",
        name: item.title || item.original_title,
        poster: item.poster_path ? `${IMG_POSTER}${item.poster_path}` : undefined,
        background: item.backdrop_path ? `${IMG_BACKDROP}${item.backdrop_path}` : undefined,
        description: item.overview || "",
        releaseInfo: item.release_date ? item.release_date.slice(0, 4) : "",
        imdbRating: item.vote_average ? Number(item.vote_average).toFixed(1) : undefined,
        genres: mapGenres(item.genre_ids, "movie"),
      };
      if (!imdbId) fallbackMetas.push(meta);
      return meta;
    });
  }

  async function toUpdatedSeriesMetas(results) {
    const valid = (results || []).filter((x) => x && x.id && (x.name || x.original_name));
    return mapWithConcurrency(valid, 6, async (item) => {
      const detail = await getTvDetails(item.id);
      const imdbId = detail?.external_ids?.imdb_id || "";
      const id = imdbId || `tmdb_${item.id}`;
      const baseName = detail?.name || item.name || item.original_name;
      const year = (detail?.first_air_date || item.first_air_date || "").slice(0, 4);
      const badge = formatEpisodeBadge(detail);

      const displayName = badge.shortBadge ? `${baseName} • ${badge.shortBadge}` : baseName;
      const releaseInfo = [year, badge.releaseBadge].filter(Boolean).join(" • ");
      const overview = detail?.overview || item.overview || "";
      const description = badge.descPrefix
        ? (overview ? `${badge.descPrefix}\n\n${overview}` : badge.descPrefix)
        : overview;

      const genres = Array.isArray(detail?.genres) && detail.genres.length > 0
        ? detail.genres.map((g) => g.name)
        : mapGenres(item.genre_ids, "series");

      const meta = {
        id,
        type: "series",
        name: displayName,
        poster: (detail?.poster_path || item.poster_path)
          ? `${IMG_POSTER}${detail?.poster_path || item.poster_path}`
          : undefined,
        background: (detail?.backdrop_path || item.backdrop_path)
          ? `${IMG_BACKDROP}${detail?.backdrop_path || item.backdrop_path}`
          : undefined,
        description,
        releaseInfo,
        imdbRating: item.vote_average ? Number(item.vote_average).toFixed(1) : undefined,
        genres,
      };
      if (!imdbId) fallbackMetas.push(meta);
      return meta;
    });
  }

  async function fetchCatalogPages(fetcher) {
    const all = [];
    const seen = new Set();
    for (let page = 1; page <= pagesPerCatalog; page++) {
      const metas = await fetcher(page);
      if (!metas || metas.length === 0) break;
      for (const m of metas) {
        if (!seen.has(m.id)) {
          seen.add(m.id);
          all.push(m);
        }
      }
    }
    return all;
  }

  // Xóa thư mục public cũ để tránh tồn đọng file cũ
  fs.rmSync(outputDir, { recursive: true, force: true });
  fs.mkdirSync(outputDir, { recursive: true });

  const recent18Months = getRecentDateIso(18);
  const todayIso = new Date().toISOString().slice(0, 10);

  const catalogJobs = [
    {
      type: "movie",
      id: "vn-de-xuat",
      fetchPage: async (page) => {
        const data = await tmdbFetch("/trending/movie/week", { language: "vi-VN", page });
        return toMovieMetas(data.results);
      },
    },
    {
      type: "series",
      id: "vn-moi-cap-nhat",
      fetchPage: async (page) => {
        const data = await tmdbFetch("/tv/on_the_air", { language: "vi-VN", page });
        return toUpdatedSeriesMetas(data.results);
      },
    },
    {
      type: "movie",
      id: "vn-chieu-rap-moi",
      fetchPage: async (page) => {
        let data = await tmdbFetch("/movie/now_playing", {
          language: "vi-VN",
          region: "VN",
          page,
        });
        if (!data.results || data.results.length === 0) {
          data = await tmdbFetch("/movie/now_playing", { language: "vi-VN", page });
        }
        return toMovieMetas(data.results);
      },
    },
    {
      type: "movie",
      id: "vn-le-chau-au",
      fetchPage: async (page) => {
        const data = await tmdbFetch("/discover/movie", {
          language: "vi-VN",
          with_origin_country: EUROPE_COUNTRIES,
          sort_by: "popularity.desc",
          "vote_count.gte": 20,
          include_adult: false,
          page,
        });
        return toMovieMetas(data.results);
      },
    },
    {
      type: "movie",
      id: "vn-ghibli-studio",
      fetchPage: async (page) => {
        const data = await tmdbFetch("/discover/movie", {
          language: "vi-VN",
          with_companies: 10342, // Studio Ghibli
          sort_by: "popularity.desc",
          include_adult: false,
          page,
        });
        return toMovieMetas(data.results);
      },
    },
    {
      type: "series",
      id: "vn-netflix-series",
      fetchPage: async (page) => {
        let data = await tmdbFetch("/discover/tv", {
          language: "vi-VN",
          with_watch_providers: 8,
          watch_region: "VN",
          with_watch_monetization_types: "flatrate",
          sort_by: "popularity.desc",
          include_adult: false,
          page,
        });
        if (!data.results || data.results.length === 0) {
          data = await tmdbFetch("/discover/tv", {
            language: "vi-VN",
            with_networks: 213, // Netflix Network
            sort_by: "popularity.desc",
            include_adult: false,
            page,
          });
        }
        return toUpdatedSeriesMetas(data.results);
      },
    },
    {
      type: "movie",
      id: "vn-netflix-movies",
      fetchPage: async (page) => {
        let data = await tmdbFetch("/discover/movie", {
          language: "vi-VN",
          with_watch_providers: 8,
          watch_region: "VN",
          with_watch_monetization_types: "flatrate",
          sort_by: "popularity.desc",
          include_adult: false,
          page,
        });
        if (!data.results || data.results.length === 0) {
          data = await tmdbFetch("/discover/movie", {
            language: "vi-VN",
            with_watch_providers: 8,
            watch_region: "SG",
            with_watch_monetization_types: "flatrate",
            sort_by: "popularity.desc",
            include_adult: false,
            page,
          });
        }
        return toMovieMetas(data.results);
      },
    },
    {
      type: "series",
      id: "vn-hbo-series",
      fetchPage: async (page) => {
        let data = await tmdbFetch("/discover/tv", {
          language: "vi-VN",
          with_watch_providers: "1899|425|384",
          watch_region: "VN",
          sort_by: "popularity.desc",
          include_adult: false,
          page,
        });
        if (!data.results || data.results.length === 0) {
          data = await tmdbFetch("/discover/tv", {
            language: "vi-VN",
            with_networks: 49, // HBO Network
            sort_by: "popularity.desc",
            include_adult: false,
            page,
          });
        }
        return toUpdatedSeriesMetas(data.results);
      },
    },
    {
      type: "movie",
      id: "vn-hbo-movies",
      fetchPage: async (page) => {
        let data = await tmdbFetch("/discover/movie", {
          language: "vi-VN",
          with_watch_providers: "1899|425|384",
          watch_region: "VN",
          sort_by: "popularity.desc",
          include_adult: false,
          page,
        });
        if (!data.results || data.results.length === 0) {
          data = await tmdbFetch("/discover/movie", {
            language: "vi-VN",
            with_watch_providers: "1899|384",
            watch_region: "US",
            sort_by: "popularity.desc",
            include_adult: false,
            page,
          });
        }
        return toMovieMetas(data.results);
      },
    },
    {
      type: "movie",
      id: "vn-disney-plus-top",
      fetchPage: async (page) => {
        let data = await tmdbFetch("/discover/movie", {
          language: "vi-VN",
          with_watch_providers: 337,
          watch_region: "VN",
          sort_by: "popularity.desc",
          include_adult: false,
          page,
        });
        if (!data.results || data.results.length === 0) {
          data = await tmdbFetch("/discover/movie", {
            language: "vi-VN",
            with_watch_providers: 337,
            watch_region: "SG",
            sort_by: "popularity.desc",
            include_adult: false,
            page,
          });
        }
        return toMovieMetas(data.results);
      },
    },
    {
      type: "series",
      id: "vn-anime",
      fetchPage: async (page) => {
        const data = await tmdbFetch("/discover/tv", {
          language: "vi-VN",
          with_genres: 16,
          with_original_language: "ja",
          sort_by: "popularity.desc",
          include_adult: false,
          page,
        });
        return toUpdatedSeriesMetas(data.results);
      },
    },
    {
      type: "movie",
      id: "vn-anime-movies",
      fetchPage: async (page) => {
        const data = await tmdbFetch("/discover/movie", {
          language: "vi-VN",
          with_genres: 16,
          with_original_language: "ja",
          sort_by: "popularity.desc",
          include_adult: false,
          page,
        });
        return toMovieMetas(data.results);
      },
    },
    // --- 3 CATALOG MỚI: HÀN, TRUNG, NHẬT (PHỔ BIẾN + ƯU TIÊN PHIM MỚI) ---
    {
      type: "series",
      id: "vn-phim-han",
      fetchPage: async (page) => {
        const data = await tmdbFetch("/discover/tv", {
          language: "vi-VN",
          with_origin_country: "KR",
          "first_air_date.gte": recent18Months,
          "first_air_date.lte": todayIso,
          sort_by: "popularity.desc",
          "vote_count.gte": 5,
          include_adult: false,
          page,
        });
        return toUpdatedSeriesMetas(data.results);
      },
    },
    {
      type: "series",
      id: "vn-phim-trung",
      fetchPage: async (page) => {
        const data = await tmdbFetch("/discover/tv", {
          language: "vi-VN",
          with_origin_country: "CN",
          "first_air_date.gte": recent18Months,
          "first_air_date.lte": todayIso,
          sort_by: "popularity.desc",
          "vote_count.gte": 5,
          include_adult: false,
          page,
        });
        return toUpdatedSeriesMetas(data.results);
      },
    },
    {
      type: "series",
      id: "vn-phim-nhat",
      fetchPage: async (page) => {
        const data = await tmdbFetch("/discover/tv", {
          language: "vi-VN",
          with_origin_country: "JP",
          without_genres: 16, // Loại trừ Anime để hiển thị phim người đóng (J-Drama)
          "first_air_date.gte": recent18Months,
          "first_air_date.lte": todayIso,
          sort_by: "popularity.desc",
          "vote_count.gte": 5,
          include_adult: false,
          page,
        });
        return toUpdatedSeriesMetas(data.results);
      },
    },
  ];

  const counts = {};
  const PAGE_SIZE = 20;

  for (const job of catalogJobs) {
    const allMetas = await fetchCatalogPages(job.fetchPage);
    counts[job.id] = allMetas.length;

    // Trang đầu tiên: /catalog/<type>/<id>.json
    writeJson(
      path.join(outputDir, "catalog", job.type, `${job.id}.json`),
      { metas: allMetas.slice(0, PAGE_SIZE) }
    );

    // Các trang phân trang skip=20, 40, ...: /catalog/<type>/<id>/skip=<N>.json
    for (let skip = PAGE_SIZE; skip < allMetas.length; skip += PAGE_SIZE) {
      writeJson(
        path.join(outputDir, "catalog", job.type, job.id, `skip=${skip}.json`),
        { metas: allMetas.slice(skip, skip + PAGE_SIZE) }
      );
    }
  }

  // Tạo tệp meta fallback cho các phim chưa có IMDb ID
  const seenFallback = new Set();
  for (const meta of fallbackMetas) {
    const keyId = `${meta.type}:${meta.id}`;
    if (seenFallback.has(keyId)) continue;
    seenFallback.add(keyId);
    writeJson(path.join(outputDir, "meta", meta.type, `${meta.id}.json`), { meta });
  }

  // Ghi manifest.json, .nojekyll và trang chủ index.html
  writeJson(path.join(outputDir, "manifest.json"), buildManifest());
  fs.writeFileSync(path.join(outputDir, ".nojekyll"), "", "utf8");
  fs.writeFileSync(
    path.join(outputDir, "index.html"),
    renderIndexHtml(new Date().toISOString(), counts),
    "utf8"
  );

  return { counts, fallbackCount: seenFallback.size };
}

if (require.main === module) {
  buildStaticAddon()
    .then(({ counts, fallbackCount }) => {
      console.log("Đã tạo thành công dữ liệu static cho GitHub Pages:", counts);
      console.log("Số tệp meta fallback (tmdb_):", fallbackCount);
    })
    .catch((err) => {
      console.error("[Build Error]", err.message);
      process.exit(1);
    });
}

module.exports = { buildStaticAddon, buildManifest, formatEpisodeBadge };

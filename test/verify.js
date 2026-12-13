const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { buildStaticAddon } = require("../scripts/build");

async function mockFetch(urlStr) {
  const url = new URL(urlStr);
  const p = url.pathname;
  const page = Number(url.searchParams.get("page") || 1);

  const jsonResp = (data) => ({
    ok: true,
    status: 200,
    async json() {
      return data;
    },
  });

  if (p.endsWith("/trending/movie/week")) {
    const results = Array.from({ length: 12 }, (_, i) => ({
      id: page * 100 + i + 1,
      title: `Phim Đề Xuất ${page}-${i + 1}`,
      poster_path: `/p_${page}_${i}.jpg`,
      overview: "Mô tả tiếng Việt.",
      release_date: "2026-06-01",
      vote_average: 8.1,
      genre_ids: [28, 12],
    }));
    return jsonResp({ results });
  }

  if (p.endsWith("/tv/on_the_air")) {
    return jsonResp({
      results: [
        {
          id: 500 + page,
          name: `Phim Bộ Mới ${page}`,
          poster_path: "/tv.jpg",
          overview: "Phim bộ đang chiếu.",
          first_air_date: "2026-01-10",
          vote_average: 8.4,
          genre_ids: [18],
        },
      ],
    });
  }

  if (/\/tv\/\d+$/.test(p)) {
    const id = Number(p.split("/").pop());
    return jsonResp({
      id,
      name: `Phim Bộ Mới ${id - 500}`,
      poster_path: "/tv.jpg",
      overview: "Chi tiết phim bộ.",
      first_air_date: "2026-01-10",
      external_ids: { imdb_id: `tt9000${id}` },
      last_episode_to_air: {
        season_number: 1,
        episode_number: 9,
        air_date: "2026-12-12",
        name: "Khởi Đầu Mới",
      },
      seasons: [{ season_number: 1, episode_count: 16 }],
      genres: [{ id: 18, name: "Chính kịch" }],
    });
  }

  if (p.endsWith("/movie/now_playing")) {
    return jsonResp({
      results: [
        {
          id: 700 + page,
          title: `Phim Chiếu Rạp ${page}`,
          poster_path: "/rap.jpg",
          overview: "Đang chiếu rạp.",
          release_date: "2026-12-05",
          vote_average: 7.5,
          genre_ids: [35],
        },
      ],
    });
  }

  if (p.endsWith("/discover/movie")) {
    return jsonResp({
      results: [
        {
          id: 800 + page,
          title: `Phim Châu Âu ${page}`,
          poster_path: "/eu.jpg",
          overview: "Điện ảnh châu Âu.",
          release_date: "2025-10-10",
          vote_average: 7.9,
          genre_ids: [80, 18],
        },
      ],
    });
  }

  if (p.endsWith("/external_ids")) {
    const id = Number(p.split("/")[3]);
    // Giả lập phim 701 chưa có IMDb ID để kiểm tra fallback tmdb_701
    return jsonResp({ imdb_id: id === 701 ? "" : `tt1000${id}` });
  }

  throw new Error("Unexpected URL: " + urlStr);
}

(async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "nuvio-gh-test-"));
  try {
    const result = await buildStaticAddon({
      apiKey: "TEST_KEY",
      outputDir: tmpDir,
      pagesPerCatalog: 2,
      fetchImpl: mockFetch,
    });

    assert.strictEqual(result.counts["vn-de-xuat"], 24);
    assert.ok(fs.existsSync(path.join(tmpDir, ".nojekyll")));
    assert.ok(fs.existsSync(path.join(tmpDir, "index.html")));

    const manifest = JSON.parse(fs.readFileSync(path.join(tmpDir, "manifest.json"), "utf8"));
    assert.deepStrictEqual(
      manifest.catalogs.map((c) => c.name),
      ["Phim đề xuất", "Phim mới cập nhật", "Phim chiếu rạp mới", "Phim lẻ châu Âu"]
    );

    // Kiểm tra phân trang skip=20 cho vn-de-xuat
    const page1 = JSON.parse(fs.readFileSync(path.join(tmpDir, "catalog/movie/vn-de-xuat.json"), "utf8"));
    const page2 = JSON.parse(fs.readFileSync(path.join(tmpDir, "catalog/movie/vn-de-xuat/skip=20.json"), "utf8"));
    assert.strictEqual(page1.metas.length, 20);
    assert.strictEqual(page2.metas.length, 4);

    // Kiểm tra số tập mới ra trên Phim mới cập nhật
    const updated = JSON.parse(fs.readFileSync(path.join(tmpDir, "catalog/series/vn-moi-cap-nhat.json"), "utf8"));
    assert.strictEqual(updated.metas[0].name, "Phim Bộ Mới 1 • Tập 9");
    assert.strictEqual(updated.metas[0].releaseInfo, "2026 • Tập 9/16");
    assert.ok(updated.metas[0].description.includes("Phần 1 - Tập 9/16 (12/12/2026)"));

    // Kiểm tra meta fallback tmdb_701
    const fallbackMeta = JSON.parse(fs.readFileSync(path.join(tmpDir, "meta/movie/tmdb_701.json"), "utf8"));
    assert.strictEqual(fallbackMeta.meta.id, "tmdb_701");

    console.log("GITHUB_PAGES_BUILD_TESTS_PASSED");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
})();

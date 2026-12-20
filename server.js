"use strict";
// ChainlyMusic backend: serves the static demo and mirrors playlist/favorite APIs.
// Playback itself is the official YouTube IFrame Player in the browser;
// no audio is proxied or downloaded by this server.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { createStore } = require("./src/store");

const store = createStore();
const PORT = process.env.PORT || 4173;
const INDEX = path.join(__dirname, "public", "index.html");

function json(res, code, obj) {
  res.writeHead(code, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}
function body(req) {
  return new Promise((resolve) => {
    let d = "";
    req.on("data", (c) => { d += c; if (d.length > 1e6) req.destroy(); });
    req.on("end", () => { try { resolve(JSON.parse(d || "{}")); } catch { resolve({}); } });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const user = req.headers["x-chainly-user"] || "guest";
  try {
    if (url.pathname === "/" || url.pathname === "/index.html") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(fs.readFileSync(INDEX));
    }
    if (url.pathname === "/api/health") return json(res, 200, { ok: true, app: "chainlymusic" });
    if (url.pathname === "/api/playlists" && req.method === "GET")
      return json(res, 200, { playlists: store.listPlaylists(user) });
    if (url.pathname === "/api/playlists" && req.method === "POST") {
      const b = await body(req);
      return json(res, 201, { playlist: store.createPlaylist(user, b.name) });
    }
    const m = url.pathname.match(/^\/api\/playlists\/([\w-]+)(\/tracks(?:\/([\w-]+))?)?$/);
    if (m) {
      const [, id, tracksPart, trackId] = m;
      const b = req.method === "GET" ? {} : await body(req);
      if (!tracksPart && req.method === "PATCH") {
        const p = store.renamePlaylist(user, id, b.name);
        return p ? json(res, 200, { playlist: p }) : json(res, 404, { error: "not found" });
      }
      if (!tracksPart && req.method === "DELETE")
        return json(res, 200, { deleted: store.deletePlaylist(user, id) });
      if (tracksPart && !trackId && req.method === "POST") {
        const p = store.addTrack(user, id, b.track);
        return p ? json(res, 200, { playlist: p }) : json(res, 404, { error: "not found" });
      }
      if (tracksPart && trackId && req.method === "DELETE") {
        const p = store.removeTrack(user, id, trackId);
        return p ? json(res, 200, { playlist: p }) : json(res, 404, { error: "not found" });
      }
    }
    if (url.pathname === "/api/favorites/toggle" && req.method === "POST") {
      const b = await body(req);
      return json(res, 200, { favorites: store.toggleFavorite(user, b.trackId) });
    }
    if (url.pathname === "/api/parse" && req.method === "POST") {
      const b = await body(req);
      return json(res, 200, { videoId: store.parseYouTubeId(b.input) });
    }
    return json(res, 404, { error: "not found" });
  } catch (e) {
    return json(res, 400, { error: e.message });
  }
});
if (require.main === module) server.listen(PORT, () => console.log("ChainlyMusic http://localhost:" + PORT));
module.exports = server;

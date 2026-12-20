"use strict";
// ChainlyMusic playlist store (in-memory mirror of the demo's localStorage model).
function createStore() {
  const users = new Map(); // userId -> {playlists:[], favorites:[], recent:[]}
  const ensure = (u) => {
    if (!users.has(u)) users.set(u, { playlists: [], favorites: [], recent: [] });
    return users.get(u);
  };
  let seq = 0;
  return {
    listPlaylists(user) { return ensure(user).playlists; },
    createPlaylist(user, name) {
      if (!name || !String(name).trim()) throw new Error("name required");
      const p = { id: "pl" + (++seq), name: String(name).trim().slice(0, 60), tracks: [] };
      ensure(user).playlists.push(p);
      return p;
    },
    renamePlaylist(user, id, name) {
      const p = ensure(user).playlists.find((x) => x.id === id);
      if (!p) return null;
      if (!name || !String(name).trim()) throw new Error("name required");
      p.name = String(name).trim().slice(0, 60);
      return p;
    },
    deletePlaylist(user, id) {
      const s = ensure(user);
      const before = s.playlists.length;
      s.playlists = s.playlists.filter((x) => x.id !== id);
      return s.playlists.length < before;
    },
    addTrack(user, playlistId, track) {
      const p = ensure(user).playlists.find((x) => x.id === playlistId);
      if (!p) return null;
      if (!track || !/^[A-Za-z0-9_-]{11}$/.test(track.id || "")) throw new Error("invalid youtube id");
      if (!p.tracks.some((t) => t.id === track.id)) p.tracks.push(track);
      return p;
    },
    removeTrack(user, playlistId, trackId) {
      const p = ensure(user).playlists.find((x) => x.id === playlistId);
      if (!p) return null;
      p.tracks = p.tracks.filter((t) => t.id !== trackId);
      return p;
    },
    toggleFavorite(user, trackId) {
      if (!/^[A-Za-z0-9_-]{11}$/.test(trackId || "")) throw new Error("invalid youtube id");
      const s = ensure(user);
      s.favorites = s.favorites.includes(trackId)
        ? s.favorites.filter((x) => x !== trackId)
        : [...s.favorites, trackId];
      return s.favorites;
    },
    pushRecent(user, track) {
      const s = ensure(user);
      s.recent = [track, ...s.recent.filter((t) => t.id !== track.id)].slice(0, 24);
      return s.recent;
    },
    parseYouTubeId(input) {
      input = String(input || "").trim();
      if (/^[A-Za-z0-9_-]{11}$/.test(input)) return input;
      try {
        const u = new URL(input);
        if (u.hostname.includes("youtu.be")) return u.pathname.slice(1, 12);
        if (u.searchParams.get("v")) return u.searchParams.get("v");
        const m = u.pathname.match(/\/(shorts|embed|live)\/([A-Za-z0-9_-]{11})/);
        if (m) return m[2];
      } catch (e) { /* not a URL */ }
      return null;
    },
  };
}
module.exports = { createStore };

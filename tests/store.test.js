"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { createStore } = require("../src/store");

const T1 = { id: "dQw4w9WgXcQ", title: "A", artist: "X" };
const T2 = { id: "jfKfPfyJRdk", title: "B", artist: "Y" };

test("playlist CRUD", () => {
  const s = createStore();
  const p = s.createPlaylist("zico", "Favorit");
  assert.equal(s.listPlaylists("zico").length, 1);
  s.renamePlaylist("zico", p.id, "Santai");
  assert.equal(s.listPlaylists("zico")[0].name, "Santai");
  assert.equal(s.deletePlaylist("zico", p.id), true);
  assert.equal(s.listPlaylists("zico").length, 0);
});

test("playlist name required", () => {
  const s = createStore();
  assert.throws(() => s.createPlaylist("u", "  "));
});

test("add/remove track dedupes", () => {
  const s = createStore();
  const p = s.createPlaylist("u", "Mix");
  s.addTrack("u", p.id, T1);
  s.addTrack("u", p.id, T1);
  s.addTrack("u", p.id, T2);
  assert.equal(p.tracks.length, 2);
  s.removeTrack("u", p.id, T1.id);
  assert.deepEqual(p.tracks.map((t) => t.id), [T2.id]);
});

test("invalid youtube id rejected", () => {
  const s = createStore();
  const p = s.createPlaylist("u", "Mix");
  assert.throws(() => s.addTrack("u", p.id, { id: "nope" }));
  assert.throws(() => s.toggleFavorite("u", "nope"));
});

test("favorites toggle", () => {
  const s = createStore();
  assert.deepEqual(s.toggleFavorite("u", T1.id), [T1.id]);
  assert.deepEqual(s.toggleFavorite("u", T1.id), []);
});

test("recent dedupes and caps", () => {
  const s = createStore();
  s.pushRecent("u", T1); s.pushRecent("u", T2); s.pushRecent("u", T1);
  assert.deepEqual(s.pushRecent("u", T2).map((t) => t.id), [T2.id, T1.id]);
});

test("users isolated", () => {
  const s = createStore();
  s.createPlaylist("a", "A");
  assert.equal(s.listPlaylists("b").length, 0);
});

test("parseYouTubeId forms", () => {
  const s = createStore();
  assert.equal(s.parseYouTubeId("dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(s.parseYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=4"), "dQw4w9WgXcQ");
  assert.equal(s.parseYouTubeId("https://youtu.be/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(s.parseYouTubeId("https://www.youtube.com/shorts/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(s.parseYouTubeId("https://example.com/x"), null);
});

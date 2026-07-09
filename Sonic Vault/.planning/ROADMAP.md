# SonicVault Roadmap

**Project:** Offline music player — your music, your covers, your lyrics, your rules.
**Platform:** Flutter 3.44+ (Windows/Mac/Linux/mobile)
**Build status:** Phase 1 complete — debug and release builds succeed on Windows

---

## Milestone 1: MVP

### Phase 1: MVP Foundation ✅ COMPLETE
- **Goal:** Working app shell that builds and runs on all target platforms
- **Built:** Database tables + DAOs (songs, playlists, playlist_entries), AudioService (just_audio wrapper), metadata extraction, file utilities, M3U exporter, theming + accent colors, GoRouter navigation with bottom nav shell, shared widgets, 9 comprehensive test files
- **Result:** App opens to a UI shell. All data layer and services work. UI views render but have empty `(){}` callbacks — nothing is wired to data yet.

### Phase 2: Play Your Music 🔵 CURRENT (gap closure)
- **Goal:** The user can scan their music folder, see songs in the library, browse by metadata, create playlists, and play songs.
- **Plans:** 5 plans (3 original + 2 gap closure)

**Plans:**
- [x] 02-01-PLAN.md — Data Providers + Library
- [x] 02-02-PLAN.md — Browse + Playlists + Settings
- [x] 02-03-PLAN.md — Playback Wiring
- [ ] 02-04-PLAN.md — Fix CR-01: Reactive playback providers (BLOCKER)
- [ ] 02-05-PLAN.md — CR-02 fix + Playlist rename + Minor fixes

### Phase 3: Cover Art & Equalizer
- **Goal:** Visual polish with album art display, basic equalizer with presets, and lyric support.
- **Requires:** Phase 2 complete (needs library data and playback working)

### Phase 4: Polish & Ship
- **Goal:** Performance optimization, edge case handling, mobile platform support, release builds for all targets.
- **Requires:** Phase 3 complete

---

## Phase Planning

| Phase | Status | Plans | Goal |
|-------|--------|-------|------|
| 01-mvp-launch | ✅ Complete | - | Build foundation |
| 02-play-your-music | 🔵 In Progress (gap closure) | 5 plans (3+2) | Wire UI to data |
| 03-audio-enhancements | 📋 Planned | - | Cover art, EQ, lyrics |
| 04-polish-and-ship | 📋 Planned | - | Performance, release |

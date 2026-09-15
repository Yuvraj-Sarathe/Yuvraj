# Sonic-Vault — Offline-First Music Player

**What it is:** A local music player (no streaming, no accounts, no subscriptions — just plays files off your device) built in Flutter (Google's cross-platform app framework — write once in Dart, the code compiles natively to Android, iOS, Windows, Linux, and macOS). Custom cover art, synced lyrics, playlists. Actively releasing versions — currently on v1.3.8 with 8+ point releases visible in your release history.

## The numbers
- 100 commits, 100% solo.
- 161 files, ~11,400 lines of Dart.
- 9 test-related files.
- Real release infrastructure: Windows installer script (Inno Setup — `installer.iss`), code-signing certificate files (`sonicvault.cer`, `.pfx` — these cryptographically sign your app so Windows doesn't flag it as an untrusted random .exe), a self-hosted F-Droid repo (F-Droid is the open-source Android app store — hosting your own repo for it means Android users can install and auto-update your app without going through Google Play), and Obtainium support (a tool that lets users track and auto-update apps installed outside app stores, directly from GitHub releases).

## Real assessment

This is the most operationally mature project in your account — not the most complex code, but the most complete *product*. Anyone can write an app that plays music. Very few first-years actually solve the "how does a real person install and get updates for this" problem across four operating systems. You did.

**What's actually good:**
- Code-signing your Windows builds is something most students never even learn exists, let alone do. It's a genuine security-adjacent skill (relevant to your Cyber Security major, actually) — showing you understand why an unsigned .exe triggers Windows SmartScreen warnings and users don't trust it.
- Your README is brutally honest about what's NOT finished (the 10-band equalizer UI exists but "the DSP isn't wired up yet," M3U export is "drafted but not wired into the UI"). That's exactly the kind of scope-honesty a lot of developers fake around. Good instinct — keep doing this.
- CI passing on Linux and macOS builds from a single Dart codebase, with active "testers needed" issues open, means you're running this like a real open-source release cycle, not a "push to main and hope" workflow.

**What I'd push on:**
- iOS is "still being actively worked on" per your own README, and mobile app store deployment (especially Apple's review process) is a genuinely different beast from what you've done elsewhere. If you want this on the App Store eventually, budget real time for it — Apple's rejection cycles are notoriously slow and picky.
- 9 test files for a 100-commit, 11K-line cross-platform app is on the lighter side, especially with 4 target platforms — the parts most likely to break silently across platforms (file system access, audio playback state) are exactly what's hardest to test manually every time you build.

**Bottom line:** if someone asks "can you actually ship a real product, not just code," this is the repo you show them. The release engineering here is genuinely advanced for your year.

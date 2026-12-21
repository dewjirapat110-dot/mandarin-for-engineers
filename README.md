# Mandarin for Engineers | Taiwan Edition

A Thai-first, local Mandarin practice app for an exchange semester in Taiwan. Start at the greeting lesson, try ordering tea, then rehearse how to introduce a digital power project. All modules are unlocked. No accounts, keys or backend required.

![Thai dashboard](docs/desktop.png)

[Mobile view](docs/mobile.png) · [Curriculum](docs/CURRICULUM.md) · [Audio and privacy](docs/AUDIO_AND_SPEECH.md)

## Start

Use Node 24, pnpm 11.25 and Chrome. Install pnpm with npm install -g pnpm@11.25.0 if needed.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the localhost address Vite prints. Choose a nickname and goal in Settings. The daily plan links to review, contextual sentences, listening, speaking, recall and conversation. In a lesson advance through the stages, answer the listening prompt, try recalling before revealing and explicitly complete the lesson. Review dates are set when you rate cards. Use Escape to stop synthesized audio.

```sh
pnpm lint
pnpm test
pnpm build
pnpm e2e
pnpm exec vite preview
```

Build runs strict TypeScript, Vite and the offline cache generator. Browser tests start their own loopback server on port 4193 at the repository subpath. They use installed Chrome, synthetic media and isolated profiles. Run node portable.mjs after build to write ../Mandarin.html. This standalone file uses inline assets and skips service worker installation. Browser storage for file URLs can vary. Prefer a consistent HTTPS or localhost address for ongoing use.

## Distribution

Publish only dist for static hosting. The relative Vite base and hash navigation support /mandarin-for-engineers/#lesson without rewrites. To install, open the hosted version online and wait for the service worker, then choose Install or Add to Home Screen where supported. Reload offline to verify. Close all old tabs before reopening after an update.

For a new GitHub project, authenticate GitHub CLI with gh auth login --web, check gh api user --jq .login and confirm the repository name is unused in your account. Run the commands below from this project's root only. If a repository exists already, inspect it first. Do not use --force.

```sh
gh repo create mandarin-for-engineers --public --source=. --remote=origin
gh api --method POST repos/{owner}/{repo}/pages -f build_type=workflow
git push -u origin main
```

If Pages requires a first branch, push main first, choose Settings → Pages → Source → GitHub Actions, then rerun Verify and deploy. Review Actions for success and open the environment URL. Verify #lesson, icons, reload, offline mode and audio settings there. Future updates use a branch, local tests and a merge into main. No credentials belong in this repository.

## How it works

React, TypeScript, Lucide, Vite, CSS, Dexie over IndexedDB, Papa Parse, Web Speech and MediaRecorder. The interface uses Thai by default with English and Traditional Chinese navigation. Grammar coaching and usage notes remain in Thai. Some control labels use English. Use Preferences to hide Pinyin, reveal translations on demand, enable available Zhuyin, or change playback, theme, text and motion.

IndexedDB stores settings, personal terms, notes, stars and events per browser origin. No automatic sync. In Settings use Backup JSON and save the file privately. Restore JSON replaces local data after confirmation. If downloads are blocked, expand Backup or restore as text, show the JSON, and copy it to a private UTF-8 file. Paste the full text there to restore. Export before changing devices, browser profiles or domains. Reset progress clears history while retaining vocabulary and preferences. Private windows and clearing site data can discard progress. Recordings are temporary.

Chrome desktop is the primary tested environment. Mobile Chrome layout is emulated. Safari, Firefox, Edge and installed mobile PWAs need real-device checks. Voice lists, offline audio and microphone permissions vary. Select a Mandarin fallback explicitly if needed. Optional transcription can send speech to the browser provider after confirmation. No phonetic grading.

## Extending

Edit src/words.txt and src/scenes.txt or src/tech.txt together. Append engineering scenarios to tech.txt, matching word and tip rows, grammar mapping and tags in terms.txt. Keep published positions stable. See [content conventions](docs/CONTENT_GUIDELINES.md), [review notes](docs/CONTENT_REVIEW.md), [storage](docs/DATA_MODEL.md), [architecture](docs/ARCHITECTURE.md) and [roadmap](docs/ROADMAP.md). For personal vocabulary use a UTF-8 CSV with zh,th,en,reading headers or a JSON array of the same objects. Reading is optional. Duplicate Chinese headwords are skipped on import. Vocabulary export includes the current filter. Use full Backup for notes and progress.


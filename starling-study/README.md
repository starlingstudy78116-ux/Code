# Starling Study: voiceover-first editor

Voiceover can be MP3, WAV or M4A.

## Run from Android (GitHub Codespaces, in Chrome)
1. Create an API key at console.anthropic.com (billed separately from the Claude app).
2. On github.com create a **private** repository with a README.
3. In it, choose Add file → Upload files, and upload `starling-study-v5.zip`. Commit.
4. Code → Codespaces → Create codespace. Turn on "Desktop site" if buttons are missing.
5. In the terminal:
   `unzip starling-study-v5.zip && cp -r starling-study/. . && rm -r starling-study starling-study-v5.zip`
6. `git add -A && git commit -m "Add editor" && git push`
7. Add the secret `ANTHROPIC_API_KEY` under GitHub Settings → Codespaces → Secrets, giving this repository access.
8. Command menu (≡ → View → Command Palette) → "Codespaces: Rebuild Container". Setup takes a while.
9. `npm test && npm run typecheck && npm start`
10. Ports tab → open port 3000. Keep it private.

Stop the codespace when finished, so it doesn't use up your allowance.

## Settings
- `WHISPER_MODEL=small npm start` is faster and less accurate (default `medium`).
- Pick the voiceover language on the page. Roman Hinglish and Devanagari scripts both work.

## Good to know
- Use a .txt script. Numbers written as words may show as mismatches.
- Check map locations and every label before publishing.
- Editing a scene never changes audio timing; `from` picks its first sentence.
- Images are yours to supply; make sure you have the rights.
- If a company uses this, check remotion.dev/license.

## Editing style
The planner follows the rules in `scripts/plan.mjs`; colors are in `src/theme.ts`. To switch look, change `theme` in `build/plan.json` to `teal` or `history`, then preview again.

# FocusTube

FocusTube is a tiny unpacked Chrome extension that turns YouTube into a focused search-and-watch surface:

- `youtube.com` opens to a simple search page instead of the recommendation feed.
- Search results remain visible and centered around the query.
- Watch pages hide side recommendations, end-screen suggestions, Shorts shelves, and autoplay nudges.
- The custom search UI follows YouTube's light and dark theme.
- No build step, no package install, no tracking, and no remote assets.

## Install For Development

1. Open `chrome://extensions` in Chrome or `arc://extensions` in Arc.
2. Turn on **Developer mode**.
3. Click **Load unpacked**.
4. Select this folder: `/Users/kihaahn/code/FocusTube`.
5. Open `https://www.youtube.com/`.

## Update After Changes

Because this is loaded unpacked, you do not reinstall it.

1. Edit files in `/Users/kihaahn/code/FocusTube`.
2. Open `chrome://extensions` or `arc://extensions`.
3. Click **Reload** on the FocusTube extension card.
4. Refresh any open YouTube tabs.

If a change is user-facing, update the `version` in `manifest.json` so it is easy to tell which version is loaded.

## Files

- `manifest.json` declares the Manifest V3 extension.
- `src/focustube.js` handles YouTube route changes, renders the search UI, and disables autoplay on watch pages.
- `src/focustube.css` hides recommendations and styles the focused search UI.
- `AGENTS.md` gives Codex agents the project rules for future edits.

## Test Checklist

After reloading the extension, check:

- `https://www.youtube.com/` shows only the FocusTube search experience.
- Searching navigates to `https://www.youtube.com/results?search_query=...`.
- Search result videos are still clickable.
- `https://www.youtube.com/watch?v=...` hides the right-side recommendations and end-screen overlays.
- Arc and Chrome both have the unpacked extension loaded from this same directory.

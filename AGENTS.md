# FocusTube Agent Instructions

This repo is a local unpacked Chrome extension. Keep it simple and dependency-free unless the user explicitly asks for a build system.

## Project Shape

- `manifest.json` is the source of truth for extension metadata and permissions.
- `src/focustube.js` is the only behavior script.
- `src/focustube.css` owns all YouTube overrides and FocusTube UI styling.
- The extension is loaded unpacked from `/Users/kihaahn/code/FocusTube` in Chrome and Arc.

## Editing Rules

- Prefer small, focused changes in plain JavaScript and CSS.
- Do not introduce a bundler or package manager for routine tweaks.
- Keep permissions narrow. YouTube host permissions are expected; broad permissions are not.
- Support YouTube's single-page navigation by triggering behavior on route changes and DOM mutations.
- If user-visible behavior changes, bump `version` in `manifest.json`.

## Manual Update Flow

After editing:

1. Reload the unpacked extension in `chrome://extensions`.
2. Reload the unpacked extension in `arc://extensions`.
3. Refresh open YouTube tabs.

Do not ask the user to reinstall. The existing unpacked extension should keep pointing at this directory.

## Verification

Check these pages after meaningful changes:

- `https://www.youtube.com/`
- `https://www.youtube.com/results?search_query=lofi`
- A normal `https://www.youtube.com/watch?v=...` URL

Expected behavior: home is only the FocusTube search surface, results are visible, watch pages have no side or end-screen recommendations, and searching still works from the FocusTube search bars.

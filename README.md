# arthurpodzolkin.de — portfolio

Static site (HTML/CSS/JS, no build step). Hosted on GitHub Pages.

## Edit content
- Works list: `js/works.js` (title, category, credits, video source).
- Stills: `img/<slug>.webp` (16:9, ~2000 px wide).
- Video source per work: `{ type: 'vimeo', id }`, `{ type: 'wistia', id }` or `{ type: 'mp4', src: 'video/<slug>.mp4' }`.
- Optional `loop: 'video/<slug>-loop.mp4'` plays a short muted loop inside the slider frame.
- Bio and contacts: `index.html`, section `#about`.

## Local preview
`python3 -m http.server` in this folder, then open http://localhost:8000

## Loops
`video/<slug>-loop.mp4` play in the home frame and (blurred, in sync) in the background.
The current files are placeholders generated from the stills; replace them with real 5–10 s clips
(1080p, H.264, no audio, ideally under 5 MB) keeping the same file names.

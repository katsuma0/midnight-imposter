# Midnight Imposter

Pass-the-phone party game with two modes. Static site: open `index.html`, or serve the folder (e.g. GitHub Pages).

- **Secret word**: everyone sees the same word except the imposter, who may get a vague hint. Words and their three hints live in `words.js` as `"Word|hint|hint|hint"`.
- **Locations**: everyone sees the same place and their own role there, except the spy. Places and roles live in `locations.js`.

Game logic is in `app.js`; markup and styles in `index.html`.

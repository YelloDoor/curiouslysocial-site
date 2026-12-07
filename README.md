# curiouslysocial.com

Master copy of the Curiously Social website. Netlify publishes `main` to curiouslysocial.com automatically.

## Making a change
1. Read `claude/Curiously_Social_Website_Latest.md` in the CMMDI project first.
2. Edit **`src/site.html`** only. Never edit the generated pages (`index.html`, `experiences/`, `membership/` and so on) by hand: the build overwrites them.
3. Bump the `cs-version` meta tag in `src/site.html` and add a dated line to `CHANGELOG.md`.
4. Run `npm install` (first time) and `node build.js`. It rebuilds every page and `sitemap.xml`.
5. If events, prices or membership changed, update `llms.txt` too.
6. Open a pull request. Netlify posts a preview link. Merge only after Shereen says OK.

`google10be2c46d3eb7a64.html` verifies the site in Google Search Console. Don't delete it.

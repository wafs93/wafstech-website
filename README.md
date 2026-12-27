# Wafs Tech website

A static site with no dependencies.

- `src/projects.mjs`: every project. Add or edit one here.
- `src/content.mjs`: services, tools, process and contact details.
- `assets/`: styles, script, fonts and images.
- `node build.mjs` writes `index.html`, `work/`, `sitemap.xml` and `robots.txt`.

Set `CONTACT_EMAIL` in the Vercel project settings. A production build stops without it.

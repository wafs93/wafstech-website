# Wafs Tech website

A static site with no dependencies.

- `src/projects.mjs`: every project. Add or edit one here.
- `src/content.mjs`: services, tools, process and contact details.
- `assets/`: styles, script, fonts and images.
- `node build.mjs` writes `index.html`, `work/`, `sitemap.xml` and `robots.txt`.

The built files are committed, so run the build before you push. Vercel serves them as they are.

To change the contact address, edit `src/content.mjs`.

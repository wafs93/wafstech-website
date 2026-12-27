# Wafs Tech website

A static site with no dependencies.

- `src/projects.mjs`: every project. Add or edit one here.
- `src/content.mjs`: services, tools, process and contact details.
- `assets/`: styles, script, fonts and images.
- `api/`: the project consultant and enquiry sending. Both stay off until their keys are set in Vercel.
  - Consultant: `OPENAI_API_KEY`
  - Enquiries: `RESEND_API_KEY` and `ENQUIRY_TO`
- `node build.mjs` writes `index.html`, `work/`, `sitemap.xml` and `robots.txt`.

The built files are committed, so run the build before you push. Vercel serves them as they are.

To change the contact address, edit `src/content.mjs`.

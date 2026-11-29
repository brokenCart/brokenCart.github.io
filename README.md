# brokenCart.github.io

Personal website of Yatharth Gupta. Built with Next.js (static export) and hosted on GitHub Pages.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
```

## Editing content

| What | Where |
| --- | --- |
| Intro, links, experience, volunteering, projects | `content/site.ts` |
| Writing posts | `content/writing/*.md` |
| Colours, spacing, fonts | `app/globals.css` (tokens at the top) |
| Background effect | `components/CircuitBackground.tsx` |

### Adding a post

1. Copy `content/writing/example-post.md` to `content/writing/<slug>.md`.
2. Set `title`, `date` (YYYY-MM-DD) and `tag` in the front matter.
3. Remove `draft: true`. Drafts get a page but aren't listed on the home page.

### Adding a résumé

Put the PDF at `public/resume.pdf` and set `links.resume` to `"/resume.pdf"` in `content/site.ts`.

## Deploying

1. Create a public GitHub repo named exactly **`brokenCart.github.io`** and push this project to its `main` branch.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to https://brokencart.github.io.

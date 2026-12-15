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
| Project pages (long write-ups) | `content/projects/<slug>.md` |
| Writing posts | `content/writing/*.md` |
| Colours and spacing | `app/globals.css` (tokens at the top) |
| Fonts | `app/layout.tsx` |

### Adding a post

1. Copy `content/writing/example-post.md` to `content/writing/<slug>.md`.
2. Set `title`, `date` (YYYY-MM-DD) and `tag` in the front matter.
3. Remove `draft: true`. Drafts get a page but aren't listed on the home page. The Writing section shows up there once a post is published.

### Adding a project

1. Add an entry to `projects` in `content/site.ts` with a unique `slug`, plus `repo` for the source link. Set `pinned: true` to show it on the home page; every project is listed at `/projects/`. Both follow the order in the file.
2. Write the full description in Markdown at `content/projects/<slug>.md`. It appears at `/projects/<slug>/`, which is where the project's name links. Without the file, the page shows the short description.

### Adding or ending a role

1. Add it to `experience` or `volunteering` in `content/site.ts` with a `start` month (`"2026-08"`). It shows on the home page.
2. When it finishes, add an `end` month. It leaves the home page and stays in the full list at `/experience/`, which groups roles by organisation.

### Adding a résumé

Put the PDF at `public/resume.pdf` and set `links.resume` to `"/resume.pdf"` in `content/site.ts`.

## Deploying

1. Create a public GitHub repo named exactly **`brokenCart.github.io`** and push this project to its `main` branch.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to https://brokencart.github.io.

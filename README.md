# Jaswant Kanojia — Portfolio

Personal portfolio website for Jaswant Kanojia, showcasing systems, websites,
open-source tools, experience, and contact details.

## Project structure

- `index.html` — public portfolio homepage
- `admin.html` — authenticated content-management panel
- `data/` — editable project and resume data
- `netlify/functions/` — serverless functions used by the admin panel
- `assets/` — site styles, scripts, and media
- `CHANGELOG.md` — release history

## Local preview

This is a mostly static site. Open `index.html` directly for a quick preview,
or serve the project directory with any local static web server. Netlify
functions and the admin panel require the relevant Netlify environment setup.

## Publishing

The repository is connected to `https://github.com/jass666/portfolio`.
`Push_Launcher.bat` runs `Push.ps1`, which stages the local project, creates a
timestamped commit, and force-pushes the `main` branch. Review the staged files
before publishing because the script treats the local copy as authoritative.

## Content updates

For normal portfolio content changes, update the JSON files in `data/` or use
the authenticated admin panel. Keep secrets in `.env` only; never commit them.

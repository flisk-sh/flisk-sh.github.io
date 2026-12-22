# Contributing to flisk-sh.github.io

## Set up and verify

GitHub Pages serves the tracked static files. Edit `index.html` for the landing page, `install.sh` for shell installs, `install.ps1` for PowerShell installs, and `schema.service.json` for the service schema. Preview from the root with `python -m http.server 8000`. Run `node --test scripts/*.test.mjs` and `node scripts/check-readme-links.mjs`.

## Submit a change

Fork the repository and create a branch from the default branch. Keep the change focused. Use a short commit subject such as `docs: clarify local setup` and sign off with `git commit -s`.

Open a pull request against the default branch. Explain what changed, link the issue, and list the checks you ran.

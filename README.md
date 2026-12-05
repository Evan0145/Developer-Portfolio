# Evan0145 · Developer Portfolio

I am an independent developer with a background in industrial and systems engineering. This portfolio covers quantitative research, sports data engineering, personal productivity and mobile photo workflows. The project pages include implementation summaries, system flows and captures from isolated demos.

## Run locally

Use Node.js 22 or later. The site has no third-party package dependencies.

```sh
node build.mjs
node check.mjs
node serve.mjs
```

Open [the local preview](http://127.0.0.1:4173). The build emits seven HTML pages, a local stylesheet and four screenshots. Links are relative so the same artifact works at a GitHub Pages project path.

## Deploy after owner approval

Enable GitHub Actions as the Pages source for the new portfolio repository. Review the proposed repository file list, the generated `dist/` artifact and the Git history before any push. Then run **Publish portfolio** from the approved default branch and type `publish` in its confirmation input. The workflow uploads only the verified artifact. Use the URL emitted by the deploy step and check the site at that URL before adding it to application copy. [GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

The research and application material in the local `review/` folder is for the owner. The repository and Pages artifact have different disclosure surfaces. Follow the file allowlist in the local publication checklist when selecting what to publish.

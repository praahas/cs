# IGCSE Computer Science: interactive course

Eleven chapters for Cambridge IGCSE Computer Science 0478, with activities, quizzes, exam practice and slides. It is a plain static site: no server, no accounts, no build step needed to host it.

## Put it on GitHub Pages
1. Create a repository on GitHub, for example `igcse-cs`.
2. Upload everything in this folder (keep the folder structure, and keep the `.nojekyll` file).
3. Open Settings, then Pages. Under "Build and deployment" choose "Deploy from a branch", then `main` and `/ (root)`. Save.
4. After a minute or two the site is at `https://<your username>.github.io/igcse-cs/`.

You can also open `index.html` on your own computer to try it.

## What is inside
- `index.html`, `labs.html`, `glossary.html`: the main pages
- `chapters/`: one page per chapter
- `slides/`: one PowerPoint per chapter. Each chapter page links to its deck
- `labs/`: copies of the earlier class pages, with a link back to the course. The originals were not changed
- `assets/`: styles, fonts and scripts. `pseudo.js` runs the pseudocode and SQL
- `src/`: the content and the scripts that build the pages and decks

## Change the content
Slides and pages both come from `src/content/chNN.js`. For a quick fix, edit the HTML page or the PowerPoint directly. To change both at once:

```
npm install pptxgenjs sharp
node src/check-content.js   # runs every code sample and checks its output
node src/build-site.js
node src/build-decks.js     # also needs apply_theme.js, set with the APPLY_THEME variable
```

Student progress is saved only in the student's own browser.

# QuizLiberal

**Diagnostic libéral**: 64 questions, one at a time, that place you on the *pyramide de la Liberté*, from étatiste to anarcho-capitaliste.

Live at **https://www.libertarien.net/QuizLiberal/** (`www.quizliberal.xyz` redirects there), and in English at **https://www.libertarien.net/QuizLiberal/en/**.

## How it works

A static page with no server code and no database:

- `site/index.html` holds the intro, quiz and result views (hash routes: none, `#questions`, `#resultat`). `site/en/index.html` is the same page in English: a change to one is made in the other too.
- `site/diagnostic.js` serves both pages. It holds the 64 questions in French and English, their scoring letters and `diagnose()`; `T` holds the other texts it displays. `<html lang>` decides the language, and the saved answers are shared, so visitors can switch language in the middle of the quiz. Answers are scored in the browser and saved in `localStorage`, so visitors can stop and resume. Nothing is sent anywhere.
- `site/pyramide0.jpg` to `pyramide5.jpg` are the pictures of the results; the English ones end in `-en.jpg`.
- `site/apercu.png` and `apercu-en.png` are the pictures shown by social networks: snapshots of the two start pages. When a start page changes, run `.\apercu.ps1` and raise the `?v=` of `og:image` in both pages.
- `site/diagnostic.css` follows the libertarien.net design (flame gradient, IBM Plex Sans, Bricolage Grotesque) with light and dark modes.
- The top bar is the one of libertarien.net: `/barre`, from the MDL project (`web/barre.js`, links in `web/menu.json`). Nothing to change here when the menu changes. In a local preview the page keeps its own simple header.
- `site/.htaccess` sets HTTPS and caching, and keeps libertarien.net's single-page fallback away from `/QuizLiberal/`.

## Preview locally

```powershell
.\preview.ps1
```

Then open http://localhost:8765/QuizLiberal/.

## Publish

```powershell
.\deploy.ps1 -LibertarienUser <SiteGround SSH username of libertarien.net>
```

This uploads `site/` to `public_html/QuizLiberal` over SSH. The previous version is saved in `~/quizliberal-backups/` on the server first. When you change `diagnostic.css` or `diagnostic.js`, bump its `?v=` number in `index.html` and `en/index.html` so browsers fetch the new file.

`redirection-churchofzer/.htaccess` is the redirect left in the old `churchofzer.com/Diagnostic/` folder. [MIGRATION.md](MIGRATION.md) explains the move from churchofzer.com and the redirects in place.

## Credits

Fonts: IBM Plex Sans and Bricolage Grotesque, both under the SIL Open Font License.

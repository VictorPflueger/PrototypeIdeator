# Vici, copied into this prototype

These files come unchanged from Vici 2.0.0, Victor Pflüger's design system
(<https://victorpflueger.github.io/ViciDesign/index.html>), as it stands on main at commit **`bc5a0e6`**
(7 December 2026). No tag v2.0.0 existed on that day, so the whole batch of prototypes moved to Vici 2.0
pins this one commit. `dist/` and `assets/` are ViciDesign's two folders, copied whole, as the prototype
brief's first step asks. The page loads these files from here rather than from a CDN, so everything it
needs comes from this site alone.

| Folder or file here | What it is |
|---|---|
| `dist/vici.min.css`, `dist/vici.css` | Vici's stylesheet: tokens, light and dark theme, components, icons |
| `dist/vici.js` | Vici's script: theme toggle, tooltips, the How it works guide, key figures, reports |
| `dist/vici-theme.js` | Applies the remembered theme before the first paint, as a file of its own |
| `dist/tokens.json`, `dist/vici-tokens.css` | Vici's token values, light and dark, for scripts and tests |
| `dist/vici-icons.svg` | The icon sprite |
| `assets/fonts/` | Source Serif 4, Source Sans 3 and Source Code Pro, with their licences |
| `assets/brand/`, `assets/logo/` | Victor's portrait for the byline and his logo |
| `assets/marks/` | LinkedIn's mark, with where it comes from and how it may be used |
| `assets/docs/` | Pictures Vici's own documentation uses |
| `LICENSE` | Vici's licence |

Never edit these files; a fix belongs in Vici and comes here from its main. `tests/vici.mjs` compares every
file with a ViciDesign checkout at the commit above, which the GitHub Actions workflow names too.

**Licence.** `LICENSE` covers all of it: Vici's code is MIT-licensed; the Source fonts are under the SIL
Open Font License; Victor Pflüger's name, portrait and logo are reserved for his own use; LinkedIn's logo
belongs to LinkedIn.

**Updating.** Run `node tools/update-vici.mjs` with a ViciDesign checkout beside this repository at the
commit to take: it replaces `dist/` and `assets/` with that checkout's and names its commit here and in the
workflow. Then run the tests and look at the page in light and dark.

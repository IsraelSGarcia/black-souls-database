# Black Souls Database

A comprehensive, client-side web database for exploring game data across the **Black Souls** series. Currently includes full datasets for **Red Riding Woods**, **Black Souls I**, and **Black Souls II**, featuring live search, clickable cross-references, detailed mechanical breakdowns, authentic game icons/artwork, and community discussions.

🌐 **Live Website**: [https://israelsgarcia.github.io/black-souls-database/](https://israelsgarcia.github.io/black-souls-database/) — No installation required.

## Features

### Multi-Game & Navigation
- **Three Supported Games**: Explore **Red Riding Woods** (`rrw`), **Black Souls I** (`bs1`), and **Black Souls II** (`bs2`).
- **Hierarchical Navigation**: Navigate smoothly from Games → Core/Others Sections → Item Details, with an Up button (`↑`) and clickable header title.
- **Shareable Hash URLs & History**: Deep-linkable hash routes (`#/<game>/<section>/<id>`, `#/activity`), browser back/forward history with scroll restoration, and middle-click support to open cards in a new tab.
- **Context-Aware Help**: Dynamic help modal (`?`) that adapts to your current view or database section.

### Database Coverage

#### Core Sections
| Section | Black Souls I | Black Souls II | Red Riding Woods | Description |
| :--- | :---: | :---: | :---: | :--- |
| **Skills** | 307 | 990 | 148 | Skills, spells, damage formulas, effects, messages, and notes |
| **States** | 70 | 252 | 46 | Status effects, buffs, debuffs, traits, and removal conditions |
| **Weapons** | 256 | 371 | 97 | Weapons, parameter bonuses, traits, prices, and types |
| **Armors** | 112 | 241 | 64 | Armor, accessories, defensive stats, traits, and prices |
| **Enemies** | 257 | 524 | 92 | Enemies, base stats, action patterns, drops, rewards, and battler art |
| **Items** | 340 | 246 | 53 | Consumables, key items, effects, and usage conditions |
| **Elements** | 12 | 18 | 10 | Damage elements and associated skills, items, equipment, and traits |
| **Stats** | — | — | — | Reference guide for Standard, Extended, and Special Parameters |

#### Supplementary ("Others") Sections
| Section | Black Souls I | Black Souls II | Red Riding Woods | Description |
| :--- | :---: | :---: | :---: | :--- |
| **Actors** | 24 | 99 | 3 | Playable characters and party members with face graphics |
| **Classes** | 22 | 49 | 9 | Character classes, stat growth curves, traits, and skill learnings |
| **Common Events** | 215 | 351 | 18 | Global common event scripts and dialogue/comment lines |
| **Developer Comments** | 1,287 | 1,403 | 30 | In-editor developer comments extracted from game events |
| **Locations** | 150 | 410 | 53 | Map locations and hierarchy |
| **Scripts** | 179 | 2,564 | 74 | Database formula scripts and event script calls |
| **Troops** | 288 | 584 | 83 | Enemy encounter groups and formations |

### Search & Cross-Referencing
- **Live Relevance-Ranked Search**: Instant, case-insensitive filtering as you type across names, descriptions, messages, notes, and section-specific fields.
- **Clickable Cross-References**: References to skills, states, weapons, armors, items, enemies, elements, and other entities inside descriptions, notes, and formulas link directly to their detail views.
- **"Referenced By" Back-Links**: Automatically lists where each entity is referenced across skills, states, equipment, enemies, classes, locations, common events, and troops.

### Data Presentation & Translations
- **Manual Japanese-to-English Translations**: Game text, tags, names, notes, locations, common events, and developer comments are translated using curated local dictionaries and pattern rules (no online/machine translation APIs).
- **Show Original Toggles**: Inspect original Japanese text, raw damage formulas, and raw technical effect/trait data alongside translated views.
- **ID Reference Resolution**: Numeric ID references (e.g., `Skill #92`, `State #17`) are automatically resolved to readable entity names.
- **Game-Specific Visual Assets**: Game-specific icon sprite sheets (`IconSet-bs1.png`, `IconSet-bs2.png`, `IconSet-rrw.png`), hero banners, enemy battlers (`app/Battlers/`), and actor face portraits (`app/Faces/`).
- **Responsive Design**: Two-column split view on desktop (`>1024px`) and mobile-friendly single-panel navigation on smaller viewports.

### Community Comments & Recent Activity
- **Giscus Comments**: Embedded GitHub Discussions-powered comment threads on the home page, game menus, sections, and individual entity pages.
- **Recent Activity Feed**: Dedicated `#/activity` view backed by `app/recent-comments.json`, automatically updated by GitHub Actions whenever discussions or comments change.

## How to Use

### Option 1: Use the Live Website (Recommended)
Visit **[https://israelsgarcia.github.io/black-souls-database/](https://israelsgarcia.github.io/black-souls-database/)** — no installation or setup required.

### Option 2: Run Locally
Serve the `app/` directory with a local HTTP server so all features (including `fetch('recent-comments.json')` for Recent Activity) work without `file://` CORS restrictions:

```bash
# Using Node.js http-server
npx http-server app -p 8000

# Or using Python
python -m http.server 8000 --directory app
```

Then open `http://localhost:8000` in your browser.

### Navigation Flow
1. **Choose a Game or Recent Activity**: Select **Red Riding Woods**, **Black Souls I**, **Black Souls II**, or **Recent Activity** from the landing page.
2. **Pick a Section**: Choose a core section or open **Others** for supplementary project data.
3. **Browse & Search**: Filter items in real time using the search bar.
4. **Inspect Details & Links**: Select an item to view stats, formulas, effects/traits, cross-references, "Referenced By" lists, and community comments.
5. **Toggle Originals / Open Help**: Use "Show Original" buttons for raw Japanese text or formulas, and click `?` in the header for context-aware help.

## Project Structure

```text
black-souls-database/
├── .github/workflows/
│   ├── deploy.yml                        # Deploys app/ to GitHub Pages with SHA cache-busting
│   └── update-recent-comments.yml        # Syncs recent GitHub Discussions to app/recent-comments.json
├── app/                                  # Static web application & data pipeline scripts
│   ├── index.html                        # Application HTML shell
│   ├── style.css                         # Responsive dark-theme styles
│   ├── script.js                         # Client-side routing, search, rendering, Giscus integration
│   ├── data.js                           # Combined client-side dataset (`gamesData`, generated)
│   ├── processed-data.json               # Combined processed JSON dataset (generated)
│   ├── recent-comments.json              # Cached recent community comments feed
│   ├── process-mv-converted-data.js      # Main data processor, translator, and verifier
│   ├── process-ruby-marshal-data.js      # .rvdata2 Ruby Marshal to JSON converter
│   ├── extract-scripts.js                # Script extraction utility for Scripts.json
│   ├── extract-mock-project-scripts.js   # Script extraction utility for mock VX Ace project
│   ├── update-recent-comments.js         # GitHub GraphQL script to update recent-comments.json
│   ├── package.json                      # Node.js metadata and processing scripts
│   ├── IconSet*.png                      # Game-specific icon sprite sheets
│   ├── *-hero.png                        # Game card hero images
│   ├── Battlers/                         # Enemy battler sprites (bs2 root, bs1/, rrw/)
│   ├── Characters/                       # Character sprites
│   └── Faces/                            # Actor face graphics (bs1/, bs2/, rrw/)
├── docs/                                 # Methodology, verification, and CLI documentation
│   ├── Data_Analysis_Methodology.md      # Fact vs. inference extraction methodology
│   ├── Data_Certainty_Analysis.md        # Certain vs. inferred data analysis
│   ├── Source_Verification_System.md     # Source requirement & validation rules
│   ├── Verified_Mappings_With_Sources.md # Documented engine/editor mappings
│   └── process-data-usage.md             # CLI flags and reporting guide for data processing
├── original-data/                        # Source game data per title
│   ├── bs1/                              # Black Souls I (mv-converted/ & ruby-marshal-converted/)
│   ├── bs2/                              # Black Souls II (mv-converted/ & ruby-marshal-converted/)
│   ├── rrw/                              # Red Riding Woods (mv-converted/ & ruby-marshal-converted/)
│   ├── screenshots/                      # RPG Maker editor screenshots for source verification
│   └── Ruby-Marshal-Converted-vs-MV-Converted-Data-Comparison-Report.md
├── giscus.json                           # Giscus comment ordering configuration
├── LICENSE                               # GNU General Public License v3.0
└── README.md                             # This file
```

## Data Processing & Verification

The database is generated from RPG Maker VX Ace binary data (`.rvdata2`) and converted JSON files (`original-data/<game>/mv-converted/`).

### Setup
Requires Node.js (`>=12.0.0`):

```bash
npm install --prefix app
```

### Processing Commands

#### 1. Process MV Converted Data (Builds Web App Dataset)
```bash
npm run process-mv-converted-data --prefix app
# or
node app/process-mv-converted-data.js
```

This script processes `bs1`, `bs2`, and `rrw` from `original-data/<game>/mv-converted/`:
1. Parses `System.json`, `Skills.json`, `States.json`, `Weapons.json`, `Armors.json`, `Enemies.json`, `Items.json`, `CommonEvents.json`, `Actors.json`, `Classes.json`, `MapInfos.json`, `Troops_fixed.json` / `Troops.json`, `_scripts.txt`, and `_comments.txt`.
2. Applies pattern-based tag translations and local dictionary translations (`jpToEnDictionary`, `translations`, etc.).
3. Resolves numeric ID references to entity names.
4. Runs automated checks for untranslated Japanese text, unresolved ID references, missing cross-references, unverified mappings, and ignored data IDs/values.
5. Writes combined outputs to `app/processed-data.json` and `app/data.js`.

See [docs/process-data-usage.md](docs/process-data-usage.md) for optional reporting flags such as `--report-ignored`.

#### 2. Convert Ruby Marshal Data (`.rvdata2` → `.json`)
```bash
npm run process-ruby-marshal-data --prefix app
# or pass specific game IDs:
node app/process-ruby-marshal-data.js bs1 bs2 rrw
```

Uses `@savannstm/marshal` to convert binary `.rvdata2` files inside `original-data/<game>/ruby-marshal-converted/` into JSON.

#### 3. Update Recent Comments (CI / GitHub Token Required)
```bash
node app/update-recent-comments.js
```

Queries the GitHub GraphQL API (`GITHUB_TOKEN` and `GITHUB_REPOSITORY` required) to refresh `app/recent-comments.json` from repository Discussions.

### Data Verification Methodology
All engine mappings (parameter IDs, trait codes, effect codes, scope/hit/damage types) follow strict source verification rules documented in `docs/`:
- **[Data Analysis Methodology](docs/Data_Analysis_Methodology.md)**
- **[Data Certainty Analysis](docs/Data_Certainty_Analysis.md)**
- **[Source Verification System](docs/Source_Verification_System.md)**
- **[Verified Mappings With Sources](docs/Verified_Mappings_With_Sources.md)**

## Deployment (GitHub Pages)

Deployment is automated via GitHub Actions:
- [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs on pushes to `main`/`master` and after `Update Recent Comments` completes. It copies `app/` to `_site/`, rewrites `?v=...` asset query parameters in `index.html` to the commit SHA (`${GITHUB_SHA::12}`) for cache-busting, adds `.nojekyll`, and deploys to GitHub Pages.
- [`.github/workflows/update-recent-comments.yml`](.github/workflows/update-recent-comments.yml) runs on GitHub Discussion events to keep `app/recent-comments.json` up to date.

## Credits

**Red Riding Woods**, **Black Souls I**, and **Black Souls II** are created by **Eeny, meeny, miny, moe?** (えにみに？).

This database is an unofficial fan-made tool for exploring game data. All game assets and data belong to their respective creators.

## License

Licensed under the **GNU General Public License v3.0 (GPL-3.0)** — see [LICENSE](LICENSE) for full terms.

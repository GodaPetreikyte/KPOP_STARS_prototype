# Idol Stage — TutoBits release

Builds the whole game (onboarding, hub, map, wardrobe, Training, concerts) as one HTML file under the host's
5,000,000-byte cap, with the html-games skill's `export_single.py`.

    build.cmd <out.html> [--draft]

Needs Python (Pillow, fontTools), Node 22+, ffmpeg, and the skill (`SKILL_SCRIPTS`: its `scripts` folder).

| File | What it does |
|---|---|
| `prep_assets.py` | trims the Spine rig to the poses the game plays, subsets the fonts (width axis pinned), writes the songs' bundle; all into `build/` |
| `make_config.py` | writes `export_config.json`: asset rules (WebP sizes, Opus audio, drops) and the source patches (ready message, hidden load, debug panel removed, the host's left strip and corner boxes) |
| `post_pack.py` | strips comments and indentation, and packs the data URIs denser (decoded at load); holds the byte cap |
| `adapter.mjs` | the host check's adapter: plays onboarding, hub, map, wardrobe, Training and a concert, and lists the controls, HUD and background |
| `kit_shots.mjs` | frames for the kit (`make_kit.py`): a concert wide shot, the cover title, Mina's close-up for the icon |

The upload folder is `../../idol-stage-release/`. Check it with the skill's `release_checks.py` (adapter above,
`--rebuild "<this folder>\build.cmd" "{out}"`, `--allow "AudioContext was not allowed to start"`).

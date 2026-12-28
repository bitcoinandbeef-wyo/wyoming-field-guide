# Wyoming high country field guide

A walkable 3D world and field guide for the Wind River, Teton and Absaroka ranges of western Wyoming.

It covers 213 species: trees, wildflowers, medicinal and edible plants, mushrooms, fish, birds and mammals. Each has real photographs. Birds and most mammals have real recordings, and mammals have prints drawn to scale. There are also study guides, quizzes, fishing by area, herbal recipes and backcountry skills.

> **Do not eat anything identified only from this guide.** Many edible plants and mushrooms have dangerous look-alikes. Confirm every find with a local expert. The map is not for navigation.

## Run it

It is a plain website with no build step and no dependencies. Serve the folder and open it in a browser that supports WebGL2:

```
python3 -m http.server 8000
```

Then go to http://localhost:8000. Opening `index.html` directly from disk will not load everything.

To host it, point any static host at the root of this repo with no build command.

## What is where

| Path | What it holds |
|---|---|
| `index.html`, `app.js` | The page, species cards and controls |
| `engine.js`, `world.js`, `places.js` | The 3D renderer, the landscape and where things live |
| `species-*.js`, `fish.js` | Facts for every species |
| `models.js`, `birds.js`, `mammals.js`, `mammals/` | 3D plants, birds and mammals |
| `terrain/` | Real elevation, aerial colour and land cover for ten areas |
| `gallery.js`, `gallery/`, `photos.js`, `photos/` | Photographs and their credits |
| `sounds.js`, `sounds/` | Recordings and their credits |
| `prints.js`, `prints-*.webp` | Print and track drawings |
| `study.js`, `field.js`, `tips.js`, `knots.js`, `recipes.js` | Study guides, quizzes, foraging, knots and recipes |
| `tools/` | The scripts used to make the assets. Not needed to run the guide |

The scripts in `tools/` are kept as they were used. They contain fixed folder paths, need Python with NumPy, OpenCV and Pillow, or Node, and some need source downloads that are not in this repo.

## Credits and licences

The photographs and recordings belong to the people who made them. Each keeps its own licence, listed in [CREDITS.md](CREDITS.md). Many need credit, some need changes shared under the same licence, and some are **for non-commercial use only**. Check the entry before you reuse a file.

- Elevation, aerial photography, land cover and place names: US Geological Survey and partners, public domain
- Bark, leaf, stone, ground and sky scans: [Poly Haven](https://polyhaven.com), CC0

No licence has been chosen yet for the code and writing.

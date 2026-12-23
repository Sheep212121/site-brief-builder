# Motion techniques from the Pinterest board "艺术" (18 video pins)

Watched 2026-12-15. Each row says what moves and how to build it ourselves (no paid libraries).

| # | Technique | Seen in | How to build | Fits |
|---|---|---|---|---|
| 1 | Photo grows from a rounded card to full screen on scroll | Siena Film | sticky wrapper; scroll progress drives `clip-path: inset()` / scale + radius | any hero or main photo |
| 2 | Sections stack like cards, each slides over the last | Siena Film | `position: sticky; top: 0` on each panel, slight scale-down of the one underneath | services, projects |
| 3 | Big word sits behind the subject (text "in" the photo) | Travel (NAMIBA/SLOVAKIA), Arch (Discover New Places) | photo, giant text, then a cut-out PNG of the subject on top; parallax between layers | tourism, property, product |
| 4 | Full-screen slider: slides change with a giant title, counter 01/04 | Travel, Starry Night, Slider Revolution | crossfade + text slide-up, auto-advance, dots/counter | hero for tourism, events |
| 5 | Slide-in detail panel: hero title shrinks to the left, cards slide in from right | Travel (SLOVAKIA) | click "See details" toggles state; transform + opacity transitions | destinations, services |
| 6 | Giant-number scroll story ("1, 2, 3…") with a screen card in front | Top 5 immersive scroll | sticky stage; number and card swap per step | process, top-N lists |
| 7 | Vertical editorial text + photo parallax, pink blocks drifting | Editorial / Lookbook | rotated serif headline; layers move at different speeds on scroll | fashion, beauty, salons |
| 8 | Curved 3D photo carousel, click opens a full view | Photo gallery (Manjesh) | cards on `rotateY` around a cylinder (`perspective`), drag/scroll rotates | tourism, food, portfolio |
| 9 | Cards orbit a light in a spiral; click opens one | Heyday agency | cards on an ellipse path, CSS transform per frame | agencies, portfolios |
| 10 | 3D stacked / fanned cards that spread on scroll | LE:MA, Wallet (Switch up to…) | cards with `rotateX/rotateZ` offsets; scroll spreads the gap | fintech, product, portfolio |
| 11 | Bento grid of tiles that pop in one by one | Wallet (second half) | grid; staggered scale+fade on enter | features, SaaS |
| 12 | Walking character over a sideways project strip | Portfolio (PixlPin) | horizontal marquee + looping sprite/video | playful brands only |
| 13 | List of names; hover row turns white and shows a thumbnail | Clean portfolio (Taste/Era of Arc) | row hover: background flips, image slides in beside text | projects, menus, clients |
| 14 | Giant brand word filling the screen, then pop-art panels | WarholArts | huge type at 100vw, sticky sections with colour change | events, exhibitions |
| 15 | Book/product detail: cover opens into excerpt, shelf slides in | Murakami book site | click swaps panels with transforms | shops, publishers |
| 16 | Streaming-style hero: big background swaps when a thumbnail is chosen | Knight Fall / Stranger Things | thumbnails row; active one crossfades the backdrop | restaurants (dishes), venues, courses |
| 17 | Glowing flowing lines behind steps / statement text | Trading site (How does it work) | animated SVG paths or canvas gradient strokes | finance, tech |
| 18 | Rotating dial + giant footer wordmark | LE:MA | scroll rotates a disc; footer word at 20vw+ | agencies |

Skipped: the 3-second animated poster (Worth it for the wag) — not a website.

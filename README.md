# Donglin Yang — Homepage

The homepage uses the selected Gridfolio (B) layout. Run `npm run build` and `npm run dev`, then open `http://127.0.0.1:4173/`. The former `/designs/` and `/designs/b/` addresses redirect to the homepage; the other design candidates have been removed.

Source: `homepage/` contains the stylesheet, silent canvas artwork, publication interactions. `scripts/render-homepage.mjs` and `scripts/render-complete-profile.mjs` render the page. Research, news, awards, and education content lives in `homepage-content.mjs`; papers live in `publications.json`.

The page shows all publications together without category filters and includes all academic content, citation dialog/copy/download, a silent four-icon footer playground. `npm run check` verifies content coverage, citations, local assets, navigation, and redirects.

Visual references: [Piyush’s footer](https://piyushc.com/), [Krishna’s typography and paint interaction](https://krishnagupta.web.app/), and [Priyanshu’s portfolio layout](https://www.upriyanshu.tech/) ([source](https://github.com/GitHpriyanshu23/priyanshu-portfolio)). The interactive landscape is original canvas artwork. The earlier homepage referenced [RyanHTR](https://ryanhtr.github.io/) and [Ziqin Wang](https://wz7in.github.io/).

Deployment uses GitHub Pages through `.github/workflows/pages.yml`. Commit generated `dist/` files with source changes.

Paper cards use responsive WebP thumbnails from `homepage/assets/papers/`. After changing a paper image, regenerate them with `python3 scripts/optimize-paper-images.py` (requires Pillow with WebP support), then build. Originals remain in `dist/assets/`; normal builds copy the prepared thumbnails without requiring Python. The first two paper images load eagerly; later cards load lazily.

Education uses a compact expandable list. The Beihang emblem is from the university’s [official emblem page](https://xcb.buaa.edu.cn/info/1032/1631.htm).

The moon/sun button beside the name switches between light and dark modes. On each page visit, the initial theme uses the visitor's local browser time: light from 07:00 to 18:59, dark otherwise. Time is sampled once before the stylesheet loads; the theme does not change automatically during the visit. Manual choices apply to the current page visit.

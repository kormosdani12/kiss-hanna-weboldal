# Kiss Hanna festőművész weboldala (Körterem)

A gyökérben lévő fájlok (`index.html`, `oldal-*.js`, `oldal-*.css`, `assets/`, `megosztas.jpg`) a kész, élő oldal: ezeket a build készíti, kézzel ne szerkeszd.

Szerkesztés a `forras/` mappában:
- `src/data.js`: festmények adatai (cím, méret, év, ár, `statusz: "elado"` vagy `"elkelt"`)
- `src/a/index.html`: az oldal szövegei

Utána: `cd forras && npm install && npm run kesz`, majd a `forras/kesz/` tartalmát másold a gyökérbe (a régi `oldal-*` és `assets/` fájlok helyére).

Az előző oldal a `regi-oldal` ágon van meg.

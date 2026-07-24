# Kiss Hanna — Festőművész weboldal

Modern, letisztult, reszponzív egyoldalas portfólió- és értékesítő weboldal egy
festőművész számára. Statikus **HTML / CSS / vanilla JS** — nincs build lépés, bármilyen
webtárhelyen (vagy akár lokálisan) futtatható.

## Megnyitás / futtatás

A `js/*.js` fájlok `file://` protokollon a legtöbb böngészőben is működnek, de a
biztos működéshez indíts egy egyszerű helyi szervert a projekt mappájában:

```bash
python3 -m http.server 8000
# majd nyisd meg: http://localhost:8000
```

## Fájlszerkezet

```
index.html          – teljes oldal (nav, hero, rólam, galéria, kapcsolat, footer, lightbox)
css/style.css       – design rendszer (CSS változók) + minden stílus
js/data.js          – ⭐ TARTALOM: művész-adatok + festmények (ezt szerkeszd!)
js/gallery.js       – galéria-grid + lightbox modal
js/form.js          – kapcsolati űrlap: EmailJS + validáció
js/main.js          – nav, mobil menü, tartalom-injektálás, fade-in animációk
images/portrait.svg – művész portré (cseréld valós fotóra)
images/paintings/   – festmény-képek
```

## Új festmény hozzáadása

Nyisd meg a `js/data.js` fájlt, és másolj egy új objektumot a `FESTMENYEK` tömbbe:

```js
{
  id: "kh-07",                              // egyedi azonosító
  cim: "Festmény címe",
  kep: "images/paintings/festmeny-07.jpg",  // tedd a képet az images/paintings mappába
  alt: "Rövid, leíró alt szöveg",           // akadálymentesség + SEO
  meret: "60 × 80 cm",
  technika: "Olaj, vászon",
  ev: 2024,
  ar: 150000,        // tárolható, de a weboldalon NEM jelenik meg
  statusz: "elado",   // "elado" vagy "elkelt"
  leiras: "Néhány mondatos leírás a festményről."
}
```

A galéria, a lightbox részletes nézet és a kapcsolati űrlap legördülője **automatikusan**
frissül — máshol nem kell módosítani semmit.

> **Árak:** a weboldal szándékosan nem jeleníti meg az árat, csak az `Eladó` / `Elkelt`
> státuszt és az „Ár egyeztetés szerint" feliratot. Az `ar` mező csak nyilvántartásra van.

## Művész-adatok szerkesztése

Szintén a `js/data.js` tetején, a `MUVESZ` objektumban: név, mottó, életrajz (2 bekezdés),
e-mail, telefon, Instagram/Facebook URL, és a hero festmény azonosítója (`heroFestmenyId`).

## Képek cseréje

- A placeholder festmények `.svg` fájlok. Valós képnél tedd a fájlt az
  `images/paintings/` mappába (ajánlott: optimalizált `.jpg`/`.webp`, ~1200 px), és
  írd át az elérési utat a `data.js`-ben.
- A portréhoz cseréld le az `images/portrait.svg`-t (vagy adj meg új fájlnevet az
  `index.html` `about__media` blokkjában).
- A galéria-képek `loading="lazy"` attribútummal töltődnek (gyors betöltés).

## Kapcsolati űrlap — EmailJS beállítás

Az űrlap [EmailJS](https://www.emailjs.com/)-en keresztül küld e-mailt, backend nélkül.

1. Regisztrálj az EmailJS-en, és hozz létre egy **Email Service**-t és egy **Email
   Template**-et.
2. A template tartalmazza ezeket a változókat: `{{name}}`, `{{email}}`, `{{phone}}`,
   `{{painting}}`, `{{message}}`.
3. Nyisd meg a `js/form.js` fájlt, és töltsd ki a `CONFIG` értékeit:

   ```js
   const CONFIG = {
     SERVICE_ID:  "service_xxxxxxx",
     TEMPLATE_ID: "template_xxxxxxx",
     PUBLIC_KEY:  "xxxxxxxxxxxxxxx"
   };
   ```

**DEMO mód:** amíg a fenti értékek a placeholder `YOUR_...` szövegek, az űrlap validál és
sikeres visszajelzést mutat, de **nem** küld e-mailt (a beküldött adatok a böngésző
konzoljában láthatók). Így a beállítás előtt is tesztelhető a felhasználói élmény.

## Testreszabás

- **Színek / betűtípusok:** `css/style.css` legtetején, a `:root` blokkban lévő CSS
  változók (`--bg`, `--accent`, `--serif`, …).
- **Szövegek a szekciókban** (címek, feliratok): `index.html`.

## Technikai jellemzők

- Teljesen reszponzív (mobil / tablet / desktop), hamburger menü mobilon.
- SEO alapok: `title`, `meta description`, Open Graph, `alt` minden képen.
- Akadálymentesség: szemantikus HTML, billentyűzet-navigáció, fókuszcsapda a modálon,
  `aria` attribútumok, `prefers-reduced-motion` támogatás.
- Finom fade-in animációk görgetésre (`IntersectionObserver`).

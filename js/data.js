/* =========================================================
   ADATOK — ezt a fájlt szerkeszd új tartalomhoz!
   ---------------------------------------------------------
   Új festmény hozzáadása: másolj egy objektumot a FESTMENYEK
   tömbben, és töltsd ki a mezőket. A galéria, a lightbox és a
   kapcsolati űrlap legördülője automatikusan frissül.

   A `swatch` és `pigment` mezők a festmény domináns színét és egy
   Colour Index-stílusú pigmentkódot adnak meg — ez jeleníti meg a
   galéria-kártyákon és a lightboxban a kis "színmintát", ami a
   festő paletta-rendszerét idézi (nem sorszám, hanem anyagazonosító).

   ⚠️ A méret (meret) és az év (ev) mezők egyelőre BECSÜLT értékek —
   a valós adatokkal (pontos cm, készítés éve, ár) cseréld le, amint
   rendelkezésre állnak.
   ========================================================= */

const MUVESZ = {
  nev: "Kiss Hanna",
  motto: "Olyan festmény, amit sehol máshol nem találsz — minden alkotás egyetlen példányban készül, kézzel, vászonra álmodva.",

  // Rólam szöveg — 2 bekezdés, tegező, barátságos hangnem
  eletrajz: [
    "Évek óta festek nap mint nap, és minden vászon egy új történetet mesél el. Nem gyártok sorozatokat: minden alkotásom egyedi, megismételhetetlen darab, amit egyszer festek meg — és utána soha többé. Amit tőlem kapsz, azt senki más nem akaszthatja a saját falára.",
    "Minőségi alapanyagokkal dolgozom, hogy a színek évek múlva is olyan élénkek maradjanak, mint az első napon. Minden megvásárolt festményhez aláírt eredetiségigazolást és gondozási útmutatót adok — hogy biztos lehess benne: igazi, egyedi művet választottál."
  ],

  // Bizalom-építő statisztikák a hero szekcióban
  stats: [
    { szam: "6+", label: "év tapasztalat" },
    { szam: "100%", label: "kézzel festett, egyedi darab" }
  ],

  // Elérhetőségek (FIKTÍV DEMO-ADAT — cseréld a valósra)
  email: "hello@kisshanna.hu",
  telefon: "+36 30 123 4567",
  instagram: "https://instagram.com/",
  facebook: "https://facebook.com/",

  // Hero festmény: egy festmény id-ja a FESTMENYEK közül
  // (portré-arányú képet érdemes választani, hogy a magas hero-keretben
  // ne vágja le a lényeget az object-fit:cover)
  heroFestmenyId: "kh-07"
};

const FESTMENYEK = [
  {
    id: "kh-01",
    cim: "Aranyfényű csokor",
    kep: "images/paintings/festmeny-01.jpg",
    alt: "Sárga-narancssárga virágcsokor festése egy kerek vázában, meleg földtónusú háttér előtt",
    meret: "24 × 32 cm",
    technika: "Gouache, papír",
    ev: 2025,
    ar: null,
    statusz: "elado",
    swatch: "#C9932E",
    pigment: "PY42 · Napsárga föld",
    leiras: "Egy csendes délután hangulata — meleg sárga és borostyán szirmok bontakoznak ki egy kerek agyagvázából. Ez a darab azonnal otthonossá varázsol egy világos nappalit vagy étkezőt."
  },
  {
    id: "kh-02",
    cim: "Mezei ösvény",
    kep: "images/paintings/festmeny-02.jpg",
    alt: "Pasztellel festett táj naplementében, virágos mezei ösvénnyel",
    meret: "21 × 29 cm",
    technika: "Olajpasztell, papír",
    ev: 2025,
    ar: null,
    statusz: "elado",
    swatch: "#C97A8A",
    pigment: "PV19 · Alizarin",
    leiras: "Egy vadvirágos ösvény, ahogy a nap lemenőben aranyba és rózsaszínbe vonja a mezőt. Ezt a képet nézve szinte érzed a nyárvégi levegő illatát."
  },
  {
    id: "kh-03",
    cim: "Régi falu",
    kep: "images/paintings/festmeny-03.jpg",
    alt: "Akvarell és tus vázlat lovas szekérről egy magyar falu főutcáján",
    meret: "29 × 21 cm",
    technika: "Akvarell és tus, papír",
    ev: 2025,
    ar: null,
    statusz: "elado",
    swatch: "#8C7A63",
    pigment: "PBr7 · Umbra",
    leiras: "Egy hétköznapi jelenet a régi faluból: lovak, szekér, templomtorony a háttérben. Laza, élettel teli vonalak — mintha csak most kaptad volna el a pillanatot."
  },
  {
    id: "kh-04",
    cim: "Esti csendélet",
    kep: "images/paintings/festmeny-04.jpg",
    alt: "Sötét tónusú olajfestmény borosüveggel, pohárral és sajttal egy fatörölközőn",
    meret: "24 × 30 cm",
    technika: "Olaj, vászon",
    ev: 2025,
    ar: null,
    statusz: "elado",
    swatch: "#2B2A28",
    pigment: "PBk9 · Elefántcsontfekete",
    leiras: "Klasszikus hangulatú csendélet mély árnyékokkal és meleg fényfoltokkal — üveg, sajt, egy elfeledett vacsora emléke. Tökéletes választás egy dolgozószobába vagy étkezőbe, ahol egy kis drámai hangulatra vágysz."
  },
  {
    id: "kh-05",
    cim: "Városi este",
    kep: "images/paintings/festmeny-05.jpg",
    alt: "Tus és akvarell vázlat egy esti utcai kávézó jelenetről régi házak között",
    meret: "24 × 30 cm",
    technika: "Tus és akvarell, papír",
    ev: 2025,
    ar: null,
    statusz: "elado",
    swatch: "#6B6355",
    pigment: "PG18 · Terre verte",
    leiras: "Egy nyári este egy régi városi utcán — beszélgető emberek, meleg fények, laza tollvonások. Ez a kép egy igazi, élettel teli pillanatot őriz meg örökre."
  },
  {
    id: "kh-06",
    cim: "Vörös Porsche",
    kep: "images/paintings/festmeny-06.jpg",
    alt: "Piros Porsche sportautó pop-art stílusú festése nagy PORSCHE felirattal",
    meret: "30 × 40 cm",
    technika: "Akril, vászon",
    ev: 2025,
    ar: null,
    statusz: "elado",
    swatch: "#A61B2B",
    pigment: "PR254 · Skarlátvörös",
    leiras: "Merész, pop-art hangulatú portré egy klasszikus sportautóról — erős kontrasztok, karakteres tipográfia. Ez a darab garantáltan beszédtéma lesz bármelyik falon."
  },
  {
    id: "kh-07",
    cim: "Alkonyati séta",
    kep: "images/paintings/festmeny-07.jpg",
    alt: "Akvarell festmény vörös ruhás nőalakról, korsóval a fején, mocsaras tájban",
    meret: "24 × 32 cm",
    technika: "Akvarell, papír",
    ev: 2025,
    ar: null,
    statusz: "elado",
    swatch: "#B0512F",
    pigment: "PR101 · Vasoxid",
    leiras: "Egy elegáns alak sétál a nádas parton, korsóval a fején — mesébe illő, nosztalgikus hangulat. A vörös ruha melegséget visz bármilyen szoba falára."
  },
  {
    id: "kh-08",
    cim: "Virágportré",
    kep: "images/paintings/festmeny-08.jpg",
    alt: "Szürreális portré, ahol az arcot virágok és levelek alkotják",
    meret: "30 × 40 cm",
    technika: "Olaj, vászon",
    ev: 2025,
    ar: null,
    statusz: "elado",
    swatch: "#8B6B7A",
    pigment: "PV23 · Dioxazinlila",
    leiras: "Egy arc, amely virágokból bomlik ki — szürreális, álomszerű kompozíció. Ez a kép mindig talál egy új részletet, amit felfedezhetsz, ha ránézel."
  },
  {
    id: "kh-09",
    cim: "Zöld Mustang",
    kep: "images/paintings/festmeny-09.jpg",
    alt: "Zöld Ford Mustang 1965 festése nagy MUSTANG felirattal, retro poszter stílusban",
    meret: "30 × 40 cm",
    technika: "Akril, vászon",
    ev: 2025,
    ar: null,
    statusz: "elkelt",
    swatch: "#3F5D42",
    pigment: "PG7 · Ftalozöld",
    leiras: "Retro poszterhangulat és klasszikus amerikai autó egyetlen vászonban — karakteres betűk, mély zöld tónusok. Ideális darab, ha valami igazán egyedit keresel a falra."
  }
];

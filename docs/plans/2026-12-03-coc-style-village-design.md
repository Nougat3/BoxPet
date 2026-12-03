# MiniBox-kylä – Clash of Clans -tyylinen toteutus (design v1)

> Korvaa nykyisen DOM/SVG-karttaprototyypin. Tehtävä-UI:t (energia, elinympäristöt, vuodenajat), sisältö-JSON ja tallennus säilyvät.

---

## 1. Diagnoosi: miksi nykyinen ei näytä Clashilta

| Clash of Clans | Nykyinen proto | Seuraus |
|---|---|---|
| Esirenderöidyt 3D-mallit (tai oikea 3D) yhtenäisellä valolla | Emojit + CSS-laatikot + käsin piirretyt SVG-talot | Näyttää halvalta, ei syvyyttä |
| Kiinteä isometrinen kamera, inertia, rajat | DOM-transform, ei inertiaa | Tuntuu web-sivulta, ei peliltä |
| Syvyysjärjestys (takana olevat jäävät eteen tulevien taakse) | z-index-arvailua | Esineet menevät päällekkäin väärin |
| Kaikki elää: savu, liput, työläiset, kipinät | Lähes kaikki staattista | Maailma tuntuu kuolleelta |
| Hahmot kävelevät reittejä pitkin | Hahmo liukuu suoraan | Ei tunnu liikkumiselta |
| Rakennusten valinta: rengas, pomppu, kontekstinapit | Napautus avaa sivun | Ei kosketuksen tuntua |
| Tiheä koristelu: muurit, kivet, puut, esteet | Harva | Tyhjä pelilauta |

**Johtopäätös:** Clash-tuntuma syntyy **taiteesta, kamerasta ja animaatiosta**, ei ruudukosta. DOM/SVG ei riitä. Tarvitaan oikea renderöintimoottori ja oikeat 3D-assetit.

---

## 2. Mikä tekee Clashista Clashin (puretaan osiin)

1. **Kamera:** ortografinen, noin 45° kierto ja noin 35° kallistus, eli 2:1-timanttiruudukko. Pinch-zoom ja raahaus inertialla, pehmeät rajat.
2. **Maailma:** ruudukko (CoC 44×44), jossa jokaisella rakennuksella on footprint (2×2, 3×3, 4×4). Ruoho, polut ja esteet.
3. **Taide:** chunky, liioitellut mittasuhteet, paksut pyöristetyt muodot, valo vasemmalta ylhäältä, pehmeät varjot ja ambient occlusion.
4. **Eläminen:** jokaisessa rakennuksessa idle-animaatio, hahmot kävelevät ja ambient-partikkelit liikkuvat.
5. **Juiciness:** napautus saa rakennuksen pomppaamaan (squash & stretch), valintarengas ja ääni. Päivitys tuo pölypilven, uuden mallin ja konfetit.
6. **UI-kehys:** resurssit oikealla ylhäällä, pelaajan taso vasemmalla ylhäällä, iso hyökkäysnappi vasemmalla alhaalla, kauppa oikealla alhaalla. Valitun rakennuksen kontekstinapit näkyvät alareunassa.
7. **Silmukka:** kerää resursseja, päivitä rakennuksia, avaa uutta ja koristele.

---

## 3. Käännös MiniBoxille (lapsiystävällinen, ei kilpailua)

Clashista otetaan **tuntuma**, ei mekaniikan painetta.

| Clash | MiniBox-kylä |
|---|---|
| Kultaa ja eliksiiriä | **Energiakiteitä** (ansaitaan oppimistehtävistä) ja **Nappeja** (koristeisiin) |
| Hyökkäys toisen kylään | **Seikkailu**: portti vie metsään auttamaan olentoja |
| Kaupungintalo (town hall) | **MiniBox-talo**: sen taso avaa uusia rakennuksia ja alueita |
| Kasarmi ja joukot | **Robottitalli**: robotit asuvat täällä, valitse mukaan seikkailuun |
| Rakentajat ja odotusajastimet | **Ei ajastimia.** Päivitys tapahtuu heti animaation kera, kun energiaa on tarpeeksi |
| Gemit ja kauppa | **Ei rahaa pelissä.** Koristeet ansaitaan pelaamalla |
| Muurit | Pehmeät aidat ja pensasaidat, joilla lapsi koristelee |
| Esteet (puut, kivet) | Tutkittavat yllätykset: napauta, niin puusta putoaa käpy ja +1 nappi |

**Säilyy:** rakentaminen, päivittäminen, koristelu ja elävä kylä. **Poistetaan:** odottaminen, pelko hyökkäyksistä, painostava monetisaatio.

### MVP-kylän rakennukset

| Rakennus | Footprint | Tehtävä | Tasot MVP:ssä |
|---|---|---|---|
| MiniBox-talo | 4×4 | Keskus, avaa uudet rakennukset | 1–3 |
| Robottitalli | 3×3 | Robotin hoito ja valinta (nykyinen Hoito) | 1–2 |
| Pukimo | 3×3 | Asusteet (nykyinen Puku) | 1–2 |
| Kokoelmamuseo | 3×3 | Osat ja merkit (nykyinen Kokoelma) | 1–2 |
| Seikkailuportti | 3×3 | Siirtyminen Elämän metsään | 1 |
| Energiakaivo | 2×2 | Näyttää kerätyt kiteet, napautus kerää ne animaation kera | 1–2 |
| Koristeet | 1×1 | Puut, kukat, aidat, lamput, penkit | – |

---

## 4. Tekniset vaihtoehdot

### A) Three.js + React Three Fiber, ortografinen isometrinen 3D (**suositus**)

- Oikeat 3D-mallit (glTF), kiinteä isometrinen ortokamera. Lopputulos näyttää samalta kuin Clashin esirenderöidyt spritet, mutta valot, varjot ja animaatiot tulevat moottorilta.
- Sopii nykyiseen stackiin (Next.js ja Vercel), React-UI päälle sellaisenaan.
- Vinyylilelu-tyyli onnistuu helposti: pyöristetyt low-poly-mallit ja pehmeä materiaali.
- CC0-placeholdereita saa heti (Kenney, Quaternius). Myöhemmin omat mallit Blenderillä.
- **Miinus:** noin 150–250 kt lisää JS:ää (ladataan laiskasti), ja 3D-osaamista tarvitaan.

### B) Phaser 3 / PixiJS, 2D-isometria esirenderöidyillä spriteillä

- Lähimpänä Clashin oikeaa tekniikkaa.
- **Miinus:** jokainen asento ja animaatio pitää renderöidä spriteiksi (vaatii 3D-mallit joka tapauksessa), päivitysten visuaali on raskaampaa tuottaa ja React-UI:n integraatio on kömpelömpi.

### C) Godot 4 / Unity, natiivi mobiilipeli

- Paras lopullinen mobiilituote.
- **Miinus:** iterointi Vercelissä heikkenee, web-export on raskas ja joutuisimme kirjoittamaan nykyiset tehtävät uudelleen.

**Päätösehdotus:** A nyt. Mallit ovat glTF-muodossa ja sisältö JSONia, joten ne siirtyvät suoraan Godotiin tai Unityyn, jos natiivisovellus tulee myöhemmin.

---

## 5. Arkkitehtuuri (vaihtoehto A)

```
Next.js-sivu
├── <GameCanvas>                 (R3F, ladataan dynaamisesti, ssr: false)
│   ├── IsoCamera                ortokamera, pan/pinch/zoom, inertia, rajat
│   ├── Ground                   instanssoidut ruututiilet (ruoho/polku/vesi)
│   ├── EntityLayer              rakennukset, koristeet, esteet JSONista
│   ├── Robots                   kävely A*-reittiä pitkin, idle-animaatiot
│   ├── Effects                  partikkelit (savu, kipinät, konfetti)
│   └── Interaction              raycast: tap → ruutu/entiteetti
├── <HudOverlay>                 React DOM: resurssit, napit, kontekstipaneeli
└── <Modals>                     nykyiset tehtävät ja huoneet sellaisenaan
```

**Tilanhallinta:** `zustand`-store (kylä, resurssit, robotti, valinta) ja tallennus `localStorage`en, myöhemmin Supabaseen.

**Kirjastot:** `three`, `@react-three/fiber`, `@react-three/drei` (useGLTF, Instances, Outlines), `zustand`, `howler` (äänet). A*-haku kirjoitetaan itse (noin 60 riviä).

### Data (kylä on dataa, ei koodia)

```json
// content/village/buildings.json
{
  "minibox_house": {
    "footprint": [4, 4],
    "levels": [
      { "model": "minibox_house_l1.glb", "upgradeCost": { "energy": 0 } },
      { "model": "minibox_house_l2.glb", "upgradeCost": { "energy": 20 }, "unlocks": ["energy_well"] }
    ],
    "action": "open_hub"
  }
}

// content/village/layout.json  (pelaajan tallennus käyttää samaa muotoa)
{
  "grid": [24, 24],
  "entities": [
    { "id": "b1", "type": "minibox_house", "level": 1, "x": 10, "y": 10 },
    { "id": "d1", "type": "tree_round", "x": 3, "y": 4 }
  ]
}
```

### Ydinjärjestelmät

| Järjestelmä | Vastuu | Valmis kun |
|---|---|---|
| IsoCamera | Pan/zoom/pinch, inertia, rajat, “fokusoi rakennukseen” | 60 fps iPadilla, ei tärinää |
| Grid | Varattujen ruutujen kirjanpito, footprintit, maailma↔ruutu-muunnos | Päällekkäin sijoittaminen estyy |
| Interaction | Tap vs raahaus -erottelu, raycast, valintarengas | Rakennus valitaan yhdellä napautuksella |
| Pathfinding | A* vapaita ruutuja pitkin | Robotti kiertää rakennukset |
| Placement | Koristelutila: haamumalli, vihreä/punainen footprint | Lapsi siirtää puun 2 napautuksella |
| Upgrade | Kustannus, animaatio, mallin vaihto | Talo kasvaa pölypilven ja konfettien kera |
| Ambience | Idle-bob, savu, perhoset, päivä/ilta-sävy | Kylä elää, vaikka et koske mihinkään |

---

## 6. Taide (suurin yksittäinen tekijä)

### Tyylisääntö (MiniBox ja Clash)

- Clashin **muotokieli:** chunky, isot katot, liioitellut mittasuhteet, selkeä siluetti ylhäältä katsottuna.
- MiniBoxin **materiaalit:** vinyyli, pahvi, kangas ja napit. Pastellipohja ja kylläiset aksentit.
- **Valo:** avainvalo vasemmalta ylhäältä (lämmin), pehmeä ympäristövalo (viileä) ja kontaktivarjot. Ei mustia varjoja.
- **Ääriviiva:** ohut tumma outline (drei `<Outlines>`) erottaa objektit taustasta. Tämä tukee myös saavutettavuutta.

### Asset-lista MVP:hen (noin 25 mallia)

- **Maa:** ruoho (2 sävyä), polku, vesireuna, kukkaläiskä
- **Rakennukset:** 6 kpl × 1–3 tasoa (noin 12 mallia)
- **Robotit:** 3 kpl, yksinkertainen riggi (idle, kävely, ilo)
- **Koristeet:** 8 kpl (pyöreä puu, kuusi, kivi, sieni, aita, lamppu, penkki, kukkapenkki)
- **Efektit:** savu, kipinä, konfetti, kristalli

### Tuotantopolku

1. **Viikko 1:** CC0-placeholderit (Kenneyn ja Quaterniuksen paketit; tarkista jokaisen lisenssi). Mekaniikka rakennetaan näiden varaan.
2. **Viikot 2–4:** omat mallit Blenderillä tai tilaustyönä freelancerilta (low-poly, glTF, yksi tekstuuriatlas). AI-3D-työkalut (esim. Meshy, Tripo) käyvät luonnoksiin, mutta vaativat siivouksen ja tyylin yhtenäistämisen.
3. Kaikilla malleilla on sama mittakaava (1 ruutu = 1 m), pivot footprintin keskellä ja alle 3 000 kolmiota per rakennus.

---

## 7. Pelisilmukka kylässä

```
Kylä ──(portti)──▶ Elämän metsä ──(tehtävä onnistuu)──▶ +energiaa
  ▲                                                         │
  └──── päivitä rakennus / avaa koriste / robotti kasvaa ◀───┘
```

- Energiaa tulee vain oppimisesta. Kylän kasvu kuvaa siis suoraan oppimista, ja vanhempi näkee sen yhdellä silmäyksellä.
- MiniBox-talon taso 2 avaa energiakaivon ja uudet koristeet. Taso 3 avaa toisen maailman (Lukujen laakso).
- Robotti kävelee kylässä itsekseen ja reagoi napautukseen (pomppu, ääni, sydämet).
- Ei ajastimia eikä häviämistä. Sessio voi olla 5 minuuttia koristelua tai 15 minuuttia seikkailua.

---

## 8. UI-kehys (Clash-asettelu, lapsen mittakaavassa)

```
┌──────────────────────────────────────────────┐
│ [🦊 Kipinä-kettu  Taso 2]     [💎 34] [🔘 12] │
│                                              │
│              (isometrinen kylä)              │
│                                              │
│        ┌ valittu: Robottitalli Taso 1 ┐      │
│        │ [ℹ️ Info] [⬆️ Päivitä 20💎] [▶ Avaa] │
│                                              │
│ [🗺️ SEIKKAILU]                    [🛠️ KORISTELE] │
└──────────────────────────────────────────────┘
```

- Kosketuskohteet vähintään 56 px, ikonit tekstin rinnalla ja tärkeät toiminnot ääniohjeena.
- Kontekstipaneeli liukuu alhaalta. Rakennus pomppaa ja kamera fokusoi siihen.

---

## 9. Suorituskykybudjetti

- **Kohde:** iPad (9. sukupolvi) ja keskitason Android, 60 fps kylässä.
- Alle 100 draw callia: koristeet ja maa instanssoidaan, materiaalit jakavat yhden atlaksen.
- Varjokartta 1024 px, staattisille objekteille paistetut varjot.
- Kolmiot yhteensä alle 150 000 näkyvillä.
- Three.js-bundle ladataan dynaamisesti. Aloitusruutu ja tehtävät toimivat ilman sitä.

---

## 10. Toteutusvaiheet (jokainen deployataan Verceliin)

| # | Virstanpylväs | Sisältö | Valmis kun |
|---|---|---|---|
| M1 | **Moottori pystyyn** | R3F-canvas, isometrinen ortokamera, pan/pinch/zoom inertialla, instanssoitu ruohomaa, 3 CC0-rakennusta | Kylä näyttää 3D-pelilaudalta ja liikkuu sulavasti puhelimessa |
| M2 | **Rakennukset datasta** | buildings.json ja layout.json, grid-occupancy, valintarengas, pomppu, kontekstipaneeli joka avaa nykyiset huoneet | Kaikki nykyiset toiminnot toimivat 3D-kylästä käsin |
| M3 | **Elävä kylä** | Robotti kävelee A*-reittiä, idle-animaatiot, savu ja perhoset, äänet | Kylä elää ilman kosketusta |
| M4 | **Resurssit ja päivitys** | Energiakiteet tehtävistä, HUD, rakennuksen päivitys (malli vaihtuu, efektit) | Tehtävä → energia → isompi talo toimii päästä päähän |
| M5 | **Koristelu** | Placement-tila, haamumalli, footprint-validointi, tallennus | Lapsi siirtää ja lisää koristeita |
| M6 | **Metsä samalla moottorilla** | Toinen layout (metsä), haasteasemat 3D-rakennuksina, siirtymä portista | Seikkailu tapahtuu samassa 3D-maailmassa |
| M7 | **Taidepassi** | Omat MiniBox-tyyliset mallit, outline, valot, PWA ja iPad-testaus | Näyttää julkaistavalta |

Jälkeen: lastentestaus (5–10 lasta) ennen uusia maailmoja.

### Tiedostorakenne (M1–M2)

```
src/game/
  GameCanvas.tsx          dynaaminen R3F-juuri
  camera/IsoCamera.tsx
  world/Ground.tsx
  world/Building.tsx
  world/Decoration.tsx
  systems/grid.ts         occupancy, muunnokset
  systems/pathfinding.ts  A*
  systems/input.ts        tap vs drag, raycast
  store/gameStore.ts      zustand
src/hud/
  Hud.tsx, ContextPanel.tsx, ResourceBar.tsx
content/village/
  buildings.json, layout.json
public/models/            .glb-tiedostot
```

---

## 11. Riskit

| Riski | Vastatoimi |
|---|---|
| Taide jää placeholder-tasolle ja näyttää taas “huonolta” | M7 budjetoidaan erikseen; tyylisääntö lukitaan ennen omia malleja |
| 3D-suorituskyky halvoilla tableteilla | Budjetti (kohta 9), instanssointi, laatutaso-asetus |
| Clash-mekaniikat tuovat painetta lapselle | Ei ajastimia, hyökkäyksiä eikä rahaa pelissä (tuotesääntö) |
| Scope paisuu (kylä + maailmat + koristelu) | M1–M4 ensin; koristelu ja metsä-3D vasta kun silmukka toimii |
| Liian lähellä CoC:tä (IP) | Oma muotokieli ja materiaalit, ei kopioituja rakennuksia, ikoneja tai UI-grafiikkaa |

---

## 12. Mitä nykyisestä säilyy

- Tehtäväkomponentit (`BuildRecipeTask`, `HabitatSortTask`, `OrderSequenceTask`) avautuvat modaaleina 3D-maailman päälle.
- `content/worlds/*.json` ja tallennuslogiikka (laajennetaan kylän layoutilla).
- Next.js ja Vercel, GitHub-putki.
- **Poistuu:** `src/components/map/*` (DOM/SVG-kartat).

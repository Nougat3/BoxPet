# Vaihe 0 – selainprototyyppi: toteutussuunnitelma

> **Lähde:** `docs/plans/2026-12-06-boxpet-pelisuunnitelma-luonnos-2.md` (luonnos 2.0, jäljempänä **PS**). Jos tämä dokumentti ja PS ovat ristiriidassa, PS voittaa.
> **Agentille:** Toteuta tehtävä kerrallaan (superpowers:executing-plans). Logiikka kuuluu kansioon `src/core`, ja jokaiseen tehtävään kirjoitetaan ensin testi (vitest). Jokainen virstanpylväs päättyy tyyppitarkistukseen, lintiin, testeihin, buildiin (dev pois päältä ja `.next` poistettu), selaintarkistukseen, committiin ja Vercel-deployhin.

**Tavoite:** PS:n luku 20, kohta 2: *"Viimeistele maailma 1 prototyypissä: pesä, 8 BoxPetiä, yksi mestari ja kauppa."* Tuloksena on prototyyppi, jolla tehdään lapsitesti (PS 16). Testi vastaa kahteen kysymykseen: onko peli hauska, ja ymmärtääkö lapsi rakentamisen.

**Lähtökohta:** nykyinen selainpeli v0.5 (Next.js 15, React 19, three.js / R3F, zustand ja 46 testiä). Pelissä on jo:
- seikkailualueet, villit BoxPetit, vuoropohjainen ottelu ja ajoitusnappaus
- mestarit, hoito (4 tarvetta), kauppa, vaatekaappi, kaverikirja ja evoluutio
- 3D-muotokuvat ja otsikkonäkymän esittelyrivi (Showcase).

Prototyyppi on siis jo pidemmällä kuin PS:n luku 11 kuvaa ("taistelunäkymä"). Valtaosa työstä on **muutosta PS:n suuntaan**, ei uuden rakentamista alusta.

**Rajaus:** vain maailma 1 (Lehtilaakso). Muut alueet (a2–a5) piilotetaan "tulossa"-ilmapallon taakse. Moninpeli, tilit, pilvitallennus, ostot ja opetus jäävät pois (PS 13, 14 ja 12 kuuluvat myöhempiin vaiheisiin).

---

## 1. Erot nykyiseen peliin (mitä muuttuu)

| Alue | Nyt (v0.5) | PS 2.0 |
|---|---|---|
| Tyypit | 4: Kipinä, Lehti, Kide, Nappi; kolmen kehä | **6:** Vesi → Aurinko → Metsä → Kivi → Ukkonen → Vesi, Pilvi neutraali |
| Lajit | 28 lajia | **8 sukulinjaa × 3 vaihetta** (Pikkuinen → Kasvaja → huippumuoto) |
| Tarpeet | 4 (nälkä, ilo, puhtaus, uni), lasku poissa ollessa | **3:** ruoka, leikki, lepo. **Ei laskua poissa ollessa** ("minulla oli ikävä sinua!") |
| Koti | CoC-tyylinen kylä, rakennukset ostetaan ja päivitetään | **Oma tontti 16 × 16 Lehtilaaksossa**, palarakennus, heitä-talo ja sisustus |
| Rakennukset | Talo, talli, vaatekauppa, museo, portaali, energiakaivo | **Pesä, pelto, leikkipaikka, verstas, majakka, portaali** |
| Maailma | 5 erillistä aluetta, kylä erikseen | **Yksi yhtenäinen maailma 1:** kotitontti, kylä, pellot, joki ja kukkula. Lisäksi 3–5 rakennuspaikkaa |
| Valuutat | Kolikot | **Keltaiset kuutiot** (rakennus ja nappaus) + kolikot (kauppa) + merkit |
| Nappaus | Ottelu → kapseli → ajoitus | **Väsytä leikkimittelyllä → heitä MiniBox** (sama heittoele kuin heitä-talossa) ja vaihtoehtona rauhoitus herkulla (PS 19) |
| Ohjaus | Napauta ja kävele, vedä panoroidaksesi | **Ohjaustikku ja iso toimintonappi.** Napautuskävely jää vaihtoehdoksi |
| Opas | Ei | **Puhuva opas** (prototyypissä selaimen suomenkielinen puhesynteesi) |
| Ensimmäinen kokemus | Nimi → aloituskaveri → kylä | **PS 4:n kuusi vaihetta** |
| Tehtävät | Ei | **Kevyet tehtävät ilman määräaikoja** (PS 5.7) |

---

## 2. Tehdyt oletuspäätökset

PS:n luvun 18 avoimiin kysymyksiin tehdään prototyyppiä varten alla olevat oletukset. Jokaisen voi vaihtaa.

| PS 18 | Prototyypin oletus | Peruste |
|---|---|---|
| 1 Veturi | BoxPetit, ja rakentaminen palvelee niitä | PS 5.1. Lapsitesti mittaa kummankin osuuden |
| 2 Rakentamisen vapaus | Tontti 16 × 16 ja **3 rakennuspaikkaa** maailmassa 1 | PS 5.1 |
| 3 Alusta | Selain (PWA), tabletti ensin | Prototyyppi on jo selaimessa |
| 4 Moottori | **Ei päätetä nyt**, ks. liite A | Prototyyppi ei vaadi päätöstä |
| 6 Tyyppikehä | Kaikki 6 tyyppiä datassa. **Maailmassa 1 esiintyvät Metsä, Vesi, Aurinko ja Pilvi** | PS 6: "aluksi 3–4" |
| 7 Aloituskumppani | **Kolme valittavaa: Boksikoira (Pilvi), Lehtinorsu (Metsä) ja Roiskuri (Vesi)** | Näiden kesken ei ole tyyppietuja, joten valinta on reilu (ks. luku 6, kohta 3). Koira näkyy key artissa |
| 8 Kielet | Suomi. Tekstit sisältö-JSONeihin, jolloin rakenne on valmis lokalisoinnille | – |

---

## 3. Virstanpylväät

| # | Nimi | Sisältö | Arvio |
|---|---|---|---|
| **P1** | Uusi BoxPet-ydin | Tyypit, 24 lajia, 3 tarvetta, migraatio | 2 pv |
| **P2** | Rakennusosat | Osajärjestelmä, tontti, palarakennus ja heitä-talo | 3 pv |
| **P3** | Maailma 1 | Lehtilaakso yhtenä karttana, rakennuspaikat, korkeustasot | 3 pv |
| **P4** | Toimivat rakennukset ja talous | Pesä, pelto, leikkipaikka, verstas, majakka, portaali; keltaiset kuutiot | 2 pv |
| **P5** | Nappaus, mittely ja mestari | Heittoele, rauhoitus, neljän iskun rakenne, mestari Lehvä | 2 pv |
| **P6** | Ensimmäinen kokemus, opas ja tehtävät | PS 4, puhuva opas, tehtävät, ilmapallokoukku | 2 pv |
| **P7** | Ohjaus ja ilme | Ohjaustikku, toimintonappi, kansikuvan valaistus ja kuutiotyyli, avatarin reppu | 3 pv |
| **P8** | Vanhemmat ja testivalmius | Vanhempien portti, aikaraja, paikallinen testiraportti, lapsitestiprotokolla | 1 pv |

**Yhteensä noin 18 päivää.** Jokainen virstanpylväs julkaistaan tuotantoon (boxpet.vercel.app), koska kyse on prototyypistä ja testikäytöstä.

---

## P1 – Uusi BoxPet-ydin (2 pv)

### P1.1 Tyypit ja kehä – `src/core/types.ts`, `src/core/stats.ts`

```ts
export type ElementType = "vesi" | "aurinko" | "metsa" | "kivi" | "ukkonen" | "pilvi";

const BEATS: Record<ElementType, ElementType | null> = {
  vesi: "aurinko", aurinko: "metsa", metsa: "kivi", kivi: "ukkonen", ukkonen: "vesi", pilvi: null,
};

export function typeMultiplier(attack: ElementType, defender: ElementType[]): number {
  return defender.reduce((m, d) => m * (BEATS[attack] === d ? 1.5 : BEATS[d] === attack ? 0.67 : 1), 1);
}
```

- `TYPE_LABEL` saa kaikille kuudelle tyypille nimen, ikonin, värin ja **kuvion** (värisokeus, PS 8):

| Tyyppi | Ikoni | Väri | Kuvio |
|---|---|---|---|
| Vesi | 💧 | `#3FA9F5` | aallot |
| Aurinko | ☀️ | `#FFB020` | säteet |
| Metsä | 🍃 | `#4CAF50` | lehti |
| Kivi | 🪨 | `#A07850` | ruudukko |
| Ukkonen | ⚡ | `#9B6BFF` | salama |
| Pilvi | ☁️ | `#9EC9E8` | pisteet |

- `SpeciesDef.type` muuttuu muotoon `types: ElementType[]`, koska MechaMiu on kaksoistyyppinen.
- Kaikki `switch (type)` -kohdat käydään läpi, ja exhaustive-tarkistus (`never`) nappaa unohdukset tyyppitarkistuksessa.
- **Testit** (`tests/core/types.test.ts`):
  - Jokainen kehän tyyppi voittaa seuraavansa (1,5) ja häviää edelliselleen (0,67).
  - Pilvi on aina 1.
  - Kaksoistyypin kertoimet kerrotaan.
  - Kehä sulkeutuu: viisi askelta palaa alkuun.

### P1.2 Lajit: 8 sukulinjaa × 3 vaihetta – `content/game/species.json`

| Linja | Tyyppi | Pikkuinen | Kasvaja (taso 14) | Huippumuoto (taso 30) | Erikoisuus (maailmassa) |
|---|---|---|---|---|---|
| Boksikoira ⭐ | Pilvi | Boksikoira | Boksivahti | Boksisankari | Löytää kätkettyjä kuutioita |
| Lehtinorsu ⭐ | Metsä | Lehtinorsu | Lehtinorsu-Ruhtinas | Lehtimammutti | Kasvattaa ruohoa tontille |
| Roiskuri ⭐ | Vesi | Roiskuri | Lätäkköroiskuri | Aaltoroiskuri | Täyttää lammikon |
| Kipinäpupu | Aurinko | Kipinäpupu | Liekkipupu | Aurinkopupu | Kypsentää peltoruoan |
| Möykky | Kivi | Möykky | Kivimöykky | Kalliomöykky | Kiviseinäosa ilmaiseksi |
| VoltKettu | Ukkonen | VoltKettu | Salamakettu | Myrskykettu | Valaisee yöllä |
| MechaMiu | Ukkonen/Kivi | MechaMiu | MechaMauku | MechaKolli | Kerää kuutioita nopeammin |
| Pilvikki | Pilvi | Pilvikki | Hattaravilla | Taivaslammas | Nostaa pelaajan korkealle |

⭐ = aloitusvalinta.

- **Vaiheiden nimet ovat työnimiä.** Huippuvaiheen nimeksi ehdotetaan "Loisto" eikä "Mestari", jottei se sekoitu mestarihahmoihin (ks. luku 6, kohta 1).
- **Maailmassa 1 esiintyvät:**
  - aloitukset
  - Kipinäpupu
  - Pilvikki: harvinainen, vain kelluvalla saarella
  - Möykky: kukkulan rakennuspaikan takana; tämä on tarkoituksellinen esittely 5. tyypistä
  - VoltKettu ja MechaMiu: datassa, mutta eivät esiinny maailmassa 1. Ne näkyvät kirjassa siluetteina ("tulossa").
- **Harvinaisuus** (PS 6): `common`, `rare` (kultainen kiilto) ja `legendary` (violetti). Harvinaisuus vaikuttaa vain ulkonäköön ja erikoisuuteen, ei voimaan.
- Vanhat 28 lajia siirretään tiedostoon `content/game/archive/species-v05.json`. Niitä tarvitaan vain migraatiossa.
- **Testit** (`content.test.ts`):
  - Linjoja on 8 ja lajeja 24.
  - Jokaisella linjalla on 3 vaihetta, ja tasot nousevat.
  - Jokaisella lajilla on vähintään 4 iskua oppimislistassa: 2 perus, 1 erikois ja 1 tuki (PS 5.3).
  - Tyypit ovat valideja.
  - Kirjassa on 24 riviä.

### P1.3 Iskut: neljän paikan rakenne – `content/game/moves.json`, `src/core/battle.ts`

- `MoveDef.slot: "basic" | "special" | "support"`. Kaverilla on 2 perusiskua, 1 erikoisisku ja 1 tukiliike (esimerkiksi "Suojus": puolustus +2 vaiheen ajan).
- Superisku latautuu ystävyydestä ja osumista. Se on jo olemassa, mutta latautumisen kertoimeksi tulee ystävyys (PS 5.3).
- Uusia iskuja tarvitaan 6 tyyppiä × noin 4 = 24 iskua. Vanhoista iskuista käytetään uudelleen ne, joiden nimet sopivat.
- **Testit:**
  - Kaverin iskupaikkojen jakauma on oikea.
  - Tukiliike ei tee vahinkoa.
  - Superisku latautuu ystävyyden mukaan nopeammin.

### P1.4 Tarpeet 4 → 3 ja ei laskua poissa – `src/core/needs.ts`

- `Needs = { food: number; play: number; rest: number }`, jossa `clean` poistetaan.
- `decayOffline` palauttaa tarpeet sellaisinaan. Paluussa näytetään viesti "Minulla oli ikävä sinua!" ja sydänhyppy.
- Pelatessa tarpeet laskevat hitaasti ja **pysähtyvät 40 %:iin**, joten kaveri ei koskaan näytä surulliselta, vain "nälkäiseltä" tai "leikkisältä".
- **Testit:**
  - Viikon poissaolo ei muuta tarpeita.
  - Tarpeet eivät laske alle 40 %:n.
  - Kolme hoitotoimintoa nostavat oikeaa tarvetta.

### P1.5 Tallennus v4 ja migraatio – `src/core/save.ts`

- `SaveV4`: version 4. Uudet ja muuttuneet kentät:
  - `cubes` (keltaiset kuutiot)
  - `parts: PartRow[]` (P2)
  - `quests`
  - `ftue` (vaiheen numero)
  - `parent` (asetukset)
  - `world1` (rakennuspaikkojen tila)
  - Poistuvat: `entities`, `fountain`, `lastDailyCare` ja `clean`.
- `migrateV3(v3)` muuntaa vanhat kaverit tyypin ja vaiheen mukaan:
  - Kipinä → Kipinäpupu-linja
  - Lehti → Lehtinorsu-linja
  - Kide → Roiskuri-linja
  - Nappi → Boksikoira-linja
- Vaihe (1/2/3) säilyy, samoin taso, ystävyys, kutsumanimi ja asusteet, jos slotit ovat yhteensopivat.
- Kylän rakennukset muutetaan kuutioiksi: `20 × Σ taso`. Lisäksi kaikki saavat 30 aloituskuutiota.
- persist-avain on `boxpets-save-v4`. v3-tallennus säilytetään varmuuskopiona avaimella `boxpets-save-v3-backup`.
- **Testit** (`tests/core/save.test.ts`):
  - Oikea v3-tallennus (Seikkailija) muuntuu: kaverimäärä säilyy ja lajit kuuluvat uusiin linjoihin.
  - Tyhjä v4-tallennus on validi.
  - v2 → v3 → v4 -ketju toimii.

**P1:n hyväksyntä:**
- Peli käynnistyy vanhalla tallennuksella.
- Kirjassa on 24 lajia.
- Ottelut toimivat 6 tyypillä.
- Hoito toimii 3 tarpeella.

---

## P2 – Rakennusosat (3 pv)

### P2.1 Osajärjestelmä – `src/core/build.ts` (puhdas)

Lapsen kannalta yksinkertaisin malli on **ruudukko ja paikat**. Jokaisella ruudulla ja kerroksella (`level` 0–3) on paikat:

`floor` (lattia) · `wallN` `wallE` `wallS` `wallW` (seinät reunoilla) · `roof` (katto) · `object` (huonekalu, kasvi tai rakennus)

```ts
export type Rot = 0 | 1 | 2 | 3;
export type Slot = "floor" | "wallN" | "wallE" | "wallS" | "wallW" | "roof" | "object";
export type PartRow = { uid: string; part: string; x: number; z: number; level: number; rot: Rot; material: string };

export type PartDef = {
  id: string; name: string; icon: string; cost: number;           // keltaiset kuutiot
  footprint: [number, number];                                    // ruutuja (x, z) ennen kiertoa
  slot: Slot | "wall";                                            // "wall" → wallN/E/S/W kierron mukaan
  needsFloor?: boolean;                                           // esim. huonekalu sisällä
  walkable?: boolean;                                             // lattia, silta, portaat
  climb?: boolean;                                                // portaat: yhdistää level → level + 1
  building?: "nest" | "field" | "play" | "workshop" | "beacon" | "portal";
  materials: string[];                                            // ensimmäinen on oletus
  unlock?: string;                                                // tehtävä tai merkki
};

export function occupied(rows: PartRow[], defs: Record<string, PartDef>): Map<string, string>;   // "x,z,level,slot" → uid
export function canPlace(rows, defs, area: BuildArea, row: Omit<PartRow, "uid">): PlaceResult;
export function place(...), remove(...), rotate(...)
export type PlaceResult = { ok: true } | { ok: false; reason: "outside" | "occupied" | "limit" | "noFloor" | "cubes" | "locked" | "blocksPath" };
```

- **`BuildArea`:** `{ id; rect; maxParts (100); allowed?: string[]; protectedTiles }`. Oma tontti sallii kaikki osat. Rakennuspaikka sallii vain määritellyt osat, esimerkiksi silta tai portaat.
- **`blocksPath`:** osa ei saa katkaista pääpolkua (polkuruudut ovat `protectedTiles`) eikä estää mestarin portaalia (PS 5.1).
- **Purku** palauttaa osan hinnan kokonaan. Lapsi ei voi menettää mitään.

**Aloitusosat (13 kpl, PS: 10–15):**

| Osa | Paikka | Hinta | Huom |
|---|---|---|---|
| Lattia | floor | 1 | Kävelykelpoinen |
| Seinä | wall | 1 | Materiaali: lankku, kivi, tiili, villa |
| Ovi | wall | 2 | Kävelykelpoinen läpi |
| Ikkuna | wall | 2 | Hehkuu illalla |
| Katto | roof | 2 | Kaksi muotoa: harja ja tasainen |
| Portaat | floor, climb | 2 | Yhdistää kerroksen n → n + 1 |
| Silta | floor | 2 | Vain veden päälle |
| Aita | wall | 1 | – |
| Lyhty | object | 1 | Valo |
| Kukka / pensas | object | 1 | Koriste |
| Pesä | object | 3 | Rakennus: nest |
| Pelto | object, 2 × 2 | 4 | Rakennus: field |
| Leikkipaikka | object, 2 × 2 | 4 | Rakennus: play |
| Verstas | object, 2 × 2 | 6 | Rakennus: workshop (avautuu tehtävästä) |
| Majakka | object | 6 | Rakennus: beacon (avautuu tehtävästä) |

Portaali ei ole lapsen rakennettavissa, vaan se on maailman valmis kohde.

- **Testit** (`tests/core/build.test.ts`):
  - Lattia ruutuun → seinä samaan ruutuun → katto: kaikki menevät läpi.
  - Toinen lattia samaan paikkaan palauttaa `occupied`.
  - Seinän kierto 0–3 osuu oikeaan wallN/E/S/W-paikkaan.
  - 2 × 2 -osa kierrettynä varaa oikeat ruudut.
  - Raja 100 osaa.
  - Huonekalu ilman lattiaa palauttaa `noFloor`.
  - Silta muualle kuin veteen palauttaa `outside`.
  - Pääpolun tukkiminen palauttaa `blocksPath`.
  - Purku palauttaa kuutiot.
  - Riittämättömät kuutiot palauttavat `cubes`.

### P2.2 Heitä-talo – `src/core/prefabs.ts` ja `content/game/prefabs.json`

- **Valmismallit** ovat listoja `PartRow`-rivejä suhteessa ankkuriin:
  - **Pesä-maja:** 4 lattiaa, 3 seinää, ovi, katto ja pesä (14 kuutiota)
  - **Pikkutalo:** 3 × 3
  - **Silta:** 1 × 4
  - **Portaat ja torni**
- `canPlacePrefab(rows, defs, area, prefab, at, rot)` toimii kaikki tai ei mitään. Jos malli ei mahdu, haamu näyttää punaiset ruudut.
- Kuutioita veloitetaan mallin osien summa −20 % (helppo tapa on edullinen pienelle).
- **Testit:**
  - Malli mahtuu tyhjälle tontille.
  - Osittainen päällekkäisyys hylätään.
  - Kierto toimii.
  - Hinnan alennus lasketaan oikein.

### P2.3 Rakennustila – `src/game/build/*`, `src/hud/BuildBar.tsx`

- **Kolme välilehteä** (isot kuvakkeet, PS 5.1): 🧊 **Heitä** (valmismallit), 🧱 **Palat** (osat) ja 🛋️ **Sisusta** (huonekalut talon sisällä, P4.3).
- **Haamu:**
  - Osa seuraa sormea tai hiirtä ja napsahtaa ruudukkoon. Vihreä tarkoittaa sopivaa paikkaa ja punainen sopimatonta, ja punaisessa tilassa kuvake kertoo syyn (🚫 tie, 🧊 kuutiot loppu).
  - Isot napit: ↻ (kierrä), ✓ (aseta) ja 🗑️ (poista-tila).
- **Vedä ja pudota** (PS 8): osan kuvake vedetään palkista maailmaan. Pudotus asettaa osan, jos paikka on vihreä.
- **Heittoele** heitä-talossa:
  1. Pidä MiniBox-nappia pohjassa ja vedä kohteeseen.
  2. Päästä irti: kuutio lentää kaarella, laskeutuu ja avautuu animaatiolla (osat ponnahtavat paikalleen 60 ms:n välein alhaalta ylös).
  - Sama ele toimii nappauksessa (P5).
- **Kerrokset:** "⬆️ Kerros 2" -nappi näkyy, kun lattiaa on kerroksessa 1. Haamu nousee kerroksen korkeudelle.
- **Kamera** zoomaa rakennustilassa tontin yläpuolelle (kallistus 50°), ja kierto pysyy käytössä.
- **Renderöinti:** `PartModel` piirtää jokaisen osan vokselityylisenä mallina materiaalin mukaan. Mallit instanssoidaan osa- ja materiaalikohtaisesti (`InstancedMesh`), jolloin 100 osaa ≈ 15 draw callia.

**P2:n hyväksyntä:**
- Lapsi heittää pesä-majan tontille 2 kosketuksella.
- Lapsi lisää siihen ikkunan palarakennuksella.
- Tallennus säilyy uudelleenlatauksen yli.
- Peruutusvirhettä ei voi tehdä, koska purku palauttaa kaiken.

---

## P3 – Maailma 1: Lehtilaakso (3 pv)

### P3.1 Kartta ja korkeustasot – `content/game/world1.json`, `src/core/world.ts`

**Yksi yhtenäinen kartta 40 × 40**, joka korvaa kylän ja alueen a1:

```
   N
 ┌────────────────────────────────────────┐
 │ metsä   ░░ kelluva saari (taso 3) ☁️   │
 │   🌲🌲      ↑ RP3: torni / portaat      │
 │ ╔══════╗  kukkula (taso 1–2)  ⛰️ Möykky │
 │ ║TONTTI║   ↑ RP2: portaat               │
 │ ║16×16 ║ ── polku ── kylä (NPC-mökit)   │
 │ ╚══════╝      │         🏪 kauppias    │
 │ pellot 🌾     │  ~~~~ joki ~~~~        │
 │ ruohikko 🌿    RP1: silta ═══          │
 │ (villit)       │       mestari Lehvä 🌀 │
 └────────────────────────────────────────┘
```

- `AreaMap` saa ruutukohtaisen korkeustason `level[x][y]` (0–3). Pelialueen käveltävät ruudut ovat tasoilla 0–2, ja kelluva saari on tasolla 3.
- **Kävely:** `grid.findPath` saa ehtofunktion `canStep(a, b)`. Askel onnistuu, jos tasoero on 0, tai jos tasoero on 1 ja jommassakummassa ruudussa on **portaat**, joiden kierto osoittaa oikeaan suuntaan. Kallioruudut, joissa tasoero on 1 tai enemmän ilman portaita, eivät yhdistä.
- **Vesiruutu** on käveltävä vain, jos siinä on silta-osa.
- **Rakennuspaikat** (`buildSites`):

| # | Paikka | Sallitut osat | Avaa |
|---|---|---|---|
| RP1 | Joen yli (4 ruutua) | Silta | Reitti mestari Lehvän portaalille |
| RP2 | Kukkulan juurella | Portaat, lattia | Kukkula: Möykky ja kätketty arkku |
| RP3 | Kukkulalta kelluvalle saarelle | Portaat, lattia, silta | Kelluva saari: Pilvikki ja 10 kuutiota |

- **Testit** (`tests/core/world1.test.ts`):
  - Spawnista pääsee tontille, kylään, kauppaan ja ruohikolle ilman rakennuspaikkoja.
  - Mestarin portaalille ei pääse ennen RP1:tä, mutta pääsee sen jälkeen.
  - Kukkula avautuu RP2:sta.
  - Kelluva saari avautuu RP3:sta.
  - Jokainen rakennuspaikka on ratkaistavissa sallituilla osilla ja kohtuullisella kuutiomäärällä (≤ 12).
  - Polkuruudut ovat suojattuja.

### P3.2 Renderöinti – `src/game/scenes/WorldScene.tsx`

- `VillageScene` ja `AreaScene` yhdistetään yhdeksi `WorldScene`ksi. Siihen kuuluvat:
  - maasto (P7: kuutiotyyli)
  - tasot (kallioiden pystypinnat ja multakerros)
  - joki
  - NPC-mökit (valmiit, suojatut)
  - pellot, puut ja kelluva saari
  - kaukaiset saaret ja ilmapallo taustalla.
- Tontti näkyy aidattuna ja hehkuvin kulmamerkein, ja tontilla rakennustila käynnistyy automaattisesti napista.
- Rakennuspaikat näkyvät keltaisena katkoviivakehyksenä, ja niissä on kyltti, jossa on haamuosa ja kuutiomäärä. Kun paikka on ratkaistu, kehys katoaa ja kuuluu juhlaääni.
- `SceneId`: `"village" | "area"` korvautuu yhdellä `"world"`-tilalla. Tilat `battle` ja `care` säilyvät. Kartta (a2–a5) näyttää "Tulossa!"-pilvet.

**P3:n hyväksyntä:**
- Koko kartta on pelattavissa: kolme rakennuspaikkaa avaavat uudet alueet.
- 60 FPS desktopilla ja vähintään 45 FPS iPadilla.

---

## P4 – Toimivat rakennukset ja talous (2 pv)

### P4.1 Keltaiset kuutiot – `src/core/economy.ts`

- **Lähteet:**
  - leijuvat kuutiot maailmassa 1 (yhteensä 40, uudelleensyntyminen 3 kpl / 10 min)
  - arkut (5–10)
  - tehtävät (5–20)
  - mittelyvoitot (2–5)
  - Boksikoiran erikoisuus (+1 kuutio 2 minuutin välein seuratessa)
  - pelto (myynnistä ei kuutioita, vaan ruokaa).
- **Kulutus:** osat (P2) ja nappausheitto. Heitto maksaa 1 kuution, ja **epäonnistuessa kuutio palaa**.
- HUD näyttää kuutiot keltaisella kuutioikonilla 🧊, kolikot 🪙 ja merkit 🏅.
- **Testit:**
  - Nappauksen epäonnistuminen palauttaa kuution.
  - Purku palauttaa hinnan.
  - Uudelleensyntyminen noudattaa kattoa.

### P4.2 Rakennusten toiminnot – `src/core/buildings.ts` (puhdas) ja UI

| Rakennus | Toiminta (napauta) | Säännöt |
|---|---|---|
| Pesä | Kaveri muuttaa pesään. Lepo täyttyy ja ystävyys kasvaa (+1 / 10 min, kun kaveri lepää) | Yksi kaveri per pesä. Kotona olevat kaverit näkyvät pesissään |
| Pelto | Kylvä, odota 5 min reaaliaikaa, korjaa 3 ruokaa | Ei kuihdu koskaan. Kipinäpupu kypsentää (ruoka on parempaa) |
| Leikkipaikka | Leikki täyttyy. Ystävyyden tasoilla 3, 6 ja 9 kaveri oppii **tempun** (pyörähdys, hyppy, vilkutus) | – |
| Verstas | Kauppa: asusteet kaverille ja pelaajalle, uudet iskut ja juoma | Korvaa kauppaosion, mutta kylän kauppias jää ruoalle |
| Majakka | Sytytys kutsuu 1 villin kaverin tontille 5 min välein (enintään 2 odottaa) | Tyyppi tulee tontin rakenteista: lampi/silta → Vesi, pellot/puut → Metsä, lyhdyt → Aurinko, korkeat rakennelmat → Pilvi (PS 5.2) |
| Portaali (maailman) | Mestari Lehvän otteluareena | Avautuu RP1:n jälkeen |

- **Majakan tyyppipisteytys** on puhdas funktio `beaconAttraction(rows, map) → Record<ElementType, number>`.
- **Testit:**
  - Ruokaa kasvattava pelto antaa ruokaa ajan kuluttua.
  - Majakka kutsuu tyypin rakenteiden mukaan.
  - Enintään 2 kaveria odottaa.
  - Pesässä olevan kaverin ystävyys kasvaa.

### P4.3 Sisustus (Sims-tila)

- Talon (seinät, ovi ja katto ruudun ympärillä) sisätila tunnistetaan algoritmilla: suljettu alue, jossa on lattia, seinät kaikilla reunoilla ja vähintään yksi ovi.
- Sisustustilassa katto häivytetään ja kamera laskeutuu sisälle.
- **Huonekalut (8):** sänky, matto, pöytä, tuoli, hylly, taulu, lamppu ja ruokakuppi.
- Huonekalut asetetaan `object`-paikkaan, ne vaativat lattian (`needsFloor`) ja ovat sisätilassa.
- Talo, jossa on sänky ja ruokakuppi, nostaa pesän kaverin ystävyyttä 2× (sisustamisella on merkitys).
- **Testit:**
  - Suljetun huoneen tunnistus toimii: ilman ovea ei ole huonetta, eikä aukkoseinällä.
  - Bonus lasketaan oikein.

---

## P5 – Nappaus, mittely ja mestari (2 pv)

### P5.1 Nappaus: väsytä ja heitä (PS 5.2) sekä rauhoita (PS 19)

- **Kohtaamisessa on kaksi tietä:**
  1. **Leikkimittely** väsyttää kaveria. Mitä väsyneempi kaveri, sitä suurempi onnistumisen todennäköisyys.
  2. **Rauhoitus:** anna herkku (suosikkiherkku vaikuttaa enemmän), ja kaveri rauhoittuu, mikä nostaa onnistumisen todennäköisyyttä ilman mittelyä. Tämä on oma mekaniikka, joka erottaa BoxPetin heittopallototeutuksesta.
- **Heitto:**
  - Sama heittoele kuin heitä-talossa (P2.3).
  - Kutistuvan renkaan ajoitus säilyy, ja ajoitus vaikuttaa todennäköisyyteen.
  - **Kolmas yritys samaan kaveriin onnistuu aina** (ei turhautumista).
- **Epäonnistuminen:** kaveri hyppää pois, kuutio palaa ja opas sanoo "Melkein! Kokeillaan uudestaan."
- **Testit** (`tests/core/capture.test.ts`):
  - Väsymys nostaa todennäköisyyttä monotonisesti.
  - Herkku nostaa todennäköisyyttä.
  - Kolmas yritys onnistuu.
  - Epäonnistuminen palauttaa kuution.
  - Kaikki on deterministinen siemenellä.

### P5.2 Mittely – `src/core/battle.ts` (nykyinen, muutokset)

- Neljä iskua (P1.3) sekä juoma, vaihto, nappaus (vain villeihin) ja pakeneminen.
- **Animaatioiden ohitus:** napautus ruutuun nopeuttaa toistoa (`advanceBattle` palauttaa 0 ms, kun `skip` on päällä).
- Väsähtänyt kaveri nukahtaa ja herää kotona pesässä ilmaiseksi (ei maksua, P4.2).
- **Testit:** ohitustila ei muuta lopputulosta (samalla seedillä sama tulos).

### P5.3 Mestari Lehvä

- Joukkue on Lehtinorsu, Kipinäpupu ja Roiskuri (tasot 8–12). Ottelussa on **3 vaihetta** (yksi kaveri kerrallaan) ja vaiheiden välissä lyhyt kannustus.
- **Valmistelu:** lapsi valitsee 3 kaverin joukkueen isoilla korteilla, ja tyyppivinkkinuolet näkyvät.
- **Voitto:** palkintoseremonia (merkki 🏅, 300 kolikkoa ja 20 kuutiota) ja ilmapallo laskeutuu ("Uusi saari tulossa!").
- **Häviö:** "Harjoitelkaa vielä ja tulkaa takaisin!" ja vinkki, esimerkiksi "Vesi sammuttaa Auringon ☀️ – kokeile Roiskuria!".

---

## P6 – Ensimmäinen kokemus, opas ja tehtävät (2 pv)

### P6.1 Opas – `src/game/guide.ts` ja `src/hud/Guide.tsx`

- Opas on hahmo (esimerkiksi "Kuutiomummo" tai pöllö "Opa"), jolla on puhekupla ja **ääni**. Prototyypissä puhe tulee selaimen puhesynteesistä (`speechSynthesis`, suomenkielinen ääni). Jos suomenkielistä ääntä ei ole, opas näyttää kuplan ja soittaa piippauksen.
- Repliikit ovat tiedostossa `content/game/lines.fi.json` (avain → teksti). Tuotannossa sama avain → äänitiedosto.
- 🔊-nappi toistaa repliikin, ja jokaisessa kuplassa on enintään 10 sanaa.

### P6.2 Ensimmäiset 10 minuuttia (PS 4) – `src/core/ftue.ts` (tilakone) ja näkymät

| Vaihe | Toteutus | Valmis, kun |
|---|---|---|
| 1. Hahmo | Isot kuvakortit: hiukset, paita ja reppu (3–4 vaihtoehtoa kutakin) | Valinta tehty |
| 2. Hehkuva kuutio | Showcase-näkymä: yksi keltainen kuutio jalustalla sykkii, ja opas puhuu | Napautus |
| 3. Kuoriutuminen | Kuutio hajoaa kolmeksi aloituskuutioksi. Napautus avaa kuution ja kaveri hyppää ulos. Nimi valitaan valmiista nimistä (6 kuvakorttia) | Valinta ja nimi |
| 4. Pesä | Maailma, tontti näkyy ja opas sanoo: "Heitä kuutio tähän!" Haamu-pesä-maja on valmiiksi kohdistettu. Sen jälkeen "Lisää ikkuna!", ja ikkunaosa vilkkuu palkissa | Pesä-maja ja yksi osa |
| 5. Villi kaveri | Ruohikossa ilmestyy kaveri (käsikirjoitettu: Kipinäpupu taso 2), ja opas ohjaa: herkku tai mittely → heitto. Kolmas yritys onnistuu aina | Nappaus |
| 6. Koukku | Ilmapallo lentää taivaalle, ja opas kertoo: "Mestari Lehvä odottaa joen takana!" Tehtävä "Rakenna silta" lisätään | – |

- Jokainen vaihe tallentuu (`save.ftue`). Jos sivu suljetaan kesken, peli jatkuu samasta kohdasta.
- **Ohitus:** vanhempien portista voi ohittaa koko ensimmäisen kokemuksen (testaajille).
- **Testit:**
  - Tilakone etenee vain oikeilla tapahtumilla.
  - Tallennettu vaihe jatkuu oikein.
  - Kaikki vaiheet saavuttavat lopputilan.

### P6.3 Tehtävät (PS 5.7) – `src/core/quests.ts` ja `content/game/quests.json`

- Tehtävä koostuu ehdosta ja palkinnosta. Tehtävissä ei ole määräaikoja.
- **Ehtotyypit:**
  - `buildPart(part, count)`
  - `solveSite(id)`
  - `own(species, count)`
  - `beatTrainer(id)`
  - `feed(count)`
  - `harvest(count)`.
- **Maailman 1 tehtävät (10):**
  1. Rakenna pesä
  2. Tee pesästä talo (seinät, ovi ja katto)
  3. Rakenna silta joen yli
  4. Tuo minulle kaksi Lehtinorsua
  5. Kylvä ja korjaa pelto
  6. Rakenna majakka (avaa majakan)
  7. Rakenna verstas (avaa verstaan)
  8. Pääse kukkulalle
  9. Pääse kelluvalle saarelle
  10. Voita mestari Lehvä.
- Tehtäväpallo HUDissa näyttää yhden aktiivisen tehtävän kuvana ja edistymisen (●●○). Opas lukee tehtävän ääneen.
- **Testit:**
  - Jokainen ehtotyyppi täyttyy oikeasta tapahtumasta eikä väärästä.
  - Palkinto annetaan kerran.
  - Tehtäväketju etenee.

---

## P7 – Ohjaus ja ilme (3 pv)

### P7.1 Ohjaustikku ja toimintonappi (PS 8)

- **Vasen alakulma:** virtuaalinen ohjaustikku (halkaisija 120 px, kelluva: ilmestyy kosketuskohtaan vasemmassa puoliskossa). Liikkeen suunta on suhteessa kameraan.
- **Oikea alakulma:** iso toimintonappi (96 px). Sen kuvake vaihtuu tilanteen mukaan:
  - ✋ ota kuutio
  - 💬 puhu
  - 🧊 heitä
  - 🏠 sisälle
  - 🌀 portaali
  - Kohde on lähin vuorovaikutettava asia 2 ruudun sisällä.
- **Kamera** seuraa pelaajaa perspektiivikuvakulmasta (key art -tyyli). Yhden sormen veto oikealla puoliskolla kiertää kameraa.
- **Napauta ja kävele** jää käyttöön, ja vanhempien asetuksissa voi valita kumman tahansa oletukseksi. Lapsitesti ratkaisee oletuksen.
- **Törmäys:** pelaaja liikkuu vapaasti ruudukon sisällä (ei ruutu kerrallaan). Hahmo liukuu esteiden reunoja pitkin, ja tasoero sallitaan vain portaissa.
- **Testit** (`tests/core/move.test.ts`, puhdas liikefunktio):
  - Seinään törmätessä hahmo liukuu.
  - Kallion yli ei pääse.
  - Portaat nostavat tasoa.

### P7.2 Kansikuvan ilme – kevyt versio V2-suunnitelmasta

Tähän otetaan vain se, mikä tukee prototyyppiä. Maasto on valmis, joten editoitavaa vokselimoottoria ei tarvita.

- **Valaistus:**
  - Kultainen aurinkovalo (matala kulma, `#FFD9A0`) ja hemisphere-valo.
  - Pehmeät varjot.
  - Sumu horisonttiin.
  - Gradienttitaivas ja pilvet.
- **Bloom** (`@react-three/postprocessing`) hehkuville kohteille: MiniBox, lyhdyt, ikkunat ja portaali. Mobiilissa bloom on oletuksena pois päältä (laatutaso).
- **Maasto:** kuutioruudut, joissa on pikselitekstuuri (proseduraalinen 16 px -atlas, `NearestFilter`: ruoho, multa, kivi, hiekka ja lankku). Kallioiden sivuilla näkyvät multa- ja kivikerrokset.
- **Maamerkit taustalla:** tuulimylly, kaukaiset kelluvat saaret, ilmapallo ja leijuvat värikuutiot.
- **Pelaaja-avatar** (PS 5.6 ja 19):
  - Pyöristetty kuutiotyyli ja **reppu**, jossa hehkuu MiniBox.
  - Oma muotokieli: isompi pää, pyöreät silmät ja selkeästi erilainen kuin Steve (PS 19.2).
  - Käden MiniBox näkyy aina (PS 5.1).
- **BoxPetit** (PS 10: "pyöreitä ja ilmeikkäitä, eivät teräväkulmaisia"):
  - Nykyinen chibi-robottilelumalli (`pet.tsx`) on hyvä pohja.
  - Uusia ruumiinosia tarvitaan 8 linjalle: norsun korvat ja kärsä, sammakko, pupu, siili, kettu ja salamahäntä, robottikissa, pilvilammas ja koira.
  - Vaiheet erottuvat koolla ja yksityiskohdilla.
- **Siluettitesti:** kaikki 24 lajia muotokuvina 64 px:ssä harmaasävyisinä rinnakkain (`?debug=pets`).

### P7.3 Laatutasot

- **low:** dpr 1, ei bloomia, varjot 1024.
- **high:** dpr 2, bloom, varjot 2048.
- Automaattinen tunnistus FPS-mittarilla ensimmäisten 3 sekunnin aikana.

---

## P8 – Vanhemmat ja testivalmius (1 pv)

### P8.1 Vanhempien portti (PS 8 ja 9)

- ☰ → 👨‍👩‍👧, ja ovella on laskutehtävä, esimerkiksi "6 × 7 = ?" (4 vaihtoehtoa).
- **Asetukset:**
  - ääni ja musiikki sekä opas päälle tai pois
  - ohjaustapa (tikku tai napautus)
  - päivittäinen aikaraja (ei / 15 / 30 / 45 / 60 min).
  - Aikarajan täyttyessä kaveri haukottelee ja opas sanoo "Nyt on hyvä hetki levätä!", ja peli tallentuu. Pelaamista voi jatkaa vain portin kautta.
- **Ensimmäisen kokemuksen ohitus**, tallennuksen vienti ja tuonti (JSON-tiedosto) sekä nollaus.
- **Ei tilejä eikä verkkoa:** kaikki tallentuu laitteelle.

### P8.2 Paikallinen testiraportti (PS 16)

`src/core/telemetry.ts` toimii vain laitteella. Se laskee:
- jokaisen ensimmäisen kokemuksen vaiheen keston
- rakennusten, nappausten ja ottelujen määrät ensimmäisen tunnin aikana
- epäonnistuneet asetukset ja niiden syyt
- session pituudet.

Vanhempien alueella on "Testiraportti"-näkymä ja "Kopioi"-nappi. Mitään ei lähetetä minnekään.

### P8.3 Lapsitestiprotokolla – `docs/testing/lapsitesti-protokolla.md`

- **5–8 lasta, 20 minuuttia, ei ohjeita** (PS 16).
- Havaintolomake PS:n kysymyksillä ja lisäksi:
  - löytyikö rakentaminen 2 minuutissa
  - ymmärtääkö lapsi heiton
  - kumpaa ohjausta lapsi käytti
  - mainitseeko lapsi kaverin nimeltä
  - kumpi veturi kiinnostaa enemmän (PS 18.1).
- Testiraportti kopioidaan lomakkeen liitteeksi.

---

## 4. Poistuva ja arkistoitava koodi

| Poistuu | Korvaa |
|---|---|
| `scenes/VillageScene.tsx`, `world/Board.tsx`, koristelutila, rakennusten tasopäivitykset, energiakaivo, `fountain` | `WorldScene`, tontti ja osat |
| Rakennukset `robot_stable`, `dress_shop`, `museum` ja `energy_well` | Verstas, pesä, majakka ja kaverikirja ☰-valikossa |
| Puhtaustarve, pesutoiminto ja kylpy | – (PS: 3 tarvetta) |
| 28 vanhaa lajia | Arkisto migraatiota varten |
| Alueet a2–a5 pelattavina | Piilotettu, ja kartassa "Tulossa!" |

`src/components/tasks/*` (opetustehtävät) säilyy koskemattomana myöhempää opetuslisäosaa varten (PS 14).

---

## 5. Valmiin prototyypin hyväksyntä

- [ ] Uusi pelaaja käy läpi PS:n luvun 4 kuusi vaihetta noin 10 minuutissa ilman aikuisen apua.
- [ ] Tontille voi rakentaa pesän, talon, pellon, leikkipaikan, verstaan ja majakan, ja jokainen rakennus toimii.
- [ ] Kaikki kolme rakennuspaikkaa avaavat uuden alueen.
- [ ] Maailmassa 1 voi napata 6 lajia. Mestari Lehvän voi voittaa, ja siitä saa merkin.
- [ ] Kaverikirjassa on 24 riviä. Kaverit kehittyvät kolmessa vaiheessa juhlan kera.
- [ ] Opas puhuu suomea, ja jokaisen repliikin voi toistaa.
- [ ] Vanha tallennus muuntuu ja kaverit säilyvät.
- [ ] Vähintään 45 FPS iPadilla ja selkeä ilme kansikuvan hengessä.
- [ ] Testejä on noin 150, ja tyyppitarkistus, lint ja build menevät läpi.
- [ ] Lapsitestiprotokolla on valmis, ja ensimmäinen testikierros pidetty.

---

## 6. Havainnot luonnoksesta 2.0 (korjausehdotukset PS:ään)

1. **Nimitörmäys "Mestari":** kehitysvaiheet ovat Pikkuinen → Kasvaja → **Mestari**, mutta mestareita ovat myös saarten vartijat. Lapselle tämä on hämmentävää, esimerkiksi "voitin Mestarin Mestarillani". **Ehdotus:** Pikkuinen → Kasvaja → **Loisto** (tai Sankari).
2. **Boksikoiran tyyppi on "Neutraali", mutta tyyppilistassa ei ole neutraalia tyyppiä.** **Ehdotus:** Boksikoira on Pilvi-tyyppiä, jolloin Pilvi on PS:n mukaan neutraali tukityyppi.
3. **Aloitusvalinnan reiluus:** jos aloitusvaihtoehdot olisivat Vesi, Aurinko ja Metsä, Vesi voittaisi Auringon ja Aurinko Metsän, mutta Metsä ei voittaisi kumpaakaan. Valinta ei siis olisi tasapuolinen. **Ehdotus (käytössä prototyypissä):** Boksikoira (Pilvi), Lehtinorsu (Metsä) ja Roiskuri (Vesi), joiden välillä ei ole etuja.
4. **MechaMiu (Ukkonen/Kivi):** Kivi voittaa Ukkosen, joten kaksoistyypin suhteet ovat 6–7-vuotiaalle vaikeita hahmottaa. **Ehdotus:** maailmoissa 1–2 vain yksityyppisiä kavereita, ja MechaMiu tulee mukaan myöhemmin (maailma 5).
5. **Nappaus:** PS 5.2 kuvaa mekaniikan "väsytä ja heitä", mutta PS 19 suosittelee omaa mekaniikkaa (rauhoittaminen ja ystävystyminen). **Ehdotus (P5.1):** molemmat tiet ovat mukana: väsytä tai rauhoita herkulla, ja sitten heitä MiniBox. Lisäksi kolmas yritys onnistuu aina. Tämä on oma kokonaisuus eikä heittopallon kopio.
6. **Ohjaus:** ohjaustikku ja 3D-kamera ovat 6-vuotiaalle usein vaikeita, kun taas napautuskävely toimii heti. **Ehdotus:** molemmat ovat käytössä, ja lapsitesti ratkaisee oletuksen (P7.1).
7. **PS 11 kuvaa nykyisen selainversion "taistelunäkymäksi".** Se sisältää kuitenkin jo maailman, ottelut, nappauksen, hoidon, kaupan, vaatteet, kaverikirjan ja evoluution. Tämä vaikuttaa moottoripäätökseen (liite A): uudelleenkirjoituksen hinta on suurempi kuin luonnos antaa ymmärtää.
8. **PS 19, patenttitilanne:** tiedot ("hakutulosten mukaan 6.12.2026") muuttuvat nopeasti. Merkitse ne päivätyiksi ja tarkista juristilla ennen julkaisua, kuten PS itse ohjeistaa.
9. **PS 9, tietosuoja:** "vanhemman sähköposti" tarkoittaa tiliä ja taustajärjestelmää. Prototyypissä ei ole tilejä (P8.1), joten tietoja ei kerätä lainkaan. Tämä on hyvä lähtökohta lapsitesteille.
10. **PS 5.1, sama heittoele rakentamiseen ja nappaukseen** on erinomainen ratkaisu: yksi liike opitaan kerran. Se toteutetaan yhteisenä komponenttina (P2.3 ja P5.1).

---

## Liite A – Moottoripäätös (PS 18.4) prototyypin jälkeen

PS suosittelee vertical slicen tekemistä Unityllä tai Godotilla. Prototyypin aikana kerätään tietoa päätöstä varten. Kolmas vaihtoehto on jatkaa nykyisellä web-pinolla.

| Kriteeri | Unity | Godot | Web (nykyinen) + Capacitor |
|---|---|---|---|
| Uudelleenkirjoitus | Kaikki | Kaikki | Ei. Noin 10 000 riviä ja testattu ydin säilyvät |
| Mobiilisuorituskyky (3D, varjot, bloom) | Paras | Hyvä | Riittävä tableteissa ja rajallinen halvoissa puhelimissa (mitataan P7:ssä) |
| Kauppajulkaisu (iOS ja Android) | Natiivi | Natiivi | Capacitor-kääre. Lapsikategoria vaatii saman tietosuojan |
| Rekrytointi | Helpoin | Kohtalainen | Web- ja React-osaajia on runsaasti, three.js-osaajia vähemmän |
| AI-avusteinen kehitys | Hyvä | Kohtalainen | Erinomainen (sama pino kuin nyt) |
| Lisenssikulut | Maksullinen yli rajan | Ilmainen | Ilmainen |

**Ehdotus:**
- Päätös tehdään P7:n suorituskykymittausten ja lapsitestin jälkeen.
- **Jos tabletit pyörivät vähintään 45 FPS:llä:** vertical slice tehdään webillä (nopein tie testattavaan versioon), ja natiivimoottori valitaan vasta julkaisuversioon tiimin mukaan.
- **Jos eivät pyöri:** Unity, ja nykyinen `src/core` toimii logiikan määrittelynä ja testitapausten lähteenä siirrossa.

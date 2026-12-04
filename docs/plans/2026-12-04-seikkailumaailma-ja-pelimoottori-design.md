# Seikkailumaailma & pelimoottori – design v1

**Päiväys:** 2026-12-04
**Tila:** Luonnos hyväksyttäväksi
**Pohjana:** `2026-12-03-minibox-world-suunnitelma.md` (visio), `2026-12-03-coc-style-village-design.md` (kylä, toteutettu v0.4)

---

## 0. Tiivistelmä

MiniBox World koostuu kahdesta tilasta:

1. **Kylä (Clash-tila)** – rakennetaan, päivitetään ja koristellaan. On jo toteutettu (v0.4).
2. **Seikkailumaailma (Pokémon-tila)** – kuljetaan Elämän metsän alueiden halki. Matkalla kohdataan villejä robotti-olentoja (**MiniBotteja**). Ne kohdataan vuoropohjaisessa **kohtaamisessa** (taistelu), jonka voi voittaa tai jossa olennon voi **napata kaveriksi**. Omaa robottia kehitetään tasoilla, liikkeillä, osilla ja evoluutiolla.

Oppiminen ei ole erillinen kerros, vaan taistelun moottori. Superliikkeet ja nappaaminen latautuvat pikatehtävillä, ja alueiden asemat ovat isompia oppimistehtäviä.

### Lukitut päätökset (perustelu kohdassa 4)

| Päätös | Valinta |
|---|---|
| Taistelun ydin | **Sekoitus**: tavalliset liikkeet ovat vapaita, superliike ja kapseli vaativat pikatehtävän |
| Kohtaamiset | **Näkyvät villit botit** kartalla (Pokémon Let's Go -tyyli), ei satunnaisia yllätyksiä |
| Häviäminen | Ei kuolemaa eikä menetyksiä: tiimi "väsyy" ja palaa kylään lepäämään |
| Tyypit | 4 tyyppiä: Kipinä, Lehti, Kide ja Nappi (neutraali) |
| Tiimi | 3 bottia mukana (tallin päivitys 4 → 6), loput tallissa |
| Moottori | Nykyinen R3F-moottori yleistetään: data-ohjattu karttarenderöijä ja puhdas TS-taistelusimulaatio |

---

## 1. Pelaajan kokemus (yksi pelikerta, 10–20 min)

```
Kylä ── portti ──▶ Alue (kartta)
  ▲                  │  kävele, tutki, löydä yllätyksiä
  │                  ├─ näkyvä villi botti ──▶ KOHTAAMINEN ──▶ voitto / nappaus / pako
  │                  ├─ asema (oppimistehtävä) ──▶ osa + energiaa
  │                  └─ vartija (alueen pomo) ──▶ merkki + seuraava alue auki
  └── energia, napit, uudet kaverit ◀──┘
Kylässä: hoida tiimi, vaihda kokoonpano, päivitä rakennuksia, katso Kaverikirjaa
```

**Tunnekaari:** uteliaisuus (mikä tuo on?) → jännitys (kohtaaminen) → onnistuminen (oikea vastaus = superosuma) → omistajuus (uusi kaveri, evoluutio) → kotiinpaluu (kylä kasvaa).

---

## 2. Elämän metsä – maailmankartta

Viisi aluetta, jotka avautuvat järjestyksessä. Jokaisessa alueessa on:

- oma biomi ja väripaletti
- 3 asemaa (oppimistehtävät)
- 4–6 villiä lajia
- 1 vartija
- 2–4 yllätystä
- 1 NPC-hahmo, joka antaa vihjeitä ja pikkutehtäviä

| # | Alue | Biomi | Oppimisteema | Villit (tyyppi) | Vartija | Avaa |
|---|---|---|---|---|---|---|
| A1 | **Pehmeä polku** | Lehtimetsä, pahvisilta, kukkaniitty | Luvut 1–20, yhteenlasku | Sammalsiili (L), Pahvipupu (N), Hehkumato (K), Pörriäinen (L) | **Sammal-Siili-mummo** (L) | A2 |
| A2 | **Kristallijärvi** | Järvi, jääluola, puro | Elinympäristöt, veden olomuodot | Purosammakko (Ki), Kidekala (Ki), Kide-karhunpentu (Ki), Pahvipupu (N) | **Kide-karhu** (Ki) | A3 |
| A3 | **Sienilaakso** | Hämärä laakso, hehkusienet | Muodot, koko- ja pituusvertailu | Sumusieni (L), Lyhtymato (K), Vieteriorava (N), Kipinäkärpänen (K) | **Lyhty-Lepakko** (K) | A4 |
| A4 | **Tuulikukkula** | Tuulimyllyt, pilvet, kalliot | Vuodenajat, sää, kellonajat | Paperilokki (N), Siemenpallero (L), Huurrehiiri (Ki), Kipinäkärpänen (K) | **Tuuliviiri-Kotka** (N) | A5 |
| A5 | **Sydänpuu** | Valtava vanha puu, juuriluolat | Kertaus: kaikki teemat, lyhyet lukutehtävät | Kaikkien alueiden harvinaiset muodot | **Metsän Ydin** (kaikki tyypit vuorotellen) | Loppu + "Lukujen laakso tulossa" |

**Alueen kartta:** 24×24 ruudukko. A1 rakennetaan nykyisen metsäkartan pohjalle.

- **Maaruututyypit:** nurmi, polku, **pusikko** (villit botit liikkuvat siellä), vesi (ei kuljettava ennen kykyä), kallio (este).
- **Kyvyt avaavat oikoteitä** (Metroidvania-kevyt): Kipinä sulattaa jääesteen, Lehti kasvattaa köynnössillan ja Kide jäädyttää puron kävelysillaksi. Tarvittava kyky voi olla tiimin kenellä tahansa, ei vain aloitusrobotilla. Näin kaverien nappaaminen on hyödyllistä myös tutkimisessa.

**Asemat (15 kpl):** Nykyiset 3 ovat A1:n asemat. Tehtävätyypit:

- `build_recipe`
- `habitat_sort`
- `order_sequence`
- **uudet:** `measure_compare`, `shape_match`, `clock_read`, `read_pick` (lue sana ja valitse kuva)

**Vartija** avautuu, kun alueen 3 asemaa on suoritettu. Vartija ei ole vihollinen. Se on alueen suojelija, joka "testaa, oletko valmis". Voiton jälkeen siitä tulee ystävä:

- Se antaa **merkin**, joka nostaa tiimin tasokattoa ja avaa seuraavan alueen.
- Se on myöhemmin napattavissa kaveriksi, kun kaikki 5 merkkiä on kerätty (palkintosilmukka loppupeliin).

---

## 3. MiniBotit – olennot

### 3.1 Tyypit (lapsen logiikalla selitettävät)

```
        🔥 Kipinä
       ▲         ╲
 sammuttaa     kuivattaa
     ╱             ▼
 💧 Kide ◀─juo─ 🍃 Lehti

Kipinä > Lehti  ("lämpö kuivattaa lehdet")
Lehti  > Kide   ("kasvit juovat veden")
Kide   > Kipinä ("vesi sammuttaa kipinän")
Nappi  = neutraali kaikkia vastaan, mutta paras tukiliikkeissä (korjaa, suojaa)
```

- Tehokas osuma ×1,5 ("Super!"), heikko ×0,67 ("Ei kovin tehokas…"). Immuniteetteja ei ole.
- Tyyppisymbolit (🔥🍃💧⚙️) ja värit näkyvät aina, joten lukutaitoa ei tarvita.

**Aloitusrobotit:** Kipinä-kettu = Kipinä, Lehti-pöllö = Lehti, **Nappi-hiiri saa Kide-tyypin** ("vesinapit", supervoima Korjaa/yhdistä säilyy tukiliikkeenä). Nappi-hiiren tyyppi on avoin päätös, katso kohta 12.

### 3.2 Lajilista World 1 (22 muotoa)

| Laji | Tyyppi | Evoluutio | Harvinaisuus | Alue |
|---|---|---|---|---|
| Kipinä-kettu → Liekki-kettu → Aurinko-kettu | K | Tasot 8, 16 | Aloitus | – |
| Lehti-pöllö → Lehvä-pöllö → Metsä-pöllö | L | 8, 16 | Aloitus | – |
| Nappi-hiiri → Pisara-hiiri → Revontuli-hiiri | Ki | 8, 16 | Aloitus | – |
| Sammalsiili → Kuusisiili | L | 10 | Yleinen | A1 |
| Pahvipupu → Laatikkopupu | N | 9 | Yleinen | A1, A2 |
| Hehkumato → Lyhtymato | K | 10 | Yleinen | A1, A3 |
| Pörriäinen | L | – | Melko harvinainen | A1 |
| Purosammakko → Lammikkosammakko | Ki | 11 | Yleinen | A2 |
| Kidekala | Ki | – | Melko harvinainen | A2 |
| Kide-karhunpentu | Ki | (→ Kide-karhu, vartija) | Harvinainen | A2 |
| Sumusieni | L | – | Yleinen | A3 |
| Vieteriorava | N | – | Yleinen | A3 |
| Kipinäkärpänen | K | – | Melko harvinainen | A3, A4 |
| Paperilokki | N | – | Yleinen | A4 |
| Siemenpallero | L | – | Yleinen | A4 |
| Huurrehiiri | Ki | – | Melko harvinainen | A4 |

Lisäksi 5 vartijaa ja **Metsän Ydin** (legendaarinen), napattavissa loppupelissä.

### 3.3 Tilastot (yksinkertaiset)

Jokaisella botilla on neljä arvoa:

- **Puhti** (kestävyys / HP)
- **Voima** (hyökkäys)
- **Suoja** (puolustus)
- **Vauhti** (vuorojärjestys)

Arvo = `pohja × (1 + taso × 0,1)` + osien bonukset. Yksilöarvoja tai geenejä ei ole, eli kaksi samaa lajia ja tasoa ovat aina samanlaiset. Näin lapsi ymmärtää järjestelmän ja vanhempi voi tarkistaa sen.

### 3.4 Liikkeet

Jokaisella botilla on 4 liikepaikkaa. Liikkeitä on kolmea luokkaa:

| Luokka | Esimerkki | Sääntö |
|---|---|---|
| **Perusliike** | Kipinäpomppu (K, voima 40) | Aina käytettävissä |
| **Tukiliike** | Nappikorjaus (N, palauttaa 30 % puhtia), Lehtisuoja (suoja +1 vaihe 3 vuoroksi) | 3 käyttöä per kohtaaminen |
| **Superliike** | Aurinkosäde (K, voima 90) | Lataus täyttyy 3 vuorossa, laukaisu vaatii **pikatehtävän** |

Botti oppii uusia liikkeitä tasoilla (taulukko lajidatassa). Kun liikepaikat ovat täynnä, ruutu kysyy, minkä liikkeen botti unohtaa. Liikkeitä on yhteensä noin 30.

---

## 4. Kohtaaminen (taistelujärjestelmä)

### 4.1 Rakenne

- **1 vs 1, vuoropohjainen.** Nopeampi botti toimii ensin, ja tasatilanteessa pelaaja.
- **Pelaajan vuoro, 4 isoa nappia:**
  - **Liikkeet:** 4 liikettä (ikoni, tyypin väri, nimi).
  - **Kapseli:** yritä napata.
  - **Vaihda:** vaihda tiimin botti.
  - **Kotiin:** pako. Onnistuu aina villejä vastaan, ei vartijaa vastaan.
- **Ei aikarajoja.** Vuoro odottaa niin kauan kuin lapsi miettii.

### 4.2 Pikatehtävät (oppimisen moottori)

Superliike ja kapseli avaavat ison kortin, jossa on yksi kysymys ja 3 vastausvaihtoehtoa.

| Tulos | Superliike | Kapseli |
|---|---|---|
| Oikein | ×2 voima + erikoisanimaatio | +40 % nappausmahdollisuus |
| Väärin | ×1 voima, lempeä vihje, oikea vastaus näytetään | Ei bonusta, kapseli heitetään silti |

**Kysymyspankki** on generoitu (ei käsin kirjoitettu lista). Aiheen määrää alueen oppimisteema:

- A1: yhteen- ja vähennyslasku 0–20, lukumäärä
- A2: elinympäristöt, olomuodot
- A3: muodot, vertailu (pidempi, painavampi)
- A4: vuodenajat, sää, kellonajat (tasatunnit)
- A5: kaikki edellä mainitut ja lyhyet sanat

**Mukautuva vaikeus:** jokaisesta taidosta pidetään kirjaa viimeisten 10 vastauksen osumaprosentilla. Yli 80 % nostaa tasoa ja alle 50 % laskee sitä. Ikäprofiili (6–7 / 8–9 v) asettaa lähtötason. Arvosanoja ei näytetä lapselle. Vanhempien näkymä on myöhempi vaihe.

### 4.3 Vahinkokaava

```
vahinko = ceil( (liikkeen voima × hyökkääjän Voima / puolustajan Suoja) / 5
                × tyyppikerroin × tehtäväkerroin × satunnaisuus[0,9–1,1] )
min 1
```

Simulaatio käyttää **siemennettyä satunnaislukugeneraattoria** (mulberry32). Taistelu on toistettavissa testeissä, ja bugiraportista voi toistaa saman kohtaamisen.

### 4.4 Lopputulokset

| Lopputulos | Ehto | Seuraus |
|---|---|---|
| **Voitto** | Villin botin puhti 0 → "rauhoittui" | Kokemusta (XP) koko tiimille (osallistuneet 100 %, muut 50 %), 2–5 🔘. Botti hyppää iloisena pois kartalta ja palaa hetken päästä |
| **Nappaus** | Kapseli onnistuu | Botti liittyy tiimiin tai talliin, merkintä Kaverikirjaan, iso juhla |
| **Pako** | Kotiin-nappi | Ei seurauksia. Villi botti pysyy kartalla |
| **Väsyminen** | Koko tiimin puhti 0 | "Tiimi väsähti" → siirto kylän talliin, kaikki lepäävät täyteen. **Mitään ei menetetä** (ei napit, ei botit, ei kokemus) |

**Nappauksen todennäköisyys:**

```
p = lajin pohja (yleinen 0,6 / melko harv. 0,4 / harv. 0,25)
    × (1,4 − puhti%)          // väsynyt on helpompi
    + tehtäväbonus (0 / 0,4)
    + kapselityypin bonus (perus 0 / Kultakapseli 0,2)
clamp 0,05–0,95
```

Jos nappaus epäonnistuu, botti pomppaa ulos kapselista ja kohtaaminen jatkuu. Kapseli kuluu.

### 4.5 Villien bottien tekoäly

- **Villit:** painotettu satunnaisuus. Botti käyttää 70 % ajasta parasta tyyppietua antavaa liikettä ja 30 % ajasta jotain muuta. Jos puhtia on alle 30 %, villi botti käyttää tukiliikettä, jos sillä on sellainen.
- **Vartijat:** käsikirjoitettu kuvio datassa, esimerkiksi `[hyökkäys, hyökkäys, suoja, superliike]`. Ennen superliikettä tulee "lataus"-varoitus, jotta lapsi oppii ennakoimaan.

### 4.6 Tunnetaso ja sanasto (lapsiturvallisuus)

- Ei sanoja "kuolla", "tappaa", "vahingoittaa". Käytetään sanoja **puhti, väsähti, rauhoittui, kaveri**.
- Osumat näkyvät tähtinä, kipinöinä ja lehtipölläyksinä. Botti horjahtaa ja pyörähtää, mutta ei kaadu "kuolleeksi".
- Villit botit ovat "sekaisin" (ruutu niiden yllä). Rauhoittumisen jälkeen ruutu katoaa ja ne iloitsevat. Taistelu on siis tarinallisesti **apua**, mikä sopii visioon.
- PvP:tä tai pelaajien välisiä taisteluita ei tehdä World 1:ssä. Ystävän kanssa voi myöhemmin vaihtaa botteja.

---

## 5. Robotin kehitys

| Järjestelmä | Miten toimii | Mistä saa |
|---|---|---|
| **Taso (1–25)** | XP-käyrä `xp(n) = 20 × n^1,6`. Tasokatto = 10 + 3 × merkit | Kohtaamiset, asemat (iso XP) |
| **Liikkeet** | Lajikohtainen oppimistaulukko | Tasot, osat |
| **Evoluutio** | Aloitusrobotit tasoilla 8 ja 16, villit yhden kerran. Lapsi voi **siirtää evoluutiota** ("Ei vielä") | Taso |
| **Osat** (asemista) | 3 osapaikkaa: Ydin, Siivet, Merkki. Antavat tilastobonuksia tai liikkeen (Hehkuva ydin: +10 % puhti, Lehtisiivet: oppii Tuulihypyn) | Asemat, vartijat |
| **Hoito** (Robottitalli) | Lepo palauttaa puhdin. Hoitotaso antaa pienen tunnebonuksen (+5 % kokemus) | Kylä |
| **Asut** (Pukimo) | Kosmeettisia, eivät vaikuta tilastoihin | Kylä |

Evoluutio näkyy myös 3D-mallissa: koko kasvaa, lisäosia tulee ja värit vaihtuvat. Kaikki lajit tuotetaan samasta parametrisesta mallista (kohta 7.5).

---

## 6. Talous ja kylän uudet roolit

| Resurssi | Saa | Käyttö |
|---|---|---|
| 💎 Energia | Asemat (+15), vartijat (+30), asemien uusinnat (+5) | Rakennusten päivitykset |
| 🔘 Napit | Kohtaamiset (2–5), yllätykset | Koristeet, **kapselit** |
| 📦 Ystäväkapseli | Kapselipaja: 3 🔘 / kpl. Ensimmäiset 5 ilmaiseksi | Nappaus |
| 🩹 Korjaussarja | Kapselipaja: 4 🔘 | Palauttaa 50 % puhtia kohtaamisessa |

**Kylän muutokset:**

- **Robottitalli:** tiimin hallinta (vaihda kokoonpano, tallissa asuvat botit vaeltelevat kylässä näkyvinä). Päivitykset kasvattavat tiimin kokoa 3 → 4 → 6.
- **Kokoelmamuseo → Kaverikirja** ("Botidex"): nähdyt ja napatut lajit, tyypit, mistä ne löytyvät ja hauska fakta (jokainen fakta on minioppitunti).
- **Uusi rakennus: Kapselipaja** (3×3). Avautuu talon tasolla 1.
- **Kylän elävyys:** napatut botit näkyvät kylässä. Tämä on vahvin silta Clash- ja Pokémon-tilojen välillä.

Ei ajastimia eikä pelin sisäistä ostamista. Napit kertyvät pelaamalla.

---

## 7. Pelimoottori

### 7.1 Kerrokset

```
┌──────────────────────────────────────────────────────────────┐
│ Esitys (React + R3F)                                         │
│  VillageScene · OverworldScene · BattleScene · HUD · Modaalit│
├──────────────────────────────────────────────────────────────┤
│ Tila (zustand-slicet, persist v3 + migraatiot)               │
│  player · party · inventory · world · village · settings     │
├──────────────────────────────────────────────────────────────┤
│ Ydin-simulaatio (puhdas TypeScript, ei Reactia, testattava)  │
│  battle · capture · progression · encounters · quiz · rng    │
├──────────────────────────────────────────────────────────────┤
│ Sisältö (JSON + zod-validointi buildissa)                    │
│  species · moves · types · areas/* · quiz · items · village  │
└──────────────────────────────────────────────────────────────┘
```

**Sääntö:** ydin ei tunne Reactia eikä Three.js:ää. Esitys ei laske pelilogiikkaa, vaan se toistaa ytimen tuottamia tapahtumia (events).

### 7.2 Scene-manageri

- Tila: `scene: { kind: "village" } | { kind: "overworld", areaId } | { kind: "battle", battleId, returnTo }`
- **Siirtymät:** iris-pyyhkäisy (DOM-overlay ja CSS-maski, 400 ms) ja äänitehoste. Kohtaamisen alussa tulee Pokémon-henkinen "välähdys" ja botin hyppy.
- Overworld-tila (pelaajan ruutu, villien bottien sijainnit) säilyy taistelun ajan, joten paluu jatkuu samasta kohdasta.

### 7.3 Overworld-moottori (yleistää nykyisen ForestScenen)

**Karttadata** (`content/world1/areas/a1_pehmea_polku.json`):

```jsonc
{
  "areaId": "a1",
  "size": [24, 24],
  "theme": "leaf_forest",
  "tiles": ["gggggppppttttt…", "…"],   // g=nurmi p=polku t=pusikko w=vesi r=kallio
  "spawn": [4, 20],
  "warps": [{ "at": [2, 20], "to": "village" }, { "at": [23, 5], "to": "a2", "requires": "badge_a1" }],
  "stations": [{ "nodeId": "korjaa-silta", "model": "bridge", "at": [7, 10], "front": [8, 13] }],
  "guardian": { "speciesId": "sammal_siili_mummo", "at": [18, 3], "requires": ["korjaa-silta","auta-karhua","vuodenajat"] },
  "obstacles": [{ "kind": "ice_block", "at": [12, 8], "clearedBy": "kipina" }],
  "wild": {
    "maxOnMap": 4,
    "table": [
      { "speciesId": "sammalsiili", "levels": [2, 4], "weight": 40 },
      { "speciesId": "pahvipupu",   "levels": [2, 3], "weight": 35 },
      { "speciesId": "hehkumato",   "levels": [3, 5], "weight": 20 },
      { "speciesId": "porriainen",  "levels": [4, 5], "weight": 5 }
    ]
  },
  "npcs": [{ "id": "etana_eino", "at": [6, 18], "dialog": "a1_eino" }],
  "decor": [/* kuten nyt */],
  "surprises": [/* kuten nyt */]
}
```

**Järjestelmät:**

- **Ruutuliike** ja A* (nykyinen `grid.ts`). Maastotyypit määräävät kuljettavuuden.
- **Villit botit:** spawner pitää kartalla `maxOnMap` bottia pusikkoalueilla.
  - Botit vaeltelevat hitaasti pusikon sisällä.
  - Kun pelaaja koskettaa bottia tai kävelee sen viereen, alkaa kohtaaminen.
  - Botin yllä näkyy tyyppisymboli ja taso.
  - Rauhoitettu tai napattu botti katoaa ja uusi syntyy 30–60 s kuluttua jonnekin muualle.
- **Esteet ja kyvyt:** napautetaan estettä → jos tiimissä on oikea tyyppi, botti tulee esiin ja tekee animaation → este poistuu pysyvästi (tallennetaan).
- **NPC-dialogit:** lyhyitä, puhekuplina, ääniluku myöhemmin.
- **Kartan visuaali:** nykyinen Board yleistetään laattakarttaan, jossa jokaiselle maastotyypille on oma instanced-mesh (vesi animoituu, pusikko heiluu tuulessa).

### 7.4 Taistelumoottori (puhdas TS)

```ts
type BattleState = {
  seed: number; turn: number;
  player: { activeIdx: number; team: BattleBot[] };
  foe: { bot: BattleBot; kind: "wild" | "guardian"; script?: MoveId[] };
  charge: number;               // superliikkeen lataus 0–3
  phase: "choose" | "quiz" | "resolving" | "ended";
  outcome?: "won" | "caught" | "fled" | "tired";
};

type BattleAction =
  | { kind: "move"; moveIdx: number }
  | { kind: "super"; quizCorrect: boolean }
  | { kind: "capsule"; capsule: ItemId; quizCorrect: boolean }
  | { kind: "item"; item: ItemId }
  | { kind: "switch"; teamIdx: number }
  | { kind: "flee" };

type BattleEvent =
  | { t: "attack"; by: Side; move: MoveId }
  | { t: "hit"; on: Side; amount: number; effect: "super" | "normal" | "weak" }
  | { t: "status"; on: Side; stat: Stat; delta: number }
  | { t: "heal"; on: Side; amount: number }
  | { t: "capsuleThrow"; shakes: 0 | 1 | 2 | 3; success: boolean }
  | { t: "tired"; side: Side } | { t: "switch"; idx: number }
  | { t: "xp"; botId: string; amount: number; levelUp?: number; learned?: MoveId[]; evolves?: SpeciesId }
  | { t: "end"; outcome: Outcome };

function step(state: BattleState, action: BattleAction, content: Content): { state: BattleState; events: BattleEvent[] };
```

- **Esitys** syöttää tapahtumat jonoon (`EventPlayer`), joka toistaa ne järjestyksessä: animaatio, teksti, ääni ja puhtipalkin liukuma. Lapsi voi nopeuttaa toistoa napauttamalla.
- **BattleScene (3D):**
  - Pyöreä areena alueen teemalla.
  - Pelaajan botti näkyy takaa vasemmalla ja villi botti edessä oikealla, kamera on kiinteä.
  - Isot puhtipalkit ja nimet DOM-HUDissa.
  - Liike-efektit tehdään partikkeleina: kipinät, lehtipyörre, vesiroiske ja nappisade.

### 7.5 Parametrinen botimalli (skaalautuva taide)

Yksi `BotModel` rakentaa kaikki 25+ muotoa datasta:

```jsonc
"sammalsiili": {
  "body": "round", "head": "small", "ears": "none", "tail": "stub",
  "back": "spikes", "eyes": "dot", "palette": ["#7BC67E", "#4E8F52", "#F3D9A4"],
  "scale": 0.8, "idle": "waddle"
}
```

- Osat on koottu kirjastosta: vartalot 5, korvat 6, hännät 5, selkäosat 6, silmät 4, asusteet.
- Evoluutio vaihtaa osia ja kasvattaa kokoa.
- Kun taiteilija tekee myöhemmin glTF-malleja, ne korvaavat osat lajikohtaisesti ilman, että ytimeen tarvitsee koskea.

### 7.6 Tallennus v3

```ts
type SaveV3 = {
  version: 3;
  player: { name?: string; ageBand: "6-7" | "8-9" };
  bots: Record<BotUid, { speciesId; nickname?; level; xp; moves: MoveId[]; parts: PartSlots; outfit }>;
  party: BotUid[];                 // max teamSize
  inventory: Record<ItemId, number>;
  world: { unlockedAreas; badges; completedNodes; clearedObstacles; collected; dex: { seen; caught } };
  village: { entities; energy; pendingEnergy; buttons };
  skills: Record<SkillId, { recent: boolean[]; tier: number }>;
  settings: { muted; reducedMotion };
};
```

- **Migraatio v2 → v3:** aloitusrobotista tulee ensimmäinen botti (taso = 3 + suoritetut asemat). Edistyminen, osat, kylä ja resurssit säilyvät.
- **Tallennuskohteet:**
  - Tallennus tapahtuu jokaisen kohtaamisen ja aseman jälkeen sekä kun scene vaihtuu. Kesken olevaa taistelua ei tallenneta: kesken lopetettu taistelu päättyy pakona.

### 7.7 Hakemistorakenne

```
content/world1/
  species.json  moves.json  types.json  items.json  quiz/*.json
  areas/a1_pehmea_polku.json … a5_sydanpuu.json
  dialogs.json
src/core/                 ← puhdas TS, ei Reactia
  rng.ts  types.ts  content.ts (zod)  stats.ts  battle/{step,damage,ai,capture}.ts
  progression.ts  encounters.ts  quiz/{generators,adaptive}.ts  save/{schema,migrate}.ts
src/game/                 ← R3F
  scenes/{VillageScene,OverworldScene,BattleScene}.tsx
  world/{TileMap,WildBots,Obstacles,Npcs,...}.tsx
  models/{BotModel,parts/*,buildings,decor,stations}.tsx
  battle/{EventPlayer,Arena,MoveFx}.tsx
src/hud/  battle/{BattleHud,MoveButtons,QuizCard,CapsuleThrow}.tsx  party/*  dex/*
tests/core/*.test.ts      ← vitest
```

### 7.8 Laatu ja testaus

- **Vitest ytimelle:**
  - vahinkokaava ja tyyppitaulukko
  - nappauksen todennäköisyys
  - XP-käyrä ja tasonnousu, liikkeiden oppiminen
  - evoluutio
  - tallennuksen migraatio v2 → v3
  - koko taistelu siemenellä (snapshot-testi)
- **Sisällön validointi:** zod tarkistaa JSONin buildissa, jotta rikkinäinen laji tai kartta kaatuu jo CI:ssä eikä lapsen ruudulla.
- **Suorituskyky:** overworld alle 120 draw callia (instanced-maasto), taistelu alle 60. 60 fps iPad 9 -tasolla.
- **Saavutettavuus:** isot kosketusalueet (min 64 px taistelussa), tyypit väri + symboli, `reducedMotion` vähentää ravistelua ja välähdyksiä.

---

## 8. Tasapaino (lähtöarvot, viritetään lapsitesteissä)

- **Kohtaamisen pituus:** 3–6 vuoroa villiä vastaan ja 8–12 vartijaa vastaan.
- **Aloitusrobotti** voittaa saman tason villin ilman superliikettä noin 75 % todennäköisyydellä. Oikea pikatehtävä tekee voitosta lähes varman. Väärä vastaus ei koskaan johda suoraan väsymiseen.
- **Kapselin todennäköisyys** täydellä puhdilla noin 25 % ja tehtäväbonuksella noin 65 %. Puolella puhdilla noin 45 % / 85 %.
- **Alueen läpäisy:** noin 45–60 min (3 asemaa, 8–12 kohtaamista, vartija). Koko World 1 noin 4–5 h ja Kaverikirjan täyttäminen noin 8 h.
- **Tasokäyrä:** A1-vartija ~taso 7, A2 ~10, A3 ~13, A4 ~16, A5 ~20.

---

## 9. Toteutusvaiheet (jokainen deployataan Verceliin)

| Vaihe | Sisältö | Valmis kun |
|---|---|---|
| **B1 Ydin** | `src/core`: rng, sisältöskeemat (zod), tyypit, tilastot, vahinko, nappaus, XP. Vitest pystyyn | Testit vihreinä, ei UI-muutoksia |
| **B2 Data** | species (A1–A2 lajit + aloitukset), moves (~15), items, quiz-generaattorit (laskut, lukumäärä, elinympäristöt) | Validointi menee läpi |
| **B3 Taistelu** | BattleScene + EventPlayer + BattleHud + QuizCard + kapselin heitto | Debug-napista voi käydä täyden kohtaamisen |
| **B4 Overworld** | TileMap-renderöijä, A1-kartta datasta, näkyvät villit botit, kohtaamisen käynnistys, siirtymät | A1:ssä voi kulkea, kohdata, voittaa ja napata |
| **B5 Kehitys** | Tiimi, talli, vaihto, tasot, liikkeiden oppiminen, evoluutio, osat | Botti kasvaa ja evolvoituu |
| **B6 Kylä-integraatio** | Kapselipaja, Kaverikirja, napatut botit kylässä, tallennus v3 + migraatio | Vanha tallennus siirtyy, kylä elää |
| **B7 Alueet A2–A3** | Kartat, lajit, vartijat, esteet + kyvyt, uudet asematyypit | 3 aluetta pelattavissa |
| **B8 Alueet A4–A5 + viimeistely** | Loput, Metsän Ydin, tasapaino, äänet, lapsitestipaketti | World 1 valmis |

B1–B4 muodostavat "pystysuoran siivun". Sen jälkeen kannattaa pitää lapsitesti ennen kuin sisältöä monistetaan.

---

## 10. Riskit

| Riski | Vastatoimi |
|---|---|
| Taistelu tuntuu "väkivallalta" vanhemmista | Sanasto ja tarina (kohta 4.6), vanhempien esittelysivu, ei vahinkonumeroita isolla |
| Pikatehtävät tylsistyttävät | Vain superliikkeissä ja kapseleissa. Tehtävätyyppejä vaihdellaan. Mukautuva vaikeus |
| Liian vaikea 6-vuotiaalle | Ikäprofiili, tyyppivihje-ikoni liikenapissa ("Super!"), väsyminen ilman menetyksiä |
| Liian helppo 9-vuotiaalle | Vartijoiden kuviot, tyyppistrategia, harvinaiset lajit, Kaverikirjan täyttö |
| Pokémon-IP-yhtäläisyys | Omat nimet, tyypit, kapseli = MiniBox-laatikko, ei pallo. Ei kopioida ulkoasua tai ääniä |
| Sisällön määrä kasvaa | Parametriset mallit, generoidut kysymykset, karttadata → sisältö ei vaadi koodia |
| Tallennusten rikkoutuminen | Versioitu skeema, migraatiot, testit |

---

## 11. Mitä nykyisestä säilyy

- **Kylä kokonaan** (v0.4): kamera, syöte, rakennukset, koristelu ja efektit.
- `grid.ts` (A*), `CameraRig`, `EntityShell`, `Effects`, `audio.ts`.
- **Metsän asemat ja tehtäväkomponentit** (A1:n asemat).
- `RobotModel` korvautuu `BotModel`illa. Nykyiset 3 robottia siirretään ensimmäisinä parametrimalleiksi.

---

## 12. Avoimet päätökset (tarvitaan vastaus ennen B2:ta)

1. **Nappi-hiiren tyyppi:** Kide (ehdotus, tasapainoinen kolmio) vai Nappi (neutraali tukirobotti, jolloin aloitukset eivät muodosta kolmiota)?
2. **Pikatehtävä myös tavallisiin liikkeisiin?** Ehdotus: ei. Se on asetus, jonka vanhempi voi kytkeä päälle ("Harjoitustila").
3. **Lempinimet boteille?** Ehdotus: kyllä, valmiista nimilistasta valitsemalla (ei vapaata tekstiä → ei moderointitarvetta).

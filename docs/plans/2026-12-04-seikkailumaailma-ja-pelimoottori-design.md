# BoxPets – seikkailumaailma & pelimoottori (design v2)

**Päiväys:** 2026-12-04
**Tila:** Luonnos hyväksyttäväksi
**Muutos v1 → v2:** Opetus poistettu ensimmäisestä versiosta. Painopiste on hyvässä, pelattavassa pelissä: **kasvata (tamagotchi) + kerää & taistele (Pokémon) + pukeudu & kehitä (kolikoilla)**. Oppimissisältö lisätään myöhemmin omana kerroksenaan (kohta 11), eikä se vaadi moottorin muutoksia.

---

## 0. Tiivistelmä

Pelaaja on **BoxPet-kouluttaja**, joka seikkailee MiniBox-maailmoissa.

- **Kerää:** maailmoissa elää villejä **BoxPetsejä**. Niitä vastaan voi taistella tai yrittää napata ne kapselilla (MiniBox-laatikko).
- **Ottele:** jokaisessa maailmassa on **mestareita**. Voittamalla heidät saa merkkejä, kolikoita ja pääsyn eteenpäin.
- **Kasvata:** BoxPetsejä ruokitaan, leikitetään, pestään ja nukutetaan (tamagotchi). Hyvin hoidettu pet on iloinen, ystävystyy kouluttajan kanssa ja taistelee paremmin.
- **Kehitä ja pukeudu:** kolikoilla ostetaan vaatteita omalle hahmolle ja peteille sekä **uusia iskuja**. Petit kasvavat tasoissa ja evolvoituvat.
- **Koti:** MiniBox-kylä (v0.4) on pelaajan koti. Siellä petit asuvat, ja kylää rakennetaan ja koristellaan kolikoilla.

### Lukitut päätökset

| Asia | Valinta |
|---|---|
| Valuutta | **Yksi: 🪙 kolikot** (taistelut, mestarit, aarteet). Energiakiteet ja napit poistuvat |
| Kohtaamiset | Villit petit **näkyvät kartalla**, ja niitä voi lähestyä tai väistää |
| Taistelu | Vuoropohjainen 1 vs 1. Tiimissä 3 pettiä, vaihto sallittu |
| Taito taistelussa | Superisku latautuu osumista. Nappaaminen on **ajoitusminipeli** (kutistuva rengas) |
| Häviö | Ei menetyksiä. Tiimi väsähtää ja palaa kotiin lepäämään |
| Kasvatus | Tarpeet laskevat **pelatessa** ja hitaasti poissa ollessa, mutta **eivät koskaan alle 25 %**. Pet ei sairastu eikä kuole |
| Oma hahmo | Valitaan valmiista vartaloista, ihonväreistä ja kampauksista. Vaatteet ostetaan kaupasta |
| Opetus | Ei v1:ssä. Koodin tehtäväkomponentit jäävät talteen myöhempää käyttöä varten |

---

## 1. Ydinsilmukat

```
            ┌──────────── KOTI (MiniBox-kylä) ────────────┐
            │ hoida petit · pukeudu · osta · rakenna      │
            └───────▲───────────────────────────┬─────────┘
           kolikot, │ uudet petit               │ portti
           merkit   │                           ▼
            ┌───────┴──── SEIKKAILU (maailma / alue) ─────┐
            │ tutki · aarteet · villit petit · mestarit   │
            │   ├─ taistele  → kolikot + kokemus          │
            │   ├─ nappaa    → uusi pet kokoelmaan        │
            │   └─ mestari   → merkki + iso palkinto      │
            └─────────────────────────────────────────────┘
```

| Silmukka | Kesto | Palkinto |
|---|---|---|
| **Mikro** | 1–3 min: yksi kohtaaminen | Kolikot, kokemus, mahdollinen uusi pet |
| **Keski** | 15–25 min: alue läpi, mestari | Merkki, uusi alue, iso kolikkopotti, uusi pet |
| **Makro** | Päiviä: kokoelma, evoluutiot, kylä, asut | Kaverikirja täyttyy, kylä kasvaa, oma tyyli |
| **Kasvatus** | 1–2 min alussa tai lopussa | Pet iloinen → bonuksia, uusia ilmeitä ja temppuja |

**Mikä tekee siitä koukuttavan (lapsiystävällisesti):**

- Jokainen kohtaaminen on pieni arpajainen: mikä laji on kyseessä, onko se harvinainen, onnistuuko nappaus.
- Evoluutio on näkyvä ja odotettu hetki.
- Vaatteet ja asut tekevät omasta tiimistä "minun näköiseni".
- Mestarit ovat selkeitä tavoitteita, ja jokainen voitto avaa jotain uutta.
- Ei FOMOa, ei ajastimia, ei häviämisen menetyksiä.

---

## 2. Maailmat

**MiniBox-maailmankartta** on saari- tai pöytälevy, jolla eri maailmat ovat "laatikoita". Avataan yksi kerrallaan:

| # | Maailma | Teema | Tyyppipaino | Tila |
|---|---|---|---|---|
| W1 | **Elämän metsä** | Lehtimetsä, järvi, sienilaakso, kukkula | Kaikki, Lehti painottuu | **v1** |
| W2 | Kipinäkaupunki | Neon-pahvikaupunki, tehdas | Kipinä, Nappi | Myöhemmin |
| W3 | Kidevuoret | Lumi, jää, revontulet | Kide | Myöhemmin |
| W4 | Unipilvet | Pilvet, tähdet, uni | Kaikki, legendat | Myöhemmin |

### W1 Elämän metsä – alueet ja mestarit

| Alue | Kuvaus | Villit petit | Mestari | Mestarin tiimi |
|---|---|---|---|---|
| **A1 Pehmeä polku** | Aloitusalue, pahvisilta, kukkaniitty | Sammalsiili, Pahvipupu, Hehkumato, Pörriäinen | **Mestari Sammal** (puutarhuri) | 2 pettiä, taso 5–6 |
| **A2 Kristallijärvi** | Järvi, puro, jääluola | Purosammakko, Kidekala, Kide-karhunpentu, Pahvipupu | **Mestari Aava** (kalastaja) | 2 pettiä, taso 9–10 |
| **A3 Sienilaakso** | Hämärä laakso, hehkusienet | Sumusieni, Lyhtymato, Vieteriorava, Kipinäkärpänen | **Mestari Lyhty** (yövartija) | 3 pettiä, taso 13–14 |
| **A4 Tuulikukkula** | Tuulimyllyt, kalliot, pilvet | Paperilokki, Siemenpallero, Huurrehiiri, Kipinäkärpänen | **Mestari Viiri** (lentäjä) | 3 pettiä, taso 17–18 |
| **A5 Sydänpuu** | Valtava puu, juuriluolat | Harvinaiset muodot kaikista alueista | **Metsän Suurmestari Tammi** | 3 pettiä, taso 21–23 + legenda **Metsän Ydin** avautuu |

**Jokaisessa alueessa on:**

- 24×24 kartta, polut, pusikot (villit petit), vesi ja kalliot
- 3–4 villiä lajia, joista yksi harvinainen (5 %)
- **2 tavallista kouluttajaa** reitin varrella. Lyhyt ottelu, kolikoita. He haastavat, kun kuljet heidän ohitseen, mutta lapsi voi myös kieltäytyä
- **Mestarin areena** (rakennus kartan päässä). Mestari odottaa sisällä
- **3 aarrearkkua** (kolikoita, kapseleita tai harvinainen vaate) ja **yllätyksiä** (kimallukset)
- **1 este**, joka avautuu tietyn tyypin petillä (Kipinä sulattaa jään, Lehti kasvattaa köynnössillan, Kide jäädyttää puron, Nappi korjaa rikkinäisen sillan). Este vie oikotielle tai salaiseen aarteeseen
- **Kauppias-NPC** alueen keskellä: kapseleita, korjaussarjoja ja ruokaa

**Eteneminen:** mestarin voitto antaa **merkin**. Merkki nostaa petien tasokattoa (+4) ja avaa seuraavan alueen. Tämä estää liian vahvan tiimin syntymisen liian aikaisin ilman, että lapsen tarvitsee grindata.

---

## 3. BoxPetsit

### 3.1 Tyypit

```
        🔥 Kipinä
       ▲         ╲
 sammuttaa     kuivattaa
     ╱             ▼
 💧 Kide ◀─juo─ 🍃 Lehti

⚙️ Nappi = neutraali, vahva tuki- ja suojaiskuissa
```

- Tehokas ×1,5 ("Super!"), heikko ×0,67. Ei immuniteetteja.
- Tyyppisymboli ja väri näkyvät aina.

### 3.2 Aloituspetit (valitaan pelin alussa)

| Pet | Tyyppi | Evoluutiot (taso 10 / 22) | Luonne |
|---|---|---|---|
| **Kipinä-kettu** | 🔥 | Liekki-kettu → Aurinko-kettu | Nopea, iskee lujaa |
| **Lehti-pöllö** | 🍃 | Lehvä-pöllö → Metsä-pöllö | Kestävä, parantaa |
| **Nappi-hiiri** | 💧 (vesinapit) | Pisara-hiiri → Revontuli-hiiri | Tasapainoinen, suojaa |

### 3.3 W1-lajit (22 muotoa + mestareiden erikoispetit)

| Laji | Tyyppi | Evoluutio | Harvinaisuus |
|---|---|---|---|
| Sammalsiili → Kuusisiili | 🍃 | 12 | Yleinen |
| Pahvipupu → Laatikkopupu | ⚙️ | 11 | Yleinen |
| Hehkumato → Lyhtymato | 🔥 | 12 | Yleinen |
| Pörriäinen | 🍃 | – | Harvinainen (A1) |
| Purosammakko → Lammikkosammakko | 💧 | 14 | Yleinen |
| Kidekala | 💧 | – | Melko harvinainen |
| Kide-karhunpentu → Kide-karhu | 💧 | 18 | Harvinainen |
| Sumusieni | 🍃 | – | Yleinen |
| Vieteriorava | ⚙️ | – | Yleinen |
| Kipinäkärpänen | 🔥 | – | Melko harvinainen |
| Paperilokki | ⚙️ | – | Yleinen |
| Siemenpallero | 🍃 | – | Yleinen |
| Huurrehiiri | 💧 | – | Melko harvinainen |
| **Metsän Ydin** | kaikki | – | Legendaarinen (loppupeli) |

### 3.4 Tilastot

Neljä arvoa: **Puhti** (HP), **Voima**, **Suoja** ja **Vauhti**.

```
arvo = lajin pohja × (1 + taso × 0,1) × ilobonus + varusteiden bonus
```

`ilobonus` tulee kasvatuksesta (kohta 4): 0,95–1,10. Yksilöarvoja ei ole, joten järjestelmä on läpinäkyvä.

---

## 4. Kasvatus (tamagotchi)

Jokaisella petillä on neljä tarvetta ja ystävyys:

| Tarve | Mikä laskee | Miten täytetään | Animaatio |
|---|---|---|---|
| 🍎 **Nälkä** | Taistelut, aika | Ruoka (kaupasta, kolikoilla, halpa) | Syö, nuolaisee suupieliä |
| 🎈 **Ilo** | Aika, häviöt | Leikki: pallo, kutitus, minipeli | Pomppii, nauraa |
| 🫧 **Puhtaus** | Seikkailu (pusikot, muta) | Pesu: harja, kuplat | Ravistelee, kimaltaa |
| 💤 **Uni** | Taistelut, aika | Nukkumaan kotona (lyhyt animaatio, ei odotusta) | Haukottelee, kuorsaa |
| 💛 **Ystävyys** | Ei laske | Kasvaa hoidosta, taisteluista ja ajasta yhdessä | Uudet temput ja ilmeet |

**Lapsiystävälliset säännöt:**

- Tarpeet laskevat **pelatessa** (taistelu −8 nälkä, −6 uni) ja **poissa ollessa hitaasti**: enintään −30 % vuorokaudessa ja **ei koskaan alle 25 %**. Pet ei sairastu, kuole eikä karkaa.
- Matalat tarpeet näkyvät ilmeinä ja puhekuplina ("Minulla on nälkä!"). Vaikutus taisteluun on pieni: kaikki ≥ 70 % antaa ilobonuksen ×1,10 ja jokin < 40 % antaa ×0,95.
- **Ystävyys** avaa: 
  - tasolla 3 temppu "high five" kotona
  - tasolla 5 joka 10. osuma on "Ystävyysisku" (+20 %)
  - tasolla 8 pet sietää yhden väsähtävän iskun 1 puhdilla (kerran per ottelu)
  - tasolla 10 erikoisasu
- **Hoitonäkymä** on Robottitalli tai Pettikoti: iso pet keskellä, alhaalla tarvepalkit ja työkalut (ruoka, pallo, harja, peitto). Kaikki tehdään raahaamalla tai napauttamalla.
- **Kotona** napatut petit vaeltelevat kylässä. Kun pettiä napauttaa, se reagoi, ja siitä pääsee hoitonäkymään.

---

## 5. Taistelu

### 5.1 Kulku

1. **Alku:** kartalla koskettaminen → välähdys → areena. Pelaajan pet tulee esiin kapselista, villi pet hyppää paikalleen.
2. **Vuoro:** isot napit:
   - **Iskut:** 4 iskua (tyypin väri, symboli, nimi, "Super!"-vihje kun on tyyppietu).
   - **Kapseli:** vain villejä vastaan.
   - **Laukku:** korjaussarja tai välipala.
   - **Vaihda**
   - **Pakene:** aina onnistuu villiä vastaan, ei kouluttajaa vastaan.
3. **Järjestys:** nopeampi toimii ensin. Tapahtumat toistetaan animaatioina ja tekstinä, ja niitä voi nopeuttaa napauttamalla.
4. **Superisku:** latausmittari (0–3) täyttyy, kun osut tai sinuun osutaan. Täysi mittari → superisku hehkuu ja on ×1,8.
5. **Loppu:** voitto, nappaus, pako tai väsähdys.

### 5.2 Iskut

- Jokaisella petillä on 4 paikkaa. Uusia iskuja tulee **tasoista** (lajikohtainen taulukko) ja **kaupasta ostettavista iskukorteista**.
- **Kolme iskuluokkaa:**
  - **Isku:** vahinko.
  - **Tuki:** parantaa, suojaa tai nopeuttaa. 3 käyttöä per ottelu.
  - **Superisku:** lataus 3.
- Iskukortti opettaa iskun kenelle tahansa tyyppiä vastaavalle petille. Kortti on kestokäyttöinen, eli kerran ostettu kortti opettaa kaikille.
- **Noin 32 iskua W1:ssä.** Esimerkkejä:

| Isku | Tyyppi | Luokka | Voima | Saatavuus |
|---|---|---|---|---|
| Kipinäpomppu | 🔥 | Isku | 40 | Kipinä-kettu tasolla 1 |
| Lehtipyörre | 🍃 | Isku | 45 | Taso |
| Kuplasuihku | 💧 | Isku | 40 | Taso |
| Nappinapsu | ⚙️ | Isku | 35 | Kaikilla |
| Lehtisuoja | 🍃 | Tuki | Suoja +1 vaihe | Kauppa 60 🪙 |
| Korjaushali | ⚙️ | Tuki | +30 % puhti | Kauppa 80 🪙 |
| Aurinkosäde | 🔥 | Superisku | 90 | Taso 22 / kauppa 300 🪙 |
| Revontulivyöry | 💧 | Superisku | 90 | Taso 22 |

### 5.3 Vahinko

```
vahinko = ceil( (voima × hyökkääjän Voima / puolustajan Suoja) / 5
                × tyyppikerroin × (superisku ? 1,8 : 1) × ystävyysisku × [0,9–1,1] )
```

Satunnaisuus on siemennettyä (mulberry32), joten taistelun voi toistaa testeissä.

### 5.4 Nappaaminen (taito + tuuri)

- **Kapselin heitto** on ajoitusminipeli: kohteen ympärillä on kutistuva rengas. Kun napauttaa renkaan ollessa pienimmillään, tulee "Täydellinen!".
- **Todennäköisyys:**

```
p = lajin pohja (yleinen 0,55 / melko harv. 0,35 / harv. 0,2 / legenda 0,08)
    × (1,4 − puhti%)
    × ajoitus (Hyvä ×1,0 / Upea ×1,3 / Täydellinen ×1,6)
    × kapseli (Perus ×1 / Kulta ×1,5)
clamp 0,03–0,95
```

- Kapseli heiluu 1–3 kertaa (jännitys) ja joko sulkeutuu (juhla, nimeäminen valmiista listasta) tai pet pomppaa ulos ja ottelu jatkuu.
- Napattu pet menee tiimiin, jos tilaa on, muuten kotiin kylään.

### 5.5 Kouluttajat ja mestarit

- **Kouluttaja:** 1–2 pettiä. Kapseli ei ole käytössä eikä pako onnistu, mutta haasteen voi kieltäytyä ottamasta vastaan ennen ottelua. Voitosta saa 40–80 🪙.
- **Mestari:**
  - 2–3 pettiä ja oma **käsikirjoitettu taktiikka**: suojaa kun puhti on alhainen, vaihtaa tyyppiedun mukaan, varoittaa ennen superiskua ("Sammal kerää voimaa!").
  - **Voitto:** merkki, 300–800 🪙, mestarin vaatesetti kaupasta ostettavaksi ja usein harvinaisen petin muna tai kapseli.
  - **Häviö:** "Hyvä yritys! Tule takaisin kun olet valmis." Mestari antaa vinkin (esim. "Lehti on heikko Kipinää vastaan").
- **Uusintaottelut:** voitettuja mestareita voi haastaa uudelleen pienemmällä palkkiolla. Tästä saa lisää kokemusta ja kolikoita.

### 5.6 Tekoäly

| Vastustaja | Käytös |
|---|---|
| Villi | 70 %: paras iskuvaihtoehto, 30 %: satunnainen. Jos puhtia < 30 %, käyttää tukea, jos sellainen on |
| Kouluttaja | Sama kuin villillä, ja vaihtaa pettiä, jos aktiivisella on selvä tyyppihaitta |
| Mestari | Datassa määritelty prioriteettilista (`if hp<40% → heal`, `if foe weak → super`, …) |

### 5.7 Sävy

Sanasto on "puhti", "väsähti", "rauhoittui" ja "kaveri". Osumat näkyvät tähtinä ja kipinöinä, ja väsähtänyt pet istahtaa maahan pyörryksissä tähtien kanssa. Vahinkoluvut ovat pieniä ja pyöreitä, ja puhtipalkki on pääosassa.

---

## 6. Kehitys

| Järjestelmä | Toiminta |
|---|---|
| **Taso** | 1–30 W1:ssä. `xp(n) = 15 × n^1,6`. Tasokatto = 10 + 4 × merkit |
| **Kokemus** | Kaikki ottelussa mukana olleet 100 %, tiimissä mukana olleet 50 % |
| **Evoluutio** | Tasolla. Iso animaatio, ja lapsi voi valita "Ei vielä" |
| **Iskut** | Tasot ja iskukortit. Kun 4 paikkaa on täynnä, lapsi valitsee unohdettavan iskun (myöhemmin voi vaihtaa kotona vapaasti) |
| **Varusteet** | 1 varustepaikka per pet (esim. Kipinäkaulapanta +10 % tulivahinko). Kaupasta tai aarteista |
| **Ystävyys** | Hoidosta, katso kohta 4 |

---

## 7. Kolikot, kauppa ja asut

### 7.1 Tulot

| Lähde | 🪙 |
|---|---|
| Villi pet voitettu | 8–15 |
| Kouluttaja | 40–80 |
| Mestari (1. kerta / uusinta) | 300–800 / 100–200 |
| Aarrearkku | 30–150 |
| Uusi laji Kaverikirjaan (1. nappaus) | 25 |
| Päivän ensimmäinen hoito | 20 (lempeä paluukannustin, ei putkea eikä menetystä) |

### 7.2 Kauppa (Kauppakoju kylässä + alueiden kauppias)

| Hyllö | Esimerkkejä | Hinta |
|---|---|---|
| **Ruoka** | Omena, keksi, lempiruoka (lajikohtainen +ilo) | 5–20 |
| **Tarvikkeet** | Kapseli, Kultakapseli, Korjaussarja | 15 / 60 / 25 |
| **Iskukortit** | 3–5 korttia kerrallaan, valikoima vaihtuu merkkien mukaan | 60–300 |
| **Kouluttajan vaatteet** | Hatut, paidat, housut/hameet, kengät, reput, mestarisetit | 40–400 |
| **Petin asusteet** | Huivit, hatut, viitat, siivet, lasit, kruunut | 30–300 |
| **Kylä** | Koristeet ja rakennuspäivitykset | Nykyiset hinnat muunnettuna kolikoiksi |

### 7.3 Pukeutuminen

- **Kouluttaja:** paikat Pää, Vartalo, Jalat, Kengät ja Asuste. Hahmo näkyy kartalla ja taistelun alussa.
- **Pet:** paikat Pää, Kaula ja Selkä. Asut sopivat kaikille lajeille, koska parametrinen malli antaa kiinnityspisteet.
- **Pukuhuone:** kokeile ennen ostoa ("Sovita"), tallenna 3 lempiasua.
- Asut ovat **puhtaasti kosmeettisia**. Varusteet (kohta 6) ovat erikseen, joten tyyli ei koskaan ole voiman kustannuksella.

---

## 8. Koti (MiniBox-kylä)

Kylä (v0.4) säilyy ja saa uudet roolit:

| Rakennus | Uusi rooli |
|---|---|
| MiniBox-talo | Pelaajan koti, pukuhuone (kouluttajan asut). Taso avaa kauppavalikoimaa ja kylän tilaa |
| Robottitalli → **Pettikoti** | Hoitonäkymä, tiimin kokoonpano, tiimikoko 3 → 4 → 6 päivityksillä |
| Pukimo → **Kauppakoju** | Koko kauppa |
| Kokoelmamuseo → **Kaverikirja** | Nähdyt ja napatut lajit, mestarimerkit |
| Seikkailuportti | Maailmankartta → maailma → alue |
| Energiakaivo → **Kolikkosuihkulähde** | Kerää "taskurahat": pieni määrä kolikoita jokaisesta voitetusta ottelusta kertyy tänne (Clash-tyylinen keräystyydytys säilyy) |

Napatut petit vaeltelevat kylässä, ja kylän koristelu maksetaan kolikoilla.

---

## 9. Pelimoottori

### 9.1 Kerrokset

```
┌──────────────────────────────────────────────────────────────┐
│ Esitys (React + R3F)                                         │
│  VillageScene · OverworldScene · BattleScene · CareScene     │
│  HUD · Kauppa · Pukuhuone · Kaverikirja · Modaalit           │
├──────────────────────────────────────────────────────────────┤
│ Tila (zustand-slicet, persist v3 + migraatiot)               │
│  trainer · pets · party · inventory · world · village · meta │
├──────────────────────────────────────────────────────────────┤
│ Ydin-simulaatio (puhdas TypeScript, ei Reactia, testattava)  │
│  battle · capture · ai · progression · needs · economy · rng │
├──────────────────────────────────────────────────────────────┤
│ Sisältö (JSON + zod-validointi buildissa)                    │
│  species · moves · types · items · cosmetics · trainers ·    │
│  worlds/w1/areas/* · shop · village                          │
└──────────────────────────────────────────────────────────────┘
```

**Sääntö:** ydin ei tunne Reactia eikä Three.js:ää. Esitys ei laske pelilogiikkaa, vaan se toistaa ytimen tuottamia tapahtumia.

### 9.2 Scene-manageri

```ts
type Scene =
  | { kind: "village" }
  | { kind: "care"; petUid: string }
  | { kind: "worldMap" }
  | { kind: "overworld"; areaId: string }
  | { kind: "battle"; battleId: string; returnTo: Scene };
```

- Siirtymät: iris-pyyhkäisy (400 ms) ja ääni. Ennen kohtaamista välähdys ja "!"-kupla villin petin yllä.
- Overworldin tila säilyy taistelun ajan, ja paluu jatkuu samasta kohdasta.

### 9.3 Overworld (yleistää nykyisen ForestScenen)

**Pelaaja liikkuu omalla kouluttajahahmollaan**, ja tiimin ensimmäinen pet seuraa perässä (Pokémon-seuraaja).

**Karttadata** (`content/worlds/w1/areas/a1.json`):

```jsonc
{
  "areaId": "a1", "name": "Pehmeä polku", "size": [24, 24], "theme": "leaf_forest",
  "tiles": ["gggggppppttttt…"],          // g nurmi, p polku, t pusikko, w vesi, r kallio
  "spawn": [4, 20],
  "warps": [{ "at": [2, 20], "to": "village" }, { "at": [23, 5], "to": "a2", "requires": "badge_a1" }],
  "wild": { "maxOnMap": 4, "respawnSec": [30, 60],
            "table": [{ "species": "sammalsiili", "levels": [2, 4], "weight": 40 }, …] },
  "trainers": [{ "id": "a1_retkeilija_ilona", "at": [10, 12], "facing": "down", "sight": 3 }],
  "master": { "id": "mestari_sammal", "arena": { "at": [18, 2], "model": "arena_leaf" } },
  "chests": [{ "id": "a1_c1", "at": [3, 4], "loot": { "coins": 50 } }],
  "obstacles": [{ "id": "a1_ice", "kind": "ice_block", "at": [12, 8], "clearedBy": "kipina" }],
  "npcs": [{ "id": "kauppias_kaisa", "at": [12, 16], "shop": "a1_shop" }],
  "decor": [], "surprises": []
}
```

**Järjestelmät:**

- **Liike:** ruutuliike ja A* (`grid.ts`). Maastotyyppi määrää kuljettavuuden.
- **Villit petit:**
  - Spawner pitää `maxOnMap` pettiä pusikoissa, ja ne vaeltelevat hitaasti.
  - Petin yllä näkyy tyyppisymboli ja taso, ja harvinaisen ympärillä on kimallus.
  - Kohtaaminen alkaa, kun pettiä napauttaa (pelaaja kävelee viereen) tai kun pelaaja kävelee sen viereen.
- **Kouluttajat:** näkökenttä (`sight`). Kun pelaaja astuu siihen, tulee "!", kouluttaja kävelee viereen ja kysyy: "Otellaanko?" (Kyllä / Ei nyt).
- **Esteet:** napauta estettä → oikean tyyppinen pet tiimistä tekee animaation → este pysyy poistettuna.
- **Aarteet, yllätykset ja kauppias** toimivat kuten kylän entiteetit.
- **Kartan renderöinti:** jokaiselle maastotyypille on instanced-mesh. Vesi animoituu ja pusikko heiluu.

### 9.4 Taistelumoottori

```ts
type BattleState = {
  seed: number; turn: number;
  kind: "wild" | "trainer" | "master";
  player: { activeIdx: number; team: BattlePet[]; charge: number };
  foe:    { activeIdx: number; team: BattlePet[]; charge: number; aiId: string };
  phase: "choose" | "resolving" | "capture" | "ended";
  outcome?: "won" | "caught" | "fled" | "tired";
};

type BattleAction =
  | { kind: "move"; slot: 0 | 1 | 2 | 3 }
  | { kind: "super" }
  | { kind: "capsule"; item: ItemId; timing: "good" | "great" | "perfect" }
  | { kind: "item"; item: ItemId; targetIdx: number }
  | { kind: "switch"; teamIdx: number }
  | { kind: "flee" };

type BattleEvent =
  | { t: "enter"; side: Side; idx: number }
  | { t: "move"; side: Side; move: MoveId }
  | { t: "hit"; side: Side; amount: number; eff: "super" | "normal" | "weak"; friendship?: boolean }
  | { t: "stat"; side: Side; stat: Stat; delta: number }
  | { t: "heal"; side: Side; amount: number }
  | { t: "charge"; side: Side; value: number }
  | { t: "capsule"; shakes: 0 | 1 | 2 | 3; caught: boolean }
  | { t: "tired"; side: Side; idx: number }
  | { t: "say"; who: string; text: string }
  | { t: "rewards"; coins: number; xp: { uid: string; amount: number; levelUp?: number; learned?: MoveId[]; evolves?: SpeciesId }[] }
  | { t: "end"; outcome: Outcome };

function step(state: BattleState, action: BattleAction, content: Content):
  { state: BattleState; events: BattleEvent[] };
```

**BattleScene (3D):**

- Pyöreä areena alueen teemalla, kiinteä kamera: oma pet edessä vasemmalla ja vastustaja takana oikealla.
- Kouluttajahahmo näkyy ottelun alussa ja lopussa.
- `EventPlayer` toistaa tapahtumajonon: animaatio, efektipartikkelit, ääni, puhtipalkin liukuma ja tekstirivi.
- DOM-HUD: isot puhtipalkit, latausmittari, 4 iskunappia ja toimintonapit.

### 9.5 Kasvatusjärjestelmä (ydin)

```ts
type Needs = { hunger: number; joy: number; clean: number; sleep: number }; // 0–100
function decayOffline(needs: Needs, msAway: number): Needs;   // max −30 %/vrk, lattia 25
function applyBattle(needs: Needs, result: Outcome): Needs;
function moodMultiplier(needs: Needs): number;               // 0,95–1,10
function addFriendship(pet: Pet, source: "care" | "battle" | "time"): Pet;
```

Hoitonäkymä (`CareScene`) on oma pieni 3D-näkymä: huone, iso pet ja raahattavat työkalut.

### 9.6 Parametriset mallit

- **`PetModel`:** yksi generaattori kaikille lajeille. Data määrää vartalon, pään, korvat, hännän, selkäosan, silmät, paletin ja koon. Kiinnityspisteet (pää, kaula, selkä) ovat asusteille.
- **`TrainerModel`:** vartalo, iho, kampaus ja 5 vaatepaikkaa. Sama toy-tyyli kuin peteillä.
- Kasvot ja ilmeet ovat tekstuuria tai osia (iloinen, väsynyt, nälkäinen, nukkuva, yllättynyt). Ilmeet ovat tamagotchi-tunteen tärkein yksittäinen tekijä.
- glTF-taide voi myöhemmin korvata osia lajikohtaisesti ilman ytimen muutoksia.

### 9.7 Tallennus v3

```ts
type SaveV3 = {
  version: 3;
  trainer: { name: string; look: TrainerLook; outfit: TrainerOutfit; savedOutfits: TrainerOutfit[] };
  pets: Record<PetUid, {
    speciesId; nickname; level; xp; moves: MoveId[]; gear?: ItemId;
    cosmetics: PetCosmetics; needs: Needs; friendship: number; caughtAt: number;
  }>;
  party: PetUid[];
  inventory: Record<ItemId, number>;
  owned: { moveCards: MoveId[]; trainerClothes: CosmeticId[]; petCosmetics: CosmeticId[] };
  coins: number;
  world: { unlockedAreas; badges; defeatedTrainers; chests; clearedObstacles; collected;
           dex: { seen: SpeciesId[]; caught: SpeciesId[] } };
  village: { entities; fountainCoins };
  meta: { lastSeenAt: number; lastDailyCareAt: number; settings: { muted; reducedMotion } };
};
```

- **Migraatio v2 → v3:**
  - Aloitusrobotista tulee ensimmäinen pet (taso 3).
  - Kylä säilyy.
  - Energia ja napit muunnetaan kolikoiksi (1 💎 = 3 🪙, 1 🔘 = 2 🪙).
  - Asu säilyy, jos se on olemassa.
- **Tallennuskohteet:**
  - Jokaisen ottelun jälkeen, ostoksen jälkeen, hoitotoiminnon jälkeen ja kun scene vaihtuu.
  - Kesken lopetettu ottelu päättyy pakona.

### 9.8 Hakemistorakenne

```
content/
  types.json  species.json  moves.json  items.json  cosmetics.json  shop.json  trainers.json
  worlds/w1/world.json  worlds/w1/areas/a1.json … a5.json
  village/*.json                       (nykyinen)
src/core/                              ← puhdas TS
  rng.ts  schema.ts (zod)  content.ts  stats.ts  needs.ts  economy.ts  progression.ts
  battle/{step.ts, damage.ts, capture.ts, ai.ts}
  save/{schema.ts, migrate.ts}
src/game/
  scenes/{VillageScene, OverworldScene, BattleScene, CareScene, WorldMapScene}.tsx
  overworld/{TileMap, WildPets, Trainers, Chests, Obstacles, Follower}.tsx
  battle/{Arena, EventPlayer, MoveFx, CapsuleThrow}.tsx
  models/{PetModel, TrainerModel, parts/*, buildings, decor}.tsx
src/hud/
  battle/*  shop/*  wardrobe/*  dex/*  party/*  care/*
tests/core/*.test.ts                   ← vitest
```

### 9.9 Laatu

- **Vitest ytimelle:** vahinko ja tyyppitaulukko, nappaus, tekoäly, XP ja tasot, evoluutio, tarpeiden lasku (lattia 25), talous, migraatio sekä siemennetty kokonaisottelu (snapshot).
- **zod** validoi kaiken sisällön buildissa.
- **Suorituskyky:** overworld alle 120 draw callia, taistelu alle 60, 60 fps iPadilla.
- **Saavutettavuus:** napit vähintään 64 px, tyyppi = väri + symboli, `reducedMotion`.

---

## 10. Tasapaino (lähtöarvot, viritetään testeissä)

| Mittari | Tavoite |
|---|---|
| Villi kohtaaminen | 3–5 vuoroa, noin 1 min |
| Mestariottelu | 8–14 vuoroa, noin 4 min |
| Nappaus, täysi puhti + Hyvä | noin 30 % |
| Nappaus, puolikas + Täydellinen | noin 80 % |
| Kolikot per alue | noin 600–900 (riittää 2–3 asuun tai 1 iskukorttiin + tarvikkeisiin) |
| Alueen läpäisy | 20–30 min |
| W1 tarina läpi | 3–4 h, Kaverikirja täyteen noin 6–8 h |
| Tasot mestareilla | A1 6 · A2 10 · A3 14 · A4 18 · A5 23 |

---

## 11. Opetus myöhemmin (valmiina laajennuksena)

Moottori jättää opetukselle kolme liitoskohtaa ilman uudelleenkirjoitusta:

1. **Taistelun `super`-toiminto** voi vaatia pikatehtävän (asetus, oletuksena pois).
2. **Alueiden asemat:** nykyiset tehtäväkomponentit voi palauttaa karttaobjekteiksi (`stations`).
3. **Kaverikirjan faktat** ja vanhempien näkymä.

---

## 12. Toteutusvaiheet (jokainen deployataan Verceliin)

| Vaihe | Sisältö | Valmis kun |
|---|---|---|
| **C1 Ydin** | `src/core`: rng, zod-skeemat, tyypit, tilastot, vahinko, nappaus, tekoäly, XP, tarpeet, talous. Vitest | Testit vihreinä |
| **C2 Data** | 3 aloituspettiä + A1–A2 lajit, noin 16 iskua, esineet, 2 kouluttajaa, Mestari Sammal | Validointi menee läpi |
| **C3 Taistelu** | BattleScene, EventPlayer, HUD, superisku, kapselin ajoitusminipeli, palkinnot | Täysi ottelu villiä ja mestaria vastaan |
| **C4 Overworld** | TileMap, kouluttajahahmo + seuraaja-pet, villit petit, kouluttajat, arkut, A1-kartta | A1 pelattavissa alusta mestariin |
| **C5 Kasvatus** | CareScene, tarpeet, ystävyys, ilmeet, petit kylässä | Hoito vaikuttaa ja näkyy |
| **C6 Kauppa & asut** | Kauppakoju, iskukortit, TrainerModel + vaatteet, petin asusteet, pukuhuone | Voitoilla ostetaan ja puetaan |
| **C7 Koti-integraatio** | Pettikoti/tiimi, Kaverikirja, suihkulähde, tallennus v3 + migraatio | Vanhat tallennukset siirtyvät |
| **C8 A2–A5** | Loput kartat, lajit, mestarit, esteet, Metsän Ydin, tasapainotus | W1 valmis |

C1–C4 on **pystysuora siivu**: valitse pet → seikkaile A1:ssä → taistele ja nappaa → voita Mestari Sammal. Sen jälkeen kannattaa pitää lapsitesti ennen sisällön monistamista.

---

## 13. Avoimet kysymykset

1. **Kouluttajahahmon luonti pelin alussa** (vartalo, ihonväri, kampaus, nimi valmiista listasta tai vapaasti?) – ehdotus: valmiit vaihtoehdot ja nimi valmiista listasta tai lyhyt vapaa nimi vain paikallisesti.
2. **Monta pettiä kylässä:** kaikki napatut näkyviin vai enintään 8 kerrallaan? Ehdotus: enintään 8 (suorituskyky), muut "nukkuvat Pettikodissa".
3. **Energiakaivo → kolikkosuihkulähde:** pidetäänkö Clash-tyylinen keräys? Ehdotus: kyllä, se on hauska pieni rituaali kotiin palatessa.

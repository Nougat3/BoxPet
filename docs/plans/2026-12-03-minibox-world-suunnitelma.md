# MiniBox World – Tuoterunko & suunnitelma v0.3

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement Phase 0 task-by-task when execution starts.
>
> Tämä dokumentti on tuotteen **selkäranka**: visio → erottuminen → ensimmäinen maailma → laajennus → kaupallinen malli. Kaikki myöhempi työ nojaa tähän.

**Goal:** Rakentaa lapsille (6–9v) suunniteltu, vähän kilpailua sisältävä seikkailu, jossa hauskuus on ensisijainen ja oppiminen on pelimekaniikkaa — aloittaen yhdellä maailmalla ja vahvoilla hahmoilla, laajentaen sisältönä ja työkaluina.

**Architecture:** MiniBox-koti (hub) + yksi laajennettava maailma kerrallaan + robottieläin-companionit. Sisältö aina datana (JSON). Oppiminen = energian/reseptin rakentaminen, ei quiz-popup. Ei pelaaja-vs-pelaaja-kilpailua.

**Tech Stack:** Vaihe 0–1 Godot 4 (2D, kosketus, offline-first) + JSON-sisältö → Vaihe 2+ web-Maailmanrakentaja + backend.

---

## 1. Visio (lukittu, yksi lause)

**Lapsi kasvattaa oman robottieläimensä voimakkaaksi tutkimalla pehmeää askartelumaailmaa ja ratkaisemalla hauskoja haasteita — ja oppiminen on se, millä haasteet avataan.**

### Mitä tämä tarkoittaa käytännössä

| Lupaus | Kenelle | Mitä se EI ole |
|--------|---------|----------------|
| **Oma kaveri + maailma tutkittavaksi** | Lapsi | Kilpailu, ranking, “hävisit”, dark patterns |
| **Ruutuaika, josta jää taitoa + näkyvä edistyminen** | Vanhempi | Mainokset, pakko-ostokset, epämääräinen “edtech” |
| **Myöhemmin: oma oppitunti peliksi ilman koodia** | Opettaja | Lapset luomassa julkista sisältöä |

### Kolme pilaria (jos joku niistä pettää, tuote ei toimi)

1. **Hauska** — lapsi haluaa avata pelin uudestaan (hahmo, maailma, yllätykset, räätälöinti)
2. **Hyödyllinen** — jokainen sessio harjoittaa jotain oikeaa (matikka / luonto / lukeminen)
3. **Turvallinen & lempeä** — ei kilpailupainetta, ei häpeää väärästä vastauksesta, ei chattia

> **Tuotesääntö:** Jos jokin ominaisuus lisää stressiä tai “koulumaista” keskeytystä enemmän kuin iloa, se ei kuulu MiniBoxiin.

---

## 2. Miksi tästä voi tulla kaupallinen menestys

### Markkinarako (selkeä positio)

Useimmat lasten pelit tippuvat kahteen kuoppaan:

- **Vain viihde** (Gabby, Toca) → vanhempi epäröi ostaa / antaa aikaa
- **Vain oppiminen** (kuorrutettu parsakaali) → lapsi ei palaa

**MiniBox istuu väliin:** Gabby-tunne + DragonBox-tyylinen oppiminen mekaniikkana + companion, jota haluaa kasvattaa.

```
                    Vain hauska          MiniBox-tavoite         Vain opetus
Lapsi rakastaa      Gabby / Toca    →    ★ tähän              ←  worksheet-appit
Vanhempi maksaa     heikosti        →    ★ tähän              ←  vahvemmin, jos toimii
Laajennettavuus     sisältöpackit   →    maailmat + luojat    ←  kurssi-/lisenssi
```

### Ostajan tarina (koti ensin)

1. Lapsi näkee/kokeilee → “haluan oman robotin”
2. Vanhempi näkee → ei mainoksia, oikeaa harjoittelua, selkeä näkymä
3. Perhe jatkaa → uudet maailmat / hahmot (sisältölaajennus)
4. Koulu myöhemmin → sama formaatti, opettajan työkalu, lisenssi

### Moat (mikä vaikeuttaa kopiointia myöhemmin)

1. **Hahmo-IP & tunne** — MiniBox + robottieläimet, jotka lapset tunnistavat
2. **Sisältöformaatti** — maailmat datana → nopea laajennus + luojatyökalu
3. **Luottamus** — turvallisuus, ei kilpailua, vanhemman kontrolli (brändi)
4. **Jakelu opettajille** (vaihe 2+) — yhteisömaailmat, joita kilpailija ei saa helposti

### Rahastus (yksinkertainen, ei riko lupauksia)

| Kanava | Malli | Milloin |
|--------|-------|---------|
| Koti | Tilaus **tai** kertaosto + maailmalaajennukset | MVP:n jälkeen |
| Kosmetiikka | Ansaitaan pelaamalla (ei painostavia IAP-kauppoja) | Alusta |
| Koulu | Luokka-/koululisenssi + raportointi | Vaihe 2+ |
| Luojat | Perus ilmainen; AI / isot maailmat / kauppapaikka | Vaihe 3 |

**Kielletty:** lapset kohteena olevat microtransaction-kierrokset, lootboxit, “maksa ohittaaksesi turhautumisen”.

---

## 3. Laajennettavuuden runko (rakenna kerran, laajenna monta kertaa)

Kaikki kasvu tapahtuu **samoilla palikoilla**. Ensimmäinen maailma ei ole kertakäyttöinen demo — se on templaatti.

```
┌─────────────────────────────────────────────────────────┐
│  IKUISET JÄRJESTELMÄT (rakennetaan alussa oikein)       │
│  • MiniBox-koti (hub)                                   │
│  • Companion-järjestelmä (kasvu, osat, tunteet)         │
│  • Haaste→tehtävä→superapu→palkinto -silmukka           │
│  • Tehtävätyypit T01…Tn (JSON)                          │
│  • Edistyminen + vanhemman näkymä                       │
│  • Vaikeuden säätö (teemat, ei arvosanoja)              │
└─────────────────────────────────────────────────────────┘
              │
              ▼  jokainen uusi sisältö = data
┌─────────────────────────────────────────────────────────┐
│  LAAJENNUKSET (eivät vaadi pelin uudelleenkirjoitusta)  │
│  • Uusi maailma / alue                                  │
│  • Uusi robottieläin                                    │
│  • Uudet tehtävät samaan tyyppiin                       │
│  • Uusi kieli (locale-tiedostot)                        │
│  • Myöhemmin: opettajan maailma samalla formaatilla     │
└─────────────────────────────────────────────────────────┘
```

**Suunnittelulaki:** Jos uuden maailman tekeminen vaatii koodimuutoksen ytimeen, formaatti on väärä.

---

## 4. Ensimmäinen julkaisu = 1 maailma + hahmot (ei enempää)

Scope pidetään tietoisesti pienenä, jotta visio näkyy kirkkaana ja laatu riittää kaupalliseen testiin.

### Mitä kuuluu “World 1” -julkaisuun

| Elementti | Määrä | Huomio |
|-----------|-------|--------|
| Pelaajahahmo | **1** + dress-up | Sukupuoleton, tunnistettava siluetti, kantaa MiniBoxia |
| Robottieläimet | **3** (ei 6 vielä) | Tarpeeksi valinnan varaa, ei hajota tuotantoa |
| Maailma | **1: Elämän metsä** | Tutkimus + luonto + kevyt matikka energiana |
| Hub-huoneet | Koti: hoito, puku, kokoelma, ovi metsään | Gabby-nukketalo-tunne |
| Tehtävätyypit | **4** ydintyyppiä | Kattaa hauskuuden + hyödyn |
| Sessiopituus | 8–15 min luonteva silmukka | Vanhemman arki |

### Mitä EI kuulu ensimmäiseen julkaisuun

- Useita virallisia maailmoja
- Luojatyökalu / julkinen kirjasto
- PvP, rankingit, time-attack-kilpailu toisia lapsia vastaan
- Taistelusysteemi HP-baareilla
- Kouluhallinta (tulee samaan formaattiin myöhemmin)

### World 1 – Elämän metsä (pilottimaailma)

**Tunnelma:** pehmeä askartelumetsä (kangaspuut, pahvipolut, napit marjoina). Gabby-lämpö, ei synkkää fantasiaa.

**Tarina yhdessä virkkeessä:** MiniBox aukeaa metsässä; robottieläin tarvitsee energiaa auttaakseen ystäviä — siltoja, vuodenaikoja, eksyneitä olentoja.

**Silmukka metsässä:**
1. Tutki (napauta, löydä, ihmettele)
2. Törmää esteeseen / ystävään joka tarvitsee apua
3. Rakenna energia / ratkaisu oppimistehtävällä
4. Käytä superapua (sulata, nosta, korjaa) — **ei lyömistä**
5. Saa osa / sticker / uusi polku
6. Palaa kotiin näyttämään robotin uutta lookia

### Kolme ensimmäistä robottieläintä

| Hahmo | Materiaali | Tunne | Superapu | Mitä lapsi harjoittelee sen kanssa |
|-------|------------|-------|----------|-------------------------------------|
| **Kipinä-kettu** | Metalli + LED | Utelias, nopea | Valo / jäänsulatus | Määrät & yhteenlasku (energia) |
| **Lehti-pöllö** | Kangas + lehdet | Rauhallinen, viisas | Tuuli / kevyt nosto | Luonto, elinympäristöt, vuodenajat |
| **Nappi-hiiri** | Napit + lanka | Rohkea, pieni sankari | Korjaa / yhdistä | Järjestys, mittaaminen, “mikä sopii” |

Pelaaja valitsee **yhden aloituskaverin**; muut avautuvat metsän edetessä (keräilyn ilo ilman FOMO-kauppaa).

### Neljä tehtävätyyppiä World 1:ssä

| ID | Tyyppi | Lapsen kokemus | Hyöty |
|----|--------|----------------|-------|
| T01 | `build_recipe` | “Kerää 12 energiaa palikoista” | Yhteenlasku / hajotelma |
| T02 | `habitat_sort` | “Missä tämä olento voi asua?” | Luonnontiede |
| T03 | `order_sequence` | “Laita oikeaan järjestykseen” | Järjestys / vuodenajat / lukujono |
| T04 | `match_pairs` | “Yhdistä jotka kuuluvat yhteen” | Käsitteet / sanasto (+ äänituki) |

Ääniohjeet aina; lukeminen ei ole pakollista 6-vuotiaalle.

---

## 5. Hauskuus vs. hyöty (tasapainon säännöt)

### Hauskuuden lähteet (pakollisia)

- Hahmon ja robotin **räätälöinti**
- Maailman **tactiili yllätykset** (napauta kiveä → jotain söpöä)
- Robotin **näkyvä kasvu** (uudet osat, silmät, hehku)
- Lyhyet “wow”-hetket superavun jälkeen
- Koti turvallisena leikkipaikkana ilman tehtäväpainetta

### Hyödyn lähteet (pakollisia)

- Jokainen edistysaskel maailmassa vaatii **oikean taidon käytön**
- Vanhempi näkee: “harjoitteli yhteenlaskua / elinympäristöjä”
- Vaikeus mukautuu → flow, ei turhautumista eikä tylsyyttä

### Kilpailu (tietoinen rajaus)

| Sallittu | Kielletty |
|----------|-----------|
| Oma ennätys / “löysin kaiken” -kokoelma | Leaderboard toisia lapsia vastaan |
| Yhteistyö (myöhemmin vanhempi + lapsi) | PvP, versus-minipelit |
| “Auta ystävää” -haasteet | Häviötilat, elämät loppu, game over |

---

## 6. Visuaalinen & äänellinen identiteetti

**North star:** Gabbyn nukketalo — pehmeä, askarteleva, kutsuva.

- Lelumaiset pinnat (vinyyli, kangas, pahvi, napit)
- Kirkas pastelli + kylläiset aksentit, korkea kontrasti
- Suuret kosketuskohteet, vähän tekstiä
- Merkitys ei nojaa vain väriin
- Ääni: lämmin kertoja / TTS + robotin piippaukset; ei pelottavia stingereitä

**Erottuminen Pokémonista:** ei “ota kiinni ja taistele”, vaan “kasvata ja auta”; ei keräilykorttitaistelua.

---

## 7. Vaikeus ilman arvosanoja

1. Vanhempi valitsee alussa teeman: **Metsä / Vuoret / Avaruus** (= ikäkaista 6–7 / 7–8 / 8–9)
2. Lyhyt tutustumispolku kalibroi huomaamatta
3. Onnistumiset nostavat, jumittaminen lisää vihjeitä (ei rangausta)
4. Aihekohtaiset tasot (matikka ≠ luonto)
5. Vanhempi voi lukita tason käsin

---

## 8. Laajennuskartta (visio säilyy, sisältö kasvaa)

| Vaihe | Mitä julkaistaan | Miksi juuri tämä |
|-------|------------------|------------------|
| **0** Proto | Hub + 1 polku metsässä + 1–2 robottia + 2 tehtävätyyppiä | Todista hauskuus + oppiminen yhdessä |
| **1** World 1 | Täysi Elämän metsä, 3 robottia, 4 tehtävätyyppiä, vanhemman näkymä | Kaupallinen kelpo MVP |
| **1.5** | 1–2 uutta robottia tai metsä-DLC-polku | Testaa sisältölaajennus ilman uutta systeemiä |
| **2** World 2 | **Lukujen laakso** (matikka-painotteinen) samalla moottorilla | Todista “uusi maailma = data” |
| **2b** World 3 | **Sanojen saari** | Lukeminen + ääni |
| **3** | Maailmanrakentaja opettajille | Moat + B2B |
| **4** | Julkinen kirjasto, kielet, AI-apu luojille | Skaala |

Jokainen uusi maailma käyttää **samaa hubia, samaa companion-systeemiä, samoja tehtäväpalikoita**.

---

## 9. Tekninen runko (laajennusta varten)

- **Peli:** Godot 4, 2D, tabletti ensin (iPad), offline-first
- **Sisältö:** `content/worlds/*.json` + locale-äänet/tekstit
- **Edistyminen:** paikallinen save → myöhemmin cloud (perhetili)
- **Luojatyökalu (myöhemmin):** web → tuottaa samaa JSON:ia
- **Äänet:** FI ensin, EN locale-valmiina

Skeeman ydin (maailma ei ole koodia):

```json
{
  "worldId": "elaman-metsa",
  "robots": ["kipina-kettu", "lehti-pollo", "nappi-hiiri"],
  "areas": [{ "nodes": [{ "challenge": { "task": { "type": "build_recipe" } } }] }]
}
```

---

## 10. Onnistumisen mittarit

### Vaihe 0 (proto, 5–10 lasta)
- Haluaako jatkaa 10+ min?
- Kuvataanko tehtävää “kouluksi” vai “pelin osaksi”?
- Muistetaanko robottikaveri seuraavana päivänä?

### Vaihe 1 (soft launch)
- D1 / D7 paluu (lapsi avaa uudestaan)
- Vanhemman NPS / “maksaisin tästä”
- Keskimääräinen oppimistehtävien määrä / sessio ilman turhautumispoistumaa

### Kaupallinen kynnys
- Vanhempi ymmärtää hyödyn **alle 30 sekunnissa**
- Lapsi kiinnittyy hahmoon **ennen** kuin “opetus” mainitaan

---

## 11. Riskit → vastatoimet

| Riski | Vastatoimi |
|-------|------------|
| Liian opetusmainen | Superapu + hahmot edellä; tehtävä on mekaniikka |
| Liian tyhjä sandbox | Jokainen polku päättyy haasteeseen + palkintoon |
| Scope paisuu | Vain 1 maailma + 3 robottia kunnes mittarit vihreitä |
| Gabby-klooni / IP | Oma MiniBox-brändi, robotit, ei kissoja/nukketalo-kopiota |
| Kilpailu hiipii sisään “engagementina” | Tuotesääntö §1: stressiominaisuudet kielletty |
| Ei laajene | JSON-formaatti + World 2 vasta kun World 1 toimii |

---

## 12. Vaihe 0 – toteutus (bite-size)

Tavoite: **yksi metsäpolku**, yksi hub, kaksi robottia, kaksi tehtävätyyppiä. Visio tuntuu jo.

### Task 1: Repo & Godot
- Create: `README.md`, `game/project.godot`, `content/schema/task.schema.json`
- Commit: `chore: bootstrap Godot + content schema`

### Task 2: World 1 -sisältöproto
- Create: `content/worlds/elaman_metsa_proto.json`, `content/locales/fi/strings.json`
- Yksi alue, kaksi nodea (`build_recipe`, `habitat_sort`)
- Commit: `content: proto Elämän metsä`

### Task 3: MiniBox-hub
- Create: `game/scenes/hub/Hub.tscn`, `HubController.gd`
- Hotspotit: hoito, puku, kokoelma (placeholder), metsä
- Commit: `feat: MiniBox hub`

### Task 4: Companion-valinta & kasvu-stub
- Create: `game/scripts/companion/Companion.gd`, valinta Kipinä-kettu / Lehti-pöllö
- Palkinto vaihtaa “osa unlocked” -lippua
- Commit: `feat: starter companions`

### Task 5: Tehtävät T01 + T02
- Create: `BuildRecipeTask`, `HabitatSortTask`
- Pehmeä fail + vihje, ei game over
- Commit: `feat: recipe + habitat tasks`

### Task 6: Haastesilmukka
- Create: `AreaScene`, `ChallengeController`, `PlayerProgress`
- Tehtävä → superapu-animaatio → kotiin
- Commit: `feat: help-not-fight challenge loop`

### Task 7: Style bible + placeholder-taide
- Create: `docs/art/style-bible-v0.md` + asset-placeholderit
- Commit: `docs: Gabby-inspired style bible`

### Task 8: Lastentestauspaketti
- Create: `docs/testing/phase0-checklist.md`, `session-script.md`
- Commit: `docs: playtest script`

---

## 13. Seuraava päätös (hyväksyntä)

Kun tämä runko hyväksytään:

1. Toteutetaan Task 1–6 → pelattava proto  
2. Tehdään hahmo- ja metsäkonseptit style biblen mukaan  
3. Testataan lapsilla → vasta sitten World 1 “valmiiksi”

**Älä laajenna toiseen maailmaan ennen kuin World 1:n kolme pilaria (hauska / hyödyllinen / lempeä) on todistettu.**

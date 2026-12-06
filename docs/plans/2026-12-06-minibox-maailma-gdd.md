# MiniBox Maailma – pelisuunnitteludokumentti (GDD)

> **HUOM 6.12.2026:** Pääsuunnitelma on nyt `2026-12-06-boxpet-pelisuunnitelma-luonnos-2.md`. Tämä dokumentti on **ideapankki**. Ristiriitatilanteissa luonnos 2.0 voittaa: maailmaa ei muokata kuutio kerrallaan, rakentaminen tapahtuu valmiilla osilla, tyyppejä on 6 ja tarpeita 3.

**Päiväys:** 2026-12-06
**Tila:** Luonnos v1 (kattava)
**Visuaalinen referenssi:** `docs/reference/minibox-maailma-key-art.jpg`
**Toteutussuunnitelma:** `docs/plans/2026-12-06-minibox-maailma-minicraft-suunnitelma.md`
**Korvaa:** `2026-12-03-coc-style-village-design.md` (kylä) ja visuaalisen osan dokumentista `2026-12-04-boxpet-visio-ja-visuaalinen-identiteetti.md`. Pelimekaniikan osalta jatkaa dokumentin `2026-12-04-seikkailumaailma-ja-pelimoottori-design.md` linjaa.

---

## Sisällys

1. Tiivistelmä
2. Visio, pilarit ja kohderyhmä
3. Tarina ja maailman satu
4. BoxPets – pelin sydän
5. MiniBox ja rakentaminen
6. Maailma: saaret, biomit ja Unelmaportti
7. Pelisilmukat ja sessio
8. Eteneminen, talous ja palkinnot
9. Hahmo, ilmaisu ja kotisaari
10. Ohjaus ja käyttöliittymä lapselle
11. Ensimmäiset 15 minuuttia
12. Taide- ja äänisuunta
13. Turvallisuus, etiikka ja vanhemmat
14. Saavutettavuus
15. Tekninen arkkitehtuuri
16. Sisältömäärät ja sisällöntuotanto
17. Julkaisusuunnitelma ja roadmap
18. Laadunvarmistus ja lapsitestaus
19. Riskit
20. Avoimet kysymykset ja oletuspäätökset
21. Liitteet: sanasto, tietomallit ja tarkistuslistat

---

## 1. Tiivistelmä

**MiniBox Maailma** on satumainen kuutiomaailma 6–9-vuotiaille. Siinä **kaikki on mahdollista**.

Pelaaja on **Unelmarakentaja**, joka tutkii leijuvia saaria, ystävystyy **BoxPetien** kanssa ja kouluttaa niitä. BoxPetit ovat kuutioista syntyneitä taikaolentoja. Pelaaja rakentaa keltaisilla **MiniBox-kuutioilla** mitä ikinä keksii.

- **Muoto on Minecraftin kaltainen:** kaikki on palikoista, kaiken voi rakentaa ja purkaa, ja maailmaa voi tutkia vapaasti.
- **Tunnelma on sadun:** kultainen valo, leijuvat saaret, linnat, portaalit, kuumailmapallot ja ystävälliset olennot. Pelissä ei ole hirviöitä, nälkäkuolemaa, pimeää pelkoa eikä menetyksiä.
- **Ydin on BoxPets.** Jokainen järjestelmä palvelee kavereita:
  - **Rakentaminen** tuottaa kavereille koteja, joiden ympäristö houkuttelee uusia lajeja.
  - **Tutkiminen** löytää kavereita.
  - **Kaverien taiat** muuttavat maailmaa: kasvattavat, valaisevat, jäädyttävät ja lennättävät.
  - **Kouluttaminen** avaa uusia taikoja ja sitä kautta uusia paikkoja.

> **Hissipuhe:** "Rakenna mitä keksit, ystävysty taikaolentojen kanssa ja herätä unohtuneet saaret yhdessä niiden kanssa."

---

## 2. Visio, pilarit ja kohderyhmä

### 2.1 Visio

Lapsi avaa pelin ja kokee: *"Tämä on minun maailmani, ja kaverini ovat täällä odottamassa minua."* Jokainen sessio jättää näkyvän jäljen maailmaan, kuten uuden talon, uuden kaverin tai uuden taian. Maailma ei koskaan rankaise. Se vastaa lapsen mielikuvitukseen.

### 2.2 Suunnittelupilarit

Pilarit ratkaisevat kaikki ristiriidat. Kun jokin ominaisuus ei tue vähintään yhtä pilaria, se karsitaan.

| # | Pilari | Tarkoittaa | Ei tarkoita |
|---|---|---|---|
| P1 | **Kaverit ensin** | Kaikki järjestelmät tuottavat kavereita, palvelevat kavereita tai näyttävät kaverit. Kaverit elävät maailmassa näkyvinä, eivät valikoissa | Kavereita ei käytetä pelkkinä numeroina tai taisteluyksiköinä |
| P2 | **Kaikki on mahdollista** | Vapaa rakentaminen, taikapalikat ja yllätykset. Lapsen idea on aina oikea | Ei "väärää" ratkaisua tai pakotettua lopputulosta |
| P3 | **Turvallinen satu** | Lämmin valo, ystävälliset hahmot ja lempeä huumori. Epäonnistuminen on vain uusi yritys | Ei pelkoa, menetyksiä, pakottavia ajastimia tai syyllistämistä |
| P4 | **Tee itse, näe heti** | Jokainen napautus tuottaa välittömän, ilahduttavan vasteen (pomppu, ääni, kipinät) | Ei pitkiä odotuksia tai valikoiden sisään piilotettua edistystä |
| P5 | **Ymmärrettävä ilman lukemista** | Ikonit, äänet, haamumallit ja ääniohjeet. Teksti on vain lisä | Ei pitkiä tekstilaatikoita tai lukemista vaativia pulmia |

### 2.3 Kohderyhmä

- **Ensisijainen:** 6–9-vuotiaat. Lukutaito vaihtelee, joten peli toimii lukematta.
  - Motoriikka: napautus ja veto onnistuvat, tarkka tähtäys ei.
  - Kiinnostuksen kohteet: lemmikit, keräily, oma tila ja "minä tein tämän".
- **Toissijainen:** vanhemmat (luottamus, rauhallisuus, ei mainoksia) ja sisarukset 10–12 v (syvyys: koulutus, harvinaiset kaverit, isot rakennelmat).
- **Laitteet:**
  - Tabletti (iPad, Android) on ensisijainen.
  - Läppäri ja pöytäkone toimivat hiirellä.
  - Puhelin toimii, mutta käyttöliittymä skaalautuu tablettiin ensin.
- **Kieli:** suomi ensin. Rakenne on valmis lokalisoinnille (kaikki tekstit sisältötiedostoissa).

### 2.4 Inspiraatiot ja erottautuminen

| Peli | Mitä otamme | Mitä emme ota |
|---|---|---|
| Minecraft | Palikkamaailma, vapaa rakentaminen, oma maailma | Selviytyminen, hirviöt, askartelupuu, monimutkainen käyttöliittymä |
| Pokémon | Keräily, tyypit, evoluutio, kaverien kouluttaminen, mestarit | Pitkät tekstit, satunnaisuuden turhautuminen, rankaiseva taistelu |
| Viva Piñata | **Ympäristö houkuttelee lajeja**: rakenna kotisaareen oikeat asiat, niin uusi laji muuttaa paikalle | Kilpailevat ja tappelevat eläimet |
| Tamagotchi | Hoito, ilmeet ja kiintymys | Kuolema, sairaus, tiukat aikataulut |
| Animal Crossing | Rauhallinen rytmi, oma saari, toiveet, tervehdykset | Päiväkohtainen FOMO |
| Lego | Rakennusohjeet, "seuraava kerros", valmistumisen ilo | – |

**Erottautuminen:** BoxPetit **ovat** maailman taika. Materiaalit, kyvyt ja uudet paikat tulevat kavereilta, joten keräily ja rakentaminen ovat yksi ja sama silmukka.

---

## 3. Tarina ja maailman satu

### 3.1 Taustasatu

> Kauan sitten Unelmoija kuvitteli maailman, jossa kaikki on mahdollista. Jokainen hänen ajatuksensa muuttui pieneksi keltaiseksi kuutioksi, **MiniBoxiksi**, ja kuutioista rakentui saaria taivaalle. Kun MiniBoxiin osui tarpeeksi iloa, sen sisältä kuoriutui **BoxPet**, pieni taikaolento, jolla on oma taikansa.
>
> Mutta Unelmoija nukahti. Hänen unohtamansa saaret alkoivat harmaantua, ja yksinäinen pilviolento **Sumu** levittäytyi niiden ylle. Sumu ei ole paha. Se on vain unohtunut ja surullinen.
>
> Sinä olet **Unelmarakentaja**. Ensimmäinen kaverisi kuoriutuu MiniBoxista kädessäsi. Yhdessä herätätte saaret: rakennatte, ystävystytte saarten BoxPetien kanssa ja tuotte värit takaisin. Ja ehkä lopulta Sumukin saa ystävän.

### 3.2 Kerronnan periaatteet

- **Ei pahiksia.**
  - Saarten **Mestarit** ovat ystävällisiä vartijoita, jotka testaavat leikkiottelulla.
  - Sumu on surullinen, ja sen "voittaminen" tarkoittaa ystävystymistä (viimeinen luku).
- **Lyhyet repliikit:** enintään 2 lausetta ja aina ääninäytelty (TTS tai äänitys). Puhujan kasvot ja tunne-emoji näkyvät.
- **Maailma kertoo tarinaa:**
  - Harmaa saari herää värikkääksi aalto kerrallaan, kun pelaaja rakentaa sinne ja ystävystyy sen kaverien kanssa (värimittari 0–100 %).
  - Harmaa ei ole pelottava, vaan pastellinen ja uninen. Kaverit haukottelevat siellä.

### 3.3 Luvut (pääjuoni v1.0)

| Luku | Saari | Teema | Mestari | Päätapahtuma | Avautuu |
|---|---|---|---|---|---|
| 0 | Kotisaari | Herääminen | – | Ensimmäinen kaveri kuoriutuu, ensimmäinen talo | Rakentaminen, Lehti- ja Kipinä-taika |
| 1 | Niittysaari | Kasvu | Puutarhuri Pihla | Kukkasilta ja tuulimylly pyörimään | Villa, Lehti-taikapalikat |
| 2 | Kristallijärvi | Vesi | Kapteeni Aava | Laiva korjataan ja vesiputous herää | Lasi, jääsilta-taika |
| 3 | Sienilaakso | Valo ja yö | Lyhtyläinen Luumu | Hehkusienet syttyvät, ensimmäinen yö | Valopalikat, Tähti-tyyppi |
| 4 | Tuulikukkula | Ilma | Lentäjä Ilmari | Kuumailmapallo lähtee, liito | Pilvipalikat, liitotaika |
| 5 | Sydänpuu | Mielikuvitus | Kuningatar Kuutti (linna) | Violetti portaali Sumun luo | Tiili, kultapalikka |
| 6 | Sumun pilvi | Ystävyys | Sumu | Sumu saa kaverin, ja kaikki saaret ovat värissä | Unelmaportti ja loppupeli |

### 3.4 Sivutarinat

- **Kaverien toiveet:** kotisaaren kaverit esittävät pieniä toiveita ajatuskuplissa, esimerkiksi "🏮 lyhty pesäni viereen" tai "🌸 3 kukkaa". Toiveen täyttäminen tuo ystävyyttä ja joskus lahjan.
- **Saariasukkaat:** jokaisella saarella on 2–3 NPC:tä, joilla on pieni tehtävä, kuten "rakenna minulle silta" tai "löydä kadonnut kaverini".
- **Kuvakirjan sivut:** löydettävät "unelmasivut" kertovat lisää Unelmoijasta. Ne ovat keräiltäviä ja ääniluettuja.

---

## 4. BoxPets – pelin sydän

### 4.1 Mikä BoxPet on

BoxPet on **kuutiotaikaolento**, joka kuoriutuu MiniBoxista.

**Ulkonäkö:**
- Iso kuutiopää, pieni vartalo ja lyhyet raajat.
- Pikselikasvo, jonka ilmeet vaihtuvat.
- Rinnassa hehkuu **ydinkuutio** tyypin värillä. Tämä on kaverin "sydän".
- Ruuvi- ja nappipikseleissä elää robottilelun henki.

**Kaverilla on:**

| Ominaisuus | Kuvaus |
|---|---|
| **Laji** | Ulkonäkö, tyyppi, kasvupolku, elinympäristö ja suosikit |
| **Tyyppi** (1–2) | Määrää taian, ottelun vahvuudet ja houkuttelevat palikat |
| **Taika** | Maailmaa muuttava kyky (tärkein yksittäinen ominaisuus) |
| **Iskut** | 4 paikkaa leikkiotteluun |
| **Luonne** | Yksi kuudesta, vaikuttaa animaatioihin, toiveisiin ja pieniin bonuksiin |
| **Taso ja kokemus** | 1–50 |
| **Ystävyys** | 0–10 sydäntä, kasvaa hoidosta, leikistä ja toiveista |
| **Tarpeet** | Nälkä, ilo, puhtaus ja uni. Lempeät: eivät koskaan alle 25 % |
| **Asusteet** | Pää, kaula ja selkä |
| **Muunnos** | Tavallinen, **Kultainen** (1/128) tai **Sateenkaari** (tapahtumat) |
| **Kutsumanimi** | Lapsen antama |

### 4.2 Tyypit (8)

Tyyppejä laajennetaan nykyisestä neljästä kahdeksaan, jotta "kaikki on mahdollista" näkyy myös kaverien kirjossa. Ottelun vahvuussuhteet pidetään lapselle hahmotettavina: **kaksi kolmen kehää ja kaksi neutraalia tyyppiä.**

| Tyyppi | Ikoni | Väri | Taian teema | Vahva vastaan | Saatavilla |
|---|---|---|---|---|---|
| Kipinä | 🔥 | `#FF7F50` | Valo, lämpö, sulatus | Lehti | v1.0 (nyt) |
| Lehti | 🍃 | `#55C26A` | Kasvu, köynnökset, kukat | Kide | v1.0 (nyt) |
| Kide | 💧 | `#4BA9E8` | Vesi, jää, sade | Kipinä | v1.0 (nyt) |
| Nappi | ⚙️ | `#A58BE6` | Mekanismit, korjaus, rakentaminen | – (neutraali) | v1.0 (nyt) |
| Kivi | 🪨 | `#B08A5A` | Maan nosto, kaivaminen, kristallit | Tuuli | v1.0 |
| Tuuli | 🌬️ | `#9FE3F0` | Liito, pilvet, hyppy | Tähti | v1.0 |
| Tähti | ⭐ | `#FFD45A` | Uni, yö, teleportti, tähtisilta | Kivi | v1.0 |
| Sateenkaari | 🌈 | gradientti | Mielikuvitus: muuttaa palikan väriä ja kokoa | – (vain legendat) | v1.0 (legendat) |

Kehät ovat **Kipinä → Lehti → Kide → Kipinä** ja **Kivi → Tuuli → Tähti → Kivi**. Nuoli näkyy aina ottelussa, ja vinkki-nappi kertoo parhaan iskun, joten lapsen ei tarvitse muistaa taulukkoa.

### 4.3 Taiat – kaverit muuttavat maailmaa

Jokaisella lajilla on **yksi taika**. Taika vahvistuu evoluutioissa kolmeen tasoon. Taikoja käytetään seikkailussa ja rakentamisessa, ja ne ovat **pääasiallinen tapa avata uusia paikkoja** (kevyt metroidvania-rakenne).

| Tyyppi | Taso 1 (perusmuoto) | Taso 2 (1. evoluutio) | Taso 3 (2. evoluutio) | Tuottaa taikapalikan |
|---|---|---|---|---|
| Kipinä | **Valo:** sytyttää lyhdyt ja valaisee pimeän luolan | **Sulata:** jääpalikat sulavat | **Ilotulitus:** juhlaefekti, avaa juhlaovet | Valokuutio |
| Lehti | **Kasvata:** taimesta puu, kukat kukkivat | **Köynnös:** tikkaat seinään (ilmaiset portaat) | **Jättilehti:** lehtilautta veden yli ja liito puusta | Kukkapalikka, köynnös |
| Kide | **Kastele:** puutarha kasvaa nopeammin, pieni sade | **Jäädytä:** vesi jäätyy kävelysillaksi | **Kupla:** kuplahissi ylös | Jääpalikka, vesilähde |
| Nappi | **Korjaa:** rikkinäiset sillat, laivat ja myllyt | **Apuri:** rakentaa rakennusohjeen kerroksen puolestasi | **Kopio:** kopioi pienen rakennelman (enintään 27 palikkaa) | Ovi, nappilamppu, hyppytyyny |
| Kivi | **Kaiva:** avaa kivipalikoita (palauttaa MiniBoxin) | **Nosta:** nostaa maata palikan verran (portaat) | **Kristalli:** kasvattaa kristallipylvään | Kristallipalikka |
| Tuuli | **Puhalla:** pyörittää myllyt, siirtää pilviä | **Hyppy:** tuplahyppy 2 palikkaa | **Liito:** liitää rinteestä alas | Pilvipalikka |
| Tähti | **Unilaulu:** nukuttaa villin kaverin (helpompi ystävystyä) | **Tähtisilta:** väliaikainen silta kuilun yli | **Kotiin:** teleportti kotisaarelle tai mihin tahansa portaaliin | Tähtipalikka (hohtaa yöllä) |
| Sateenkaari | **Maalaa:** vaihtaa palikan värin | **Suurenna/pienennä:** palikkarakennelma 2× tai ½× | **Unelmoi:** avaa Unelmaportin uuden unisaaren | Sateenkaaripalikka |

**Käyttö:**
1. Pelaaja napauttaa kohdetta, jossa taikaa voi käyttää. Kohteessa on hohtava ikoni, esimerkiksi jääpalikka tai sammunut lyhty.
2. Jos tiimissä on sopiva kaveri, se juoksee paikalle ja tekee taian (animaatio ja efekti).
3. Jos sopivaa kaveria ei ole, näytetään kuva tarvittavasta tyypistä: "Tarvitset 💧-kaverin!"
- Ei resurssikustannusta. Taikaa voi käyttää vapaasti, mutta kaveri väsyy hieman (unen tarve −2 %), mikä kytkee taiat hoitoon.

### 4.4 Elinympäristöt – rakenna koti, houkuttele kavereita

**Tärkein uusi järjestelmä:** jokaisella lajilla on **elinympäristövaatimus**. Kun kotisaarelle (tai mille tahansa saarelle) rakennetaan alue, joka täyttää vaatimuksen, lajin villi kaveri voi **tulla vierailulle**, ja sen kanssa voi ystävystyä.

**Esimerkkejä:**

| Laji | Vaatimus | Vierailee |
|---|---|---|
| Purosammakko | 4 vesipalikkaa ja 2 lehtipalikkaa 5 palikan säteellä | Päivällä |
| Kuplahiiri | 6 vesipalikkaa ja 1 lasipalikka ja 3 kukkaa | Aina |
| Hehkumato | 3 multapalikkaa ja pimeä (katto yllä) ja 1 hehkusieni | Yöllä |
| Pahvipupu | 8 ruohoa ja 2 porkkanaa (kasvi) ja aita | Päivällä |
| Paperilokki | Vähintään 10 palikkaa korkea torni ja vettä näkyvissä | Tuulella |
| Kipinäkärpänen | 4 lyhtyä 6 palikan säteellä | Yöllä |
| Karhunpentu | Luola (3×3×2 ontto kivessä) ja hunaja (ruoka) | Aina |
| Legendat | Erityinen "pyhättö"-rakennusohje ja tarinan eteneminen | Tarinatapahtuma |

**Kaverikirja** näyttää vaatimuksen kuvallisesti, esimerkiksi 💧×4 🍃×2, ja kertoo täyttyneet osat vihreinä. Lapsi saa selkeän rakennustavoitteen: *"Rakennan lammen, jotta sammakko tulee!"*

**Tekniikka:** puhdas funktio `habitatScore(world, center, req) → { met: boolean; parts: { need, have }[] }` lasketaan kevyesti 5 sekunnin välein pelaajan lähellä oleville "pesä"-merkeille. Pesämerkki on erityinen asetettava palikka, **Pesäkuutio**, jonka ympäriltä vaatimus lasketaan. Tämä pitää laskennan halpana ja lapselle konkreettisena: "Tämä on sammakon pesä."

### 4.5 Kohtaaminen ja ystävystyminen (nappaaminen)

**Villit kaverit elävät näkyvinä** saarilla. Käytöksen tilakone on puhdas, kansiossa `core/petAi.ts`:

`idle → wander → (sleep | play | eat | hide)`, ja pelaajan lähestyessä `→ curious | shy | playful`.

Luonne määrää reaktion:

| Luonne | Reaktio pelaajaan | Paras tapa ystävystyä |
|---|---|---|
| Utelias | Tulee lähemmäs | Mikä tahansa. Helpoin |
| Ujo | Piiloutuu ruohoon ja kurkistaa | Herkkupala maahan → odota |
| Leikkisä | Hyppii ja haastaa leikkiin | Leikkiottelu |
| Uninen | Nukkuu | Hiivi lähelle (hidas kävely) tai Tähti-unilaulu |
| Rohkea | Haastaa ottelun heti | Leikkiottelu |
| Kiltti | Seuraa pelaajaa hetken | Silitys (napautus) ja herkku |

**Ystävystymisen vaiheet** (keskiarvo 30–90 s):

1. **Lähestyminen:** napauta kaveria. Pelaaja kävelee viereen ja kaverin luonne reagoi.
2. **Valinta** (isot kuvanapit):
   - 🍓 **Herkku:** suosikkiherkku nostaa luottamusta paljon, muu vähän.
   - ⚔️ **Leikkiottelu:** voittaminen tai hyvä yritys nostaa luottamusta. Kaverit eivät satu, vaan väsyvät ja istahtavat.
   - 🤚 **Silitä:** onnistuu vain, kun luottamus on vähintään 50 %.
3. **MiniBox-kutsu:** kun luottamus on vähintään 60 %, pelaaja voi heittää MiniBoxin. Siinä on nykyinen ajoitusminipeli (kutistuva rengas):
   - Hyvä ajoitus lisää onnistumisen todennäköisyyttä.
   - **Epäonnistuminen ei ole menetys.** MiniBox palaa, kaveri pomppaa ulos ja luottamus laskee vain vähän.
   - Kolmas yritys onnistuu aina (armomekaniikka, jottei synny turhautumista).
4. **Onnistuminen:** kaveri hyppää MiniBoxiin, kuutio pyörähtää, siitä tulee konfetti ja kortti "Uusi kaveri!". Lapsi antaa nimen tai valitsee ehdotuksen.

**Lore-kytkös:** BoxPetit asuvat MiniBoxeissa, joten MiniBox on sekä rakennuspalikka että kaverin koti. Nykyinen "kapseli" on siis *aina* ollut MiniBox.

### 4.6 Leikkiottelu

Nykyinen vuoropohjainen järjestelmä säilyy, ja siihen tehdään kevyitä muutoksia:

- **Nimet:** Ottelu → **Leikkiottelu**, HP → **Puhti**, KO → **Väsähti**.
- 1 vs 1, tiimissä enintään 3 kaveria. Superisku latautuu, vinkki-nappi on käytössä ja vaihto sallittu.
- **Areena:** pieni leijuva vokselisaari, jonka taustalla näkyy saaren maamerkki.
- **Häviö:** kaverit väsähtävät ja palaavat kotiin lepäämään. Menetyksiä ei ole, ja kolikoita saa vähän osallistumisesta.
- **Mestariottelu:** 2–3 kaveria ja yksi erikoissääntö, esimerkiksi "taiat sallittu: jääsilta areenalla". Mestari antaa merkin ja uuden materiaalin.
- **Pituus:** tavallinen ottelu 1–2 min ja mestari 3–5 min.

### 4.7 Kouluttaminen ja kasvu

**Kokemusta saa:**

| Lähde | Määrä | Huom |
|---|---|---|
| Leikkiottelu | Keskisuuri | Myös häviöstä 40 % |
| Taian käyttö | Pieni | Enintään 20 kertaa per päivä per kaveri |
| Treeniradat (rakennetaan) | Keskisuuri | Ks. alla |
| Toiveiden täyttäminen | Suuri | Ja ystävyys |
| Kotisaaren työt | Pieni, passiivinen | Kaveri "työskentelee" pesällään: kerää MiniBoxeja ja kastelee |

**Treeniradat (lapsen rakentamia!)** ovat P2:n ytimessä. Pelaaja rakentaa radan valmiista treenipalikoista, kuten hyppyesteet, tunneli, rengas ja maaliviiva. Kaveri juoksee radan, ja lapsi napauttaa rytmissä (hyppää / kumarru). Tulos antaa kokemusta ja ominaisuuksia:

- Hyppyesteet → nopeus
- Kantorata (palikat) → voima
- Tasapainopolku → puolustus

Mitä pidempi ja vaihtelevampi rata, sitä enemmän kokemusta (katto per päivä).

**Evoluutio** = kasvu:
- **Ehdot:** taso, ja joillakin lajeilla lisäehto, kuten "ystävyys 5 sydäntä", "yöllä lyhdyn vieressä" tai "Kristallijärvellä".
- **Kasvuhetki on juhla:** kaveri hehkuu, MiniBox-kuoret aukeavat ja uusi muoto paljastuu. Taika paranee ja ulkonäkö muuttuu.
- **Kasvua voi lykätä**, jos lapsi haluaa pitää pienen kaverin. Tällöin näytetään "Odota"-nappi.

**Iskut:**
- Kaverit oppivat iskuja tasoissa.
- Kaupasta saa "iskukortteja" kolikoilla.
- Iskun vaihto onnistuu milloin tahansa kotisaarella.

### 4.8 Hoito ja kiintymys

Nykyinen tamagotchi-järjestelmä säilyy. Tarpeet laskevat pelatessa ja hitaasti poissa ollessa, mutta **eivät koskaan alle 25 %**.

| Tarve | Täyttyy | Vaikutus |
|---|---|---|
| Nälkä 🍎 | Ruoka ja herkut (kasvatetaan puutarhassa tai ostetaan) | Iloinen kaveri saa +10 % kokemusta |
| Ilo ⚽ | Leikki, pallo ja treeniradat | Toiveiden todennäköisyys kasvaa |
| Puhtaus 🛁 | Peseminen, sade (Kide-taika) ja lampi | Kultainen kiilto -efekti |
| Uni 😴 | Pesä, sänky ja yö | Taikojen käyttö |

- **Kiintymys** (sydämet) avaa uusia ilmeitä, temppuja (pyörähdys, hyppy, halaus), kutsumanimen lempiäänen ja lopulta **kaverin oman toiveen tarinatehtävän**.
- **Kaverit elävät kotisaarella näkyvinä:** tiimin 3 kaveria seuraavat pelaajaa, ja muut asuvat pesillään. Ne kävelevät, leikkivät keskenään, nukkuvat yöllä ja tervehtivät, kun pelaaja palaa.
- **Ystävyyssuhteet kaverien välillä** (v1.1): kaksi kaveria, joilla on yhteinen suosikki, leikkivät yhdessä ja antavat pienen bonuksen.

### 4.9 Kaverikirja

- Jokaisella lajilla on sivu: 3D-malli, jota voi pyöritellä, ääni, tyyppi, taika, elinympäristö (kuvallinen), suosikkiherkku, luonteet, kasvupolku ja missä nähty.
- **Tilat:** ❔ (ei nähty), 👀 (nähty, siluetti ja missä) ja ✅ (ystävä).
- Tarroja voi kerätä: "Kaikki Lehti-kaverit", "5 kultaista" ja niin edelleen.
- Kirja on myös vihjekirja: elinympäristövaatimus näkyy jo "nähty"-tilassa.

### 4.10 Ratsastus ja seuralaisena liikkuminen

- Toisen evoluution isokokoiset kaverit (karhut, pöllöt, sammakot, liekkikettu) ovat **ratsastettavia**. Napauta kaveria ja valitse "Hyppää kyytiin".
- Ratsastaessa liike on nopeampaa, ja kaverin taika on käytössä ilman erillistä pyyntöä:
  - Pöllö liitää.
  - Sammakko hyppää 2 palikkaa.
  - Karhu kaivaa.
- **Kultainen hetki** (key art): pelaaja ja kaveri seisovat kukkulalla iltavalossa. Kamera tekee tämän automaattisesti, kun saari herää 100 %:iin.

### 4.11 Lajit (v1.0: 40 lajia)

Nykyiset 28 lajia säilyvät, ja niihin lisätään 12 lajia uusille tyypeille (Kivi, Tuuli, Tähti) sekä legendoja. Jokainen laji määritellään JSONissa liitteen 21.2 mukaisesti.

| Tyyppi | Nykyiset (esim.) | Uudet v1.0 |
|---|---|---|
| Kipinä | Kipinäkettu → Liekkikettu → Aurinkokettu, Kipinäkärpänen | – |
| Lehti | Lehtipöllö → Lehväpöllö → Metsäpöllö, Sammalsiili, Siemenpallero | – |
| Kide | Nappihiiri → Kuplahiiri → Aaltohiiri, Purosammakko, Kidekala, Huurrehiiri | – |
| Nappi | Pahvipupu, Vieteriorava, Porriainen | – |
| Kivi | (Karhunpentu → Kidekarhu siirtyy Kiveen) | Kivikilpikonna → Kalliokilpikonna, Kristallisiili, Murumyyrä |
| Tuuli | Paperilokki | Pilvilammas → Ukkoslammas, Tuulihyrrä, Liitokissa |
| Tähti | – | Unipöllö (yö), Tähtisammakko, Kuunkala → Kuunvalas |
| Sateenkaari | Metsän ydin (legenda) | Sumu (lopun ystävä), Unelmakuutio (salainen) |

**Harvinaisuus ja esiintyminen:**
- **Yleinen:** 60 %, missä tahansa sopivassa biomissa.
- **Epätavallinen:** 30 %, vaatii elinympäristön tai vuorokaudenajan.
- **Harvinainen:** 9 %, vaatii erityisen elinympäristön ja sään.
- **Legenda:** 1 %, tarinatapahtuma ja pyhättö.

**Kultainen muunnos** on 1/128 jokaisessa kohtaamisessa. Se on pelkästään kosmeettinen ja juhlistettu iso hetki, eikä siihen liity painetta.

---

## 5. MiniBox ja rakentaminen

### 5.1 MiniBox-kuutio

- **Ulkonäkö:** keltainen ja hehkuva kuutio, jossa on pieni nappikasvo. Pelin symboli, logo, valuutta ja kaverien koti.
- **Käyttö:**
  1. **Rakenna:** asetettu MiniBox muuttuu valituksi palikaksi. Purkaminen palauttaa sen.
  2. **Ystävysty:** MiniBox on kaverin koti (ks. 4.5).
  3. **Kuoriuta:** harvinaiset **Unelmamunat** (kultaiset MiniBoxit, joissa on kuvio) kuoriutuvat, kun niitä hoidetaan pesässä 3 sessiota. Niistä tulee satunnainen kaveri, ja ne ovat legendojen tie.
- **Mistä MiniBoxeja saa:**
  - Leijuvat kuutiot saarilla (pulmallisesti sijoitettu).
  - Arkut ja toiveet.
  - Mestarit.
  - Kaverien työt kotisaarella (passiivinen ja katettu).
  - Kotisaaren luonnonpalikoiden purku: Kivi-taika palauttaa MiniBoxin.
  - Herännyt saari antaa palkkion.

### 5.2 Materiaalit (palikat)

Lapselle näkyy yksi resurssi, MiniBox, ja **avatut materiaalit**. Kaikki avatut materiaalit ovat aina käytössä, eikä niitä tarvitse erikseen kerätä.

| Ryhmä | Palikat (v1.0) | Avautuu |
|---|---|---|
| Perus | Ruoho, multa, hiekka, kivi, lankku, hirsi, lehvät | Alussa |
| Värit | Villa ×12 värissä | Luku 1 |
| Rakennus | Lasi, tiili, mukulakivi, katto (porras), aita, ovi, ikkuna | Luvut 2 ja 5 |
| Valo | Lyhty, valokuutio, hehkusieni | Luku 3 / Kipinä |
| **Taikapalikat** (kaverien) | Kukka, köynnös, jää, vesilähde, kristalli, pilvi (leijuu, kantaa), tähti, sateenkaari, hyppytyyny, ovi-nappi | Kun ystävystyy tyypin kaverin kanssa |
| Kasvit | Taimi → puu (kasvaa), porkkana, mansikka, kukat ×8 | Lehti |
| Pesä | Pesäkuutio (elinympäristön keskus) | Luku 0 |
| Erikoiset | Kultapalikka, portaalikehys (kotisaaren pikamatkat) | Luku 5 |

**Satumaisuus fysiikassa:** pilvipalikat leijuvat, hyppytyynyt pomppaavat 3 palikkaa ylös, vesi virtaa enintään 4 palikkaa, eikä mikään putoa (ei painovoimaa palikoilla, toisin kuin Minecraftin hiekassa). Näin lapsen rakennelmat eivät hajoa.

### 5.3 Rakennustyökalut

| Työkalu | Toiminta | Ikä 6–7 | Ikä 8–9 |
|---|---|---|---|
| 🧱 Aseta | Napauta pintaa: haamu → vahvista (tai pikarakennus) | Pääkäyttö | Pääkäyttö |
| 🔨 Pura | Napauta palikkaa → MiniBox takaisin | ✓ | ✓ |
| ↩️ Peru / ↪️ Tee uudelleen | 20 askelta | ✓ | ✓ |
| 📏 Rivi | Vedä: rivi palikoita (enintään 16) | – | ✓ |
| ▦ Täyttö | Lattia tai seinä alueena (enintään 8×8) | – | ✓ |
| 🎨 Maalaa | Vaihda palikan materiaali tai väri (Sateenkaari-taika laajentaa) | ✓ | ✓ |
| 📋 Rakennusohje | Haamumalli kerroksittain | Pääkäyttö | ✓ |
| 📷 Kuva | Valokuvatila: kaverit poseeraavat, ja kuva tallentuu laitteelle (vanhemman hyväksynnällä) | ✓ | ✓ |

**Turvat:**
- Pelaajan, kaverin tai NPC:n kohdalle ei voi rakentaa.
- **"Kotiin"-nappi** teleporttaa aina, jos lapsi rakentaa itsensä jumiin.
- Perumisen historia säilyy session ajan.

### 5.4 Rakennusohjeet

- **v1.0-kirjassa 30 ohjetta:**
  - Pikkutalo, torni, silta (eri pituuksia), kaverikoppi (jokaiselle tyypille oma tyylinsä), lyhtypylväs, suihkulähde, tuulimylly, laituri, puutarha, treeniradan osat, linnanmuuri ja kuumailmapallon kori.
  - Lisäksi 6 **pyhättöä** legendoille.
- **Näyttö:** haamu näkyy kerros kerrallaan. Oikea palikka antaa "pling"-äänen, ja haamun numero kertoo jäljellä olevat palikat.
- **Valmistuminen:** konfetti, palkinto (MiniBoxit, kolikot ja joskus materiaali) ja ✅ kirjassa.
- **Omat ohjeet** (8+ v, v1.1): rajaa rakennelma → tallenna omaksi ohjeeksi → käytä uudelleen (Nappi-Kopio-taika).
- **Jako** (v1.2, vanhemman hyväksynnällä): ohjekoodi, esimerkiksi `KUUTIO-7F3K-PUU`, jonka voi kirjoittaa kaverin peliin. Ei verkkopalvelinta, vaan koodi sisältää ohjeen pakattuna.

### 5.5 Rakentamisen rajat

| Asia | Raja | Syy |
|---|---|---|
| Kotisaaren koko | 64×64, korkeus 32 (laajenee 96×96:een luvussa 5) | Suorituskyky ja tallennus |
| Muutoksia per saari | 30 000 | Tallennuksen koko |
| Muokattavuus seikkailusaarilla | Vain rakennuspaikat ja pesäalueet | Pulmat eivät hajoa |

---

## 6. Maailma: saaret, biomit ja Unelmaportti

### 6.1 Maailman rakenne

- **Kotisaari** on keskellä. Sen ympärillä taivaalla leijuvat **seikkailusaaret**, joiden välillä matkataan **portaaleilla** (violetti kehys, key art) tai myöhemmin kuumailmapallolla.
- **Maailmankartta** on 3D-taivasnäkymä, jossa saaret leijuvat. Harmaat saaret ovat unessa ja värikkäät hereillä.
- **Saaren koko:** pelialue on 24×24–48×48. Reunoilla on mäkiä, kallioita ja maamerkkejä, ja alapinnalla multa- ja kivikerros sekä roikkuvat juuret.

### 6.2 Saaret (v1.0)

| Saari | Biomi | Maamerkit | Rakennuspaikat (esimerkit) | Lajit (esim.) |
|---|---|---|---|---|
| Kotisaari | Niitty ja metsä | Oma talo, portaali, kaivo | Vapaa | Aloituskaverit ja elinympäristöjen vierailijat |
| Niittysaari | Kukkaniitty | **Tuulimylly**, leijuva minisaari | Kukkasilta ja myllyn siivet | Pahvipupu, Sammalsiili, Siemenpallero |
| Kristallijärvi | Järvi ja kristallit | **Vesiputous**, **laiva**, laituri | Laivan korjaus ja jääsilta | Purosammakko, Kidekala, Kuplahiiri |
| Sienilaakso | Sienimetsä, yö | Jättisienet, hehkuluola | Valaise luola ja sieniportaat | Hehkumato, Sumusieni, Unipöllö |
| Tuulikukkula | Korkeat kalliot | **Kuumailmapallo**, tuulikellot | Pilviportaat ja liitorata | Paperilokki, Pilvilammas, Liitokissa |
| Sydänpuu | Jättipuu ja linna | **Linna vuorella**, **portaali** | Linnan silta ja pyhättö | Metsän ydin (legenda) |
| Sumun pilvi | Pastellisumu | Sumun koti | Rakenna Sumulle koti (finaali) | Sumu |

### 6.3 Unelmaportti (loppupeli, v1.0 kevyt ja v1.1 laajempi)

- Luvun 6 jälkeen kotisaaren portaali voi avata **Unisaaren**: proseduraalisesti generoidun pienen saaren päivän seedillä.
- **Sisältö:** satunnainen biomi ja sää, 5–10 kerättävää MiniBoxia, 2–4 villiä kaveria (myös harvinaisia), yksi rakennuspaikka ja ehkä Unelmamuna.
- Koska jokainen päivä on erilainen, peli tarjoaa loputtomasti tutkittavaa ilman FOMOa: vanhat unisaaret eivät "katoa", vaan niitä ei vain tarvitse.

### 6.4 Vuorokausi ja sää

- **Vuorokausi:**
  - 20 minuutin kierto: aamu, päivä, kultainen ilta (key art) ja tähtiyö.
  - **Yö on kaunis eikä pelottava:** tähtitaivas, lyhdyt hohtavat, kipinäkärpäset lentävät ja yökaverit heräävät.
  - Vanhempi voi lukita vuorokaudenajan asetuksista.
- **Sää:**
  - Aurinko, sateenkaari sateen jälkeen, lempeä sade (Kide-kaverit iloitsevat) ja tuulipäivä (Tuuli-kaverit).
  - Sää vaikuttaa siihen, mitkä lajit vierailevat.
  - Ukkosta ei ole.

---

## 7. Pelisilmukat ja sessio

### 7.1 Silmukat

```
 ┌───────────────────────── KOTISAARI ─────────────────────────┐
 │ rakenna kotia ja pesiä ─► elinympäristö houkuttelee kaverin │
 │ hoida ja leiki ─► ystävyys ─► toiveet ─► lahjat             │
 │ treeniradat ─► kokemus ─► kasvu ─► uusi taika               │
 └──────┬──────────────────────────────────────────────▲───────┘
        │ portaali                       uudet kaverit,  │
        ▼                                materiaalit,    │
 ┌──────────────────── SEIKKAILUSAARI ─────────────────┴───────┐
 │ tutki ─► MiniBoxit ─► rakennuspaikat (taiat + palikat)      │
 │ villit kaverit ─► ystävysty                                 │
 │ mestari ─► merkki ─► saari herää ─► uusi saari              │
 └─────────────────────────────────────────────────────────────┘
```

| Silmukka | Kesto | Esimerkki | Palkinto |
|---|---|---|---|
| Mikro | 10–60 s | Napauta, rakenna 3 palikkaa ja kerää kuutio | Pomppu, ääni ja MiniBox |
| Lyhyt | 2–5 min | Ystävysty yhden kaverin kanssa tai rakenna silta | Uusi kaveri tai reitti |
| Keski | 15–25 min | Saaren rakennuspaikat ja mestari | Merkki, materiaali ja saari herää |
| Pitkä | Päiviä | Täytä elinympäristöt ja kaverikirja, kasvata kaverit | Harvinaiset lajit, isot rakennelmat, tarina |

### 7.2 Session rakenne (tavoite 15–25 min)

1. **Tervetuloa kotiin (30 s):** kaverit juoksevat vastaan. Näkyy, mitä tapahtui poissa ollessa: "Purosammakko vieraili lammellasi!" ja "Kaverit löysivät 6 MiniBoxia."
2. **Hoito ja toiveet (2–4 min).**
3. **Oma valinta (10–20 min):** rakenna, seikkaile tai treenaa. Peli ehdottaa aina **yhtä selkeää seuraavaa tavoitetta** kultaisessa tähtipallossa (ks. 10.4).
4. **Luonteva lopetuskohta:** mestarin jälkeen, rakennuksen valmistuttua tai kun kaverit haukottelevat ("Kaverit ovat väsyneitä, jatketaanko huomenna?"). Peli ei pakota mitään.

### 7.3 Paluun syyt (ilman painetta)

- Elinympäristöt keräävät vierailijoita poissa ollessa (enintään 3 odottamassa).
- Kaverit keräävät MiniBoxeja (katto 1 vuorokausi).
- Unelmamuna kuoriutuu kolmen session jälkeen (ei kellonaikaa).
- Taimet kasvavat puiksi (reaaliaika, enintään 2 h).
- **Ei** päivittäisiä putkia, katoavia palkintoja tai rangaistusta poissaolosta.

---

## 8. Eteneminen, talous ja palkinnot

### 8.1 Valuutat (vain kaksi)

| Valuutta | Symboli | Käyttö | Lähteet |
|---|---|---|---|
| **MiniBox** | keltainen kuutio | Rakentaminen ja ystävystyminen | Maailma, arkut, toiveet, työt ja mestarit |
| **Kolikot** | 🪙 | Kauppa: vaatteet, asusteet, herkut ja iskukortit | Leikkiottelut, rakennusohjeet, toiveet ja myynti (sato) |

Esineet (ei valuuttoja): herkut, ruoka, Unelmamunat ja iskukortit.

### 8.2 Tasapaino (lähtöarvot, viritetään testeissä)

| Asia | Arvo |
|---|---|
| MiniBoxeja alussa | 30 |
| Leijuvia MiniBoxeja per saari | 25–40 |
| Pikkutalo (ohje) | 24 MiniBoxia |
| Rakennuspaikka (silta) | 5–9 |
| Ystävystymisyritys | 1 MiniBox (palautuu epäonnistuessa) |
| Kaverien työt | 2 per kaveri per tunti, katto 30 per vuorokausi |
| Leikkiottelun voitto | 15–40 🪙 |
| Mestari | 150–400 🪙 ja 30 MiniBoxia |
| Asuste kaupassa | 40–200 🪙 |
| Herkku | 5–20 🪙 |

**Tavoitteellinen tunne:** MiniBoxeja on *melkein* aina tarpeeksi siihen, mitä lapsi haluaa rakentaa. Iso unelmarakennus vaatii 1–2 seikkailua. Pulaa ei synny pitkäksi aikaa, koska purkaminen palauttaa aina.

### 8.3 Eteneminen

- **Tarina:** luvut 0–6 (taulukko 3.3).
- **Merkit:** 6 (mestarit). Jokainen avaa materiaaliryhmän ja saaren.
- **Kaverikirja:** 40 lajia ja muunnokset.
- **Rakennuskirja:** 30 ohjetta ja omat.
- **Pelaajan taso** (näkymätön tai pieni, "Rakentajataso" 1–20): kaikesta toiminnasta. Avaa työkaluja (rivi, täyttö), kotisaaren laajennuksen ja kosmeettisia palkintoja.
- **Saaren herääminen** (0–100 %): rakennuspaikat, ystävystymiset ja MiniBoxit. Täysi saari saa sateenkaaren ja kultaisen hetken.

### 8.4 Palkintojen ajoitus

- Jotain uutta (kaveri, materiaali, ohje tai asuste) **noin 5 minuutin välein** ensimmäisen tunnin ajan, ja harvemmin sen jälkeen.
- Iso hetki (evoluutio, mestari tai saaren herääminen) noin 15–20 minuutin välein.

---

## 9. Hahmo, ilmaisu ja kotisaari

### 9.1 Pelaajahahmo

- **Vokselihahmo:** kuutiopää, pikselikasvo ja reppu, jossa on hehkuva MiniBox-tasku (key art).
- **Luonti:** iho (6), kampaus (6) ja hiusväri (8). Nimi on vapaa (enintään 12 merkkiä) tai valittu valmiista nimistä.
- **Vaatteet:** pää, vartalo, jalat ja kengät. Nykyiset 34 kosmetiikkaa muunnetaan vokseleiksi, ja v1.0:ssa niitä on 60.
- **Tunteet:** emote-ympyrä (😄 👋 💃 😴 🎉). Kaverit vastaavat emoteihin.

### 9.2 Kotisaari

- Alussa on pieni talo, pesäkuutio ja portaali. Muu on vapaata.
- Kotisaari laajenee luvuissa 2 ja 5 (uusia maapaloja nousee merestä).
- **Kotisaaren toiminnot ovat rakennelmia, eivät valikkoja:**

| Toiminto | Kotisaaren kohde | Avautuu |
|---|---|---|
| Vaatekaappi | Talon sisällä (napauta kaappia) | Alussa |
| Hoitohuone | Talo tai pesä | Alussa |
| Kauppa | Kauppiaan koju (NPC vierailee, tai rakennetaan kojuohje) | Luku 1 |
| Kaverikirja | Kirjapulpetti | Alussa |
| Rakennuskirja | Työpöytä | Alussa |
| Treenirata | Lapsen rakentama | Luku 1 |
| Puutarha | Taimet ja kasvimaa | Lehti-kaveri |
| Maailmankartta | Portaali | Alussa |

---

## 10. Ohjaus ja käyttöliittymä lapselle

### 10.1 Ohjaus

| Toiminto | Kosketus | Hiiri |
|---|---|---|
| Kävele | Napauta maata, jolloin reitti piirtyy hetkeksi | Klikkaa |
| Kierrä kameraa | Yhden sormen veto | Vasen veto |
| Zoomaa | Nipistys | Rulla |
| Valitse kaveri tai NPC | Napauta | Klikkaa |
| Rakenna | Rakennustila → napauta pintaa (haamu) → napauta uudelleen | Klikkaa (haamu seuraa hiirtä, jolloin yksi klikkaus riittää) |
| Pura | 🔨-työkalu → napauta | Oikea klikkaus |
| Taika | Napauta hohtavaa kohdetta | Klikkaa |

**Valinnainen** virtuaaliohjain (v1.1) on tarkoitettu 8–9-vuotiaille, jotka haluavat "pelata kuin Minecraftia". Tap-to-walk on oletus.

### 10.2 HUD

```
┌──────────────────────────────────────────────────────────────┐
│ [kasvo] Nimi  ★taso                    🪙 120   [🧊 34]  ☰ │
│                                                              │
│  (tavoitepallo ⭐ "Rakenna silta!")                           │
│                                                              │
│                                                              │
│ [kaveri1][kaveri2][kaveri3]                  [🔨/🧱 RAKENNA] │
│ ─────────────── rakennustilassa pikapalkki ───────────────── │
│ [ruoho][lankku][kivi][lasi][villa][lyhty][kukka][…]  ↩️  ✖️ │
└──────────────────────────────────────────────────────────────┘
```

- Kosketusalueet ovat vähintään 56 px ja vähintään 12 px erillään. Tärkeimmät napit sijaitsevat ruudun alakulmissa peukaloiden ulottuvilla.
- **Tyyli:** puulankkupaneelit, kultaiset korostukset, paksu ääriviivateksti ja palikkanapit (painuvat alas).
- **Ikonit ensin:** jokaisella toiminnolla on ikoni, ja teksti on toissijainen. Pitkä painallus lukee nimen ääneen.

### 10.3 Palaute ja "juiciness"

- **Jokainen napautus:** ääni, pieni pomppu ja hiukkaset.
- **Palikan asetus:** MiniBox lentää ja poksahtaa (0,25 s), ja äänen sävel nousee peräkkäisissä asetuksissa (kuin soittaisi).
- **Virhe:** lempeä "bonk", haamu muuttuu punaiseksi ja ravistuu, ja näkyy vinkki. Ei kovaa ääntä.
- **Kaverit reagoivat** pelaajan tekemisiin: ne taputtavat valmiille rakennukselle ja hyppivät uuden kaverin tullessa.

### 10.4 Tavoitepallo (ohjaus ilman tekstiä)

- Ruudulla kelluu aina enintään yksi ⭐-pallo, jossa on seuraavan tavoitteen kuva, esimerkiksi 🌉 ja nuoli.
- Napautus lukee tavoitteen ääneen ja näyttää polun maassa kultaisina hiukkasina.
- **Tavoitteiden prioriteetti:**
  1. tarina
  2. lähin rakennuspaikka
  3. täyttymätön elinympäristö
  4. toive
  5. vapaa ("Rakenna mitä haluat! 💭").

---

## 11. Ensimmäiset 15 minuuttia (FTUE, käsikirjoitus)

| Aika | Tapahtuma | Lapsi oppii |
|---|---|---|
| 0:00 | Otsikkoruutu: elävä key art, logo, musiikki. "Aloita" | – |
| 0:20 | Hahmon luonti: 3 valintaa ja nimi (tai valmis) | Oma hahmo |
| 1:00 | Pelaaja herää kotisaarella iltavalossa. Kädessä on hehkuva MiniBox, joka **värisee**. "Napauta!" | Napautus |
| 1:15 | Kuutio aukeaa, ja **kolme valoa** lentää ulos ja laskeutuu kolmelle jalustalle (Showcase). Lapsi napauttaa ja valitsee aloituskaverin | Kaveri on sydän |
| 2:00 | Kaveri hyppää syliin ja haluaa nukkua: "Rakennetaan sille pesä!" Haamu näyttää pesäkuution ja 4 palikkaa | Rakentaminen (ohje) |
| 3:00 | Pesä valmis: konfetti. Kaveri käpertyy ja herää iloisena (+ystävyys) | Hoito |
| 3:30 | Ensimmäinen leijuva MiniBox on korkealla: "Miten pääsisit ylös?" Haamuportaat näkyvät | Vapaa rakentaminen ja keräys |
| 5:00 | Kaveri käyttää taikaa: Lehti kasvattaa kukan, Kipinä sytyttää lyhdyn ja Kide täyttää lammen. "Kaverisi osaa taikoja!" | Taiat |
| 6:00 | Kuplahiiri vierailee lammella (ennalta käsikirjoitettu). Ystävystyminen: herkku → MiniBox-kutsu (onnistuu varmasti) | Ystävystyminen |
| 9:00 | Tavoitepallo: portaali. Niittysaari aukeaa | Matkustaminen |
| 10:00 | Niittysaari: harmaa ja uninen. Rakennuspaikka (kukkasilta), 5 MiniBoxia ja yksi villi kaveri | Seikkailusilmukka |
| 14:00 | Saari herää 20 % ja värit aaltoilevat. Tavoitepallo näyttää mestarin talon | Edistyminen |
| 15:00 | Luonteva tauko: "Kaverisi haluaa näyttää sinulle jotain huomenna 🌱" (taimi kasvaa) | Paluun syy ilman painetta |

**Vapaa tila:** lapsen ei ole pakko seurata. Kaikki opastus on ohitettavissa, eikä peli koskaan lukitse ruutua tekstin taakse.

---

## 12. Taide- ja äänisuunta

### 12.1 Taide

Tarkistuslistan **A1–A12** pohjana on key art, ja lista on toteutussuunnitelman osiossa 2.

**Lisäperiaatteet:**
- **Satumaisuus:** pehmeät pastellien ja kyllästettyjen värien yhdistelmät, kultainen valo, bloom vain taikaan (MiniBox, lyhdyt, portaalit, ydinkuutiot) ja leijuvat kuutiot ilmassa.
- **Vokselikoko:**
  - Maailma: 1 palikka = 1 yksikkö.
  - Hahmot: 1/14 yksikön vokselit, jolloin pelaaja on noin 1,8 palikkaa korkea.
  - Kaverit: 1/16 yksikön vokselit, korkeus 0,6–1,5 palikkaa.
- **Pikselitekstuurit:** 16×16, käsin "piirretyt" koodilla (proseduraalinen atlas), terävät (Nearest).
- **Kasvot:** 8×8 pikseliä, ja suuret silmät sekä korostepisteet vievät 60 % kasvoista. Kasvot pysyvät aina näkyvissä (asusteet eivät peitä).
- **Harmaa unitila:** värikylläisyys 15 %, kevyt sumu ja hidas animaatio. Herääminen tuo värin takaisin aaltona palikka kerrallaan (shader-uniform tai vertex-väri).
- **Siluettitesti:** jokainen kaveri tunnistetaan 64 px harmaasävyisenä.

### 12.2 Ääni

- **Musiikki:** saarikohtainen, akustinen ja lempeä (ukulele, kellopeli, huilu, pehmeä rumpu). Mukautuu tilanteeseen: hiljenee rakentaessa, iloistuu ystävystyessä ja muuttuu tähtimäiseksi yöllä. v1.0:ssa 8 kappaletta.
- **Äänitehosteet** (puu, kangas, paperi, kello, kupla):
  - palikka-asetus nousevalla sävelellä, purku "plop" ja MiniBox "pling"
  - taiat (jokaiselle tyypille oma)
  - askeleet materiaalin mukaan (ruoho, puu, kivi).
- **Kaverien äänet:** jokaisella lajilla on proseduraalinen "piippaus" omalla sävelkorkeudella ja rytmillä (Web Audio -syntetisaattori; nykyinen `audio.ts` laajenee). Iloinen, uninen ja kysyvä intonaatio.
- **Ääniohjeet:** suomenkielinen kertoja (äänitetyt tai TTS:llä esigeneroidut lyhyet lauseet, noin 150 kpl v1.0). Kaikki ohjeet voi toistaa, ja ne voi mykistää.

---

## 13. Turvallisuus, etiikka ja vanhemmat

### 13.1 Periaatteet

- **Ei mainoksia. Ei sovelluksen sisäisiä ostoja v1.0:ssa. Ei loot boxeja koskaan.**
- **Ei henkilötietoja:** tallennus vain laitteelle (localStorage, myöhemmin IndexedDB). Nimi pysyy laitteella.
- **Ei chattia, ei avointa verkkoa.** Jakaminen tapahtuu vain koodeina (v1.2) vanhemman hyväksynnällä.
- **Ei pimeitä suunnittelumalleja:** ei ajastettuja tarjouksia, katoavia palkintoja, sosiaalista painetta, "vielä yksi" -koukkuja tai rangaistusta lopettamisesta.
- Lainsäädäntö: GDPR (lapset) ja COPPA-henki. Analytiikkaa ei ole tai se on vain paikallista (ks. 18.4).

### 13.2 Vanhempien alue

- **Pääsy:** ☰ → Vanhemmille, ja ovella on laskutehtävä, esimerkiksi "7 × 8 = ?".
- **Asetukset:**
  - Peliaikamuistutus (15/30/45/60 min, lempeä: kaverit haukottelevat).
  - Äänet ja musiikki, sekä ääniohjeet päälle tai pois.
  - Vuorokausi päälle tai pois.
  - Ottelut päälle tai pois: kaverit ystävystyvät vain herkuilla ja leikillä, jos vanhempi haluaa täysin rauhallisen pelin.
  - Pikarakennus (yhden napautuksen asetus).
  - Tallennuksen vienti ja tuonti tiedostona (varmuuskopio ja laitteen vaihto) sekä nollaus.
- **Yhteenveto:** "Tällä viikolla rakensit 3 taloa, ystävystyit 4 kaverin kanssa ja pelasit 1 h 20 min." Pysyy laitteella.

### 13.3 Ansaintamalli (myöhemmin, v2)

Malli päätetään vasta, kun peli on valmis. Vaihtoehdot ovat **kertaostos** (koko peli) tai **laajennuspaketit** (uusi saariryhmä ja lajit). Jos IAP-ostoja tulee, ne ovat vain vanhempien alueen takana, kertaluonteisia ja selkeästi hinnoiteltuja. Kosmetiikan kuukausimaksuja ja energiamittareita ei tule.

---

## 14. Saavutettavuus

| Alue | Toteutus |
|---|---|
| Lukeminen | Kaikki ohjeet ääniluettuja, ikonit ensin, pitkä painallus lukee ääneen |
| Näkö | Värisokeat: tyypeillä ikoni ja kuvio väriä lukuun ottamatta, kontrasti ≥ 4,5:1, tekstikoko säädettävissä (100/125/150 %) |
| Motoriikka | Ei tarkkuusvaatimuksia, kaksivaiheinen asetus, ajoituspelien "helppo"-tila (rengas hitaampi), ei pakollisia nopeita toistoja |
| Kuulo | Kaikilla äänimerkeillä visuaalinen vastine, tekstitys repliikeille |
| Kognitio | Yksi tavoite kerrallaan, ei aikarajoja, aina "peru", ei menetyksiä |
| Liike | "Vähennä liikettä" -asetus: ei kameran heilutusta eikä parallaksia, ja vähemmän hiukkasia |
| Valoherkkyys | Ei välkkyviä efektejä (> 3 Hz), bloom kohtuullinen |

---

## 15. Tekninen arkkitehtuuri

Yksityiskohtainen toteutus on toteutussuunnitelmassa. Tässä on kokonaiskuva ja **uudet järjestelmät**, joita BoxPet-ydin vaatii.

### 15.1 Kerrokset

```
content/game/*.json          sisältö: lajit, iskut, saaret, ohjeet, palikat, kosmetiikka, repliikit
   │
src/core/                    puhdas TS, testattu (vitest)
   ├─ voxel/                 maailma, generointi, mesher, raycast, kävely, muutokset, ohjeet
   ├─ pets/                  ★ uusi
   │   ├─ ai.ts              villien ja kotikaverien käytöstilakone (puhdas: tila + syöte → tila)
   │   ├─ habitat.ts         elinympäristön pisteytys ja vaatimukset
   │   ├─ spawn.ts           kohtaamistaulut: biomi × aika × sää × elinympäristö → laji, muunnos
   │   ├─ befriend.ts        luottamus, herkut, luonne, armomekaniikka
   │   ├─ magic.ts           taiat: kohde → muutokset maailmaan (palikkamuutokset)
   │   ├─ training.ts        treeniradan arviointi → kokemus ja ominaisuudet
   │   ├─ wishes.ts          toiveiden generointi ja täyttymisen tarkistus
   │   └─ work.ts            kotisaaren passiiviset työt (offline-katto)
   ├─ battle.ts, progression.ts, needs.ts, economy.ts   (nykyiset, pienin muutoksin)
   ├─ story.ts               luvut, liput, tavoitepallon prioriteetti
   ├─ time.ts                vuorokausi ja sää (seedattu)
   └─ save.ts                v4 ja migraatiot
   │
src/game/                    three.js / R3F: renderöinti ja syöte
   ├─ voxel/                 chunkit, atlas, taivas, jälkikäsittely, rakennusohjain
   ├─ pets/                  PetActor (AI → animaatio), MagicFx, HabitatMarker
   ├─ scenes/                IslandScene, BattleScene, CareScene, TitleScene, MapScene
   └─ store.ts               zustand: tila, toiminnot, tallennus (persist)
   │
src/hud/                     React-UI: HUD, modaalit, kirjat, vanhempien alue
```

### 15.2 Uudet tietomallit (tiivistelmä, täydet liitteessä 21.2)

- `SpeciesDef` saa kentät `types: ElementType[]`, `magic: MagicId`, `habitat: HabitatReq`, `favorites: { food, block, color }`, `personalityPool`, `voxel: VoxelRecipe`, `rideable?`, `activeTime: "day" | "night" | "any"` ja `weather?`.
- `Pet` saa kentät `personality`, `variant: "normal" | "golden" | "rainbow"`, `homeNest?: string` (pesäkuution id), `wishes: Wish[]`, `trainedStats` ja `magicLevel`.
- `SaveV4`: ks. toteutussuunnitelma V4.4, ja lisäksi `story`, `nests`, `visitors`, `time`, `dreamSeedDone` ja `parent`.

### 15.3 Suorituskykybudjetti

| Mittari | Budjetti |
|---|---|
| FPS | Tabletti 60, keskitason puhelin vähintään 45 |
| Draw callit | Alle 150 |
| Kolmiot | Alle 400 000 |
| Kaverit näkyvissä | Enintään 20 animoitua (instanssoidut vokselimallit ja LOD: kaukana staattinen) |
| Kotisaaren muistinkäyttö | Alle 250 Mt |
| Ensilataus | First Load JS alle 200 kt, ja three.js ladataan erikseen otsikon taustalla |
| Tallennus | Alle 1 Mt (localStorage). Yli rajan siirrytään IndexedDB:hen (v1.1) |

### 15.4 Laajennettavuus

- Uusi laji vaatii vain JSONin (stats, `voxel recipe`, `habitat` ja `magic`), eikä koodia.
- Uusi saari vaatii JSONin (`island gen`, entiteetit, rakennuspaikat ja maamerkit) ja tarvittaessa uuden rakenteen `structures.ts`-tiedostoon.
- Uusi taika vaatii yhden `magic.ts`-käsittelijän ja efektin. Exhaustive-switch varmistaa, ettei mitään unohdu.
- **Sisältötestit** (`content.test.ts`) tarkistavat, että jokaisella lajilla on elinympäristö, joka on täytettävissä avatuilla palikoilla, ja että jokainen saari on läpäistävissä.

---

## 16. Sisältömäärät ja sisällöntuotanto

### 16.1 v1.0-määrät

| Sisältö | Nyt | v1.0 |
|---|---|---|
| BoxPet-lajit | 28 | **40** |
| Tyypit | 4 | 8 |
| Taiat | 0 | 8 tyyppiä × 3 tasoa |
| Iskut | 25 | 45 |
| Saaret | 5 + kylä | Koti + 6 + Unisaaret |
| Mestarit | 5 | 6 |
| NPC-asukkaat | – | 14 |
| Palikat | – | 55 |
| Rakennusohjeet | – | 30 + 6 pyhättöä |
| Kosmetiikka | 34 | 60 (pelaaja 40, kaverit 20) |
| Herkut ja ruoat | ~15 esinettä | 20 |
| Musiikki | – | 8 |
| Ääniohjeet | – | ~150 |

### 16.2 Tuotantoputki

1. **Laji:**
   - Konsepti: nimi, tyyppi, luonne, taika ja elinympäristö (dokumentti `content/design/species.md`).
   - Vokseliresepti JSONina.
   - Tarkistus **kehittäjäsivulla** `?debug=pets`: kaikki lajit rinnakkain, pyöritys, ilmeet ja siluettitesti.
2. **Saari:** generaattorin parametrit, sen jälkeen `?debug=island&id=a2` lentokameralla, entiteetit ja rakennuspaikat, sitten läpäisytesti (automaattinen) ja lapsitesti.
3. **Rakennusohje:** rakenna kotisaarella, vie debug-työkalulla `blueprint export` ja vie JSONiin.
4. **Repliikit:** `content/game/lines.fi.json`, ja TTS-esigenerointi `public/audio/lines/*.mp3`-tiedostoiksi.

### 16.3 Nimeämisperiaatteet

- **Lajinimet:** suomenkielinen yhdyssana, jossa on ominaisuus ja eläin (Kipinäkettu, Pilvilammas). Helppo lausua ja enintään 14 merkkiä.
- **Kehitysmuodot:** sama eläin ja voimistuva ominaisuus (Kipinä → Liekki → Aurinko).
- Pelissä ei käytetä Minecraft- tai Pokémon-termejä (craft, poké). Omat sanat: MiniBox, BoxPet, Leikkiottelu, Unelmarakentaja, Taika, Pesäkuutio.

---

## 17. Julkaisusuunnitelma ja roadmap

| Versio | Sisältö | Kesto (arvio) |
|---|---|---|
| **v0.6 "Näyttää kuvalta"** | Voksel-moottori, taivas, valo, debug-saari (esikatselu) | ~1 vk |
| **v0.7 "Minicraft"** | Kotisaari, kävely, MiniBox-rakentaminen, tallennus v4 ja migraatio → **tuotantoon** | ~1 vk |
| **v0.8 "Kuutiokaverit"** | Vokselikaverit ja -hahmo, kaverit kotisaarella (AI), pesät, hoito | ~1,5 vk |
| **v0.9 "Taiat"** | 8 tyyppiä, taiat, taikapalikat, elinympäristöt ja vierailut, uusi ystävystyminen | ~2 vk |
| **v0.10 "Saaret"** | Saaret 1–5, rakennuspaikat, mestarit, maamerkit, herääminen, tarina luvut 0–5 | ~2,5 vk |
| **v0.11 "Satu valmis"** | Luku 6 (Sumu), Unelmaportti (kevyt), treeniradat, toiveet, rakennusohjeet 30 | ~1,5 vk |
| **v0.12 "Kiillotus"** | Otsikkodioraama, logo, UI-reskin, ääni ja musiikki, ääniohjeet, vanhempien alue, saavutettavuus | ~1,5 vk |
| **v1.0** | Suorituskyky, lapsitestit, tasapaino, bugit, julkaisu | ~1 vk |
| v1.1 | Omat rakennusohjeet, virtuaaliohjain, kaverien väliset ystävyydet, IndexedDB, Unelmaportti laajemmaksi | – |
| v1.2 | Jakokoodit (ohjeet ja saaren kuva), kausitapahtumat (Sateenkaari-muunnokset), uusi saariryhmä | – |
| v2 | Paikallinen moninpeli (sama laite, kaksi pelaajaa?) tai laajennuspaketit, ja ansaintamallin päätös | – |

**Yhteensä v1.0:aan noin 12 viikkoa** yhden kehittäjän tahdilla. Jokainen versio on julkaistava ja pelattava.

---

## 18. Laadunvarmistus ja lapsitestaus

### 18.1 Automaattiset testit

- **Ydin (vitest):**
  - voxel: mesher, raycast, kävely, muutokset ja generointi
  - pets: ai, elinympäristö, spawn, ystävystyminen, taika, treeni ja toiveet
  - taistelu, talous, tallennus ja migraatiot, tarina.
  - Tavoite: yli 250 testiä ja ytimen kattavuus yli 85 %.
- **Sisältötestit:**
  - Kaikki lajit ovat valideja.
  - Elinympäristöt ovat täytettävissä.
  - Saaret ovat läpäistävissä (simuloitu reitinhaku rakennuspaikkojen kanssa ja ilman).
  - Rakennusohjeiden palikat ovat avattavissa ennen ohjetta.
- **Selaintestit** (CDP-skriptit / Playwright):
  - FTUE-läpipeluu.
  - Rakenna ja tallenna → lataa uudelleen.
  - Ottelu, ystävystyminen ja evoluutio.
  - Migraatio v3 → v4.

### 18.2 Visuaalinen hyväksyntä

- Kuvakaappaukset jokaisesta kohtauksesta, vertailu key artin tarkistuslistaan (A1–A12) ja edelliseen versioon.

### 18.3 Lapsitestaus (jokaisen version jälkeen)

- 3–5 lasta (6–9 v), 20 minuuttia vapaata pelaamista ja tarkkailija. **Ei ohjeita aikuiselta.**
- **Havaintolista:**
  - Löytääkö lapsi rakentamisen 2 minuutissa?
  - Ymmärtääkö taikakohteet?
  - Turhautumisen hetket (kuinka monta, missä)?
  - Mitä lapsi rakentaa vapaasti?
  - Mainitseeko kaverit nimeltä?
  - Haluaako jatkaa?
- **Lopuksi 3 kysymystä:** Mikä oli parasta? Mikä oli vaikeaa? Mitä haluaisit rakentaa seuraavaksi?
- Vanhemman haastattelu: luottamus, rauhallisuus ja peliaika.

### 18.4 Mittarit (paikalliset, ei verkkoa)

Kehitysversiossa vanhempien alue voi näyttää anonyymin "testiraportin", jonka vanhempi voi halutessaan kopioida kehittäjälle. Raportissa ovat:

- FTUE-vaiheiden ajat
- yritykset per ystävystyminen
- peruutusten määrä (kertoo vahinkoasetuksista)
- keskimääräinen session pituus.

---

## 19. Riskit

| Riski | Todennäköisyys | Vaikutus | Vastatoimi |
|---|---|---|---|
| Laajuus liian suuri yhdelle kehittäjälle | Korkea | Korkea | Versiot ovat itsenäisesti julkaistavia. Sisältömääriä (40 lajia, 30 ohjetta) voi pienentää ilman järjestelmämuutoksia |
| Mobiilin suorituskyky | Keski | Korkea | Laatutasot, pienet saaret, LOD, Worker-meshaus ja aikainen profilointi (v0.6) |
| Rakentaminen kosketuksella turhauttaa | Keski | Korkea | Kaksivaiheinen asetus, isot kohteet, rakennusohjeet, peru ja lapsitestaus v0.7:ssä |
| Kaverit jäävät rakentamisen varjoon | Keski | Korkea | P1-pilari: taiat, elinympäristöt ja treeniradat kytkevät rakentamisen kavereihin. Testikysymys "mainitseeko kaverit" |
| Liian monimutkainen 6-vuotiaalle | Keski | Keski | Yksi tavoite kerrallaan, työkalut avautuvat vähitellen, ääniohjeet, ikätila |
| Tavaramerkki- tai samankaltaisuusriski | Matala | Keski | Oma tyyli, nimet ja tekstuurit. Ei "craft" eikä Minecraft-palikoiden suoria kopioita |
| Tallennuksen katoaminen (localStorage) | Keski | Korkea | Vienti ja tuonti, varmuuskopioavain, IndexedDB v1.1 |
| Vanha v0.5-tallennus | Varma | Keski | Migraatio ja hyvitys. Lemmikit säilyvät aina |

---

## 20. Avoimet kysymykset ja oletuspäätökset

Oletus valitaan, jotta työ etenee. Jokaisen voi muuttaa myöhemmin.

| # | Kysymys | Oletus |
|---|---|---|
| 1 | Pysyvätkö leikkiottelut? | **Kyllä**, ja vanhempi voi kytkeä ne pois (ystävystyminen ilman otteluita toimii aina) |
| 2 | Avataanko materiaalit vai kerätäänkö ne? | **Avataan.** MiniBox on ainoa rakennusresurssi |
| 3 | Seikkailusaarten muokkaus | **Vain rakennuspaikat ja pesäalueet** |
| 4 | Painovoima palikoille | **Ei.** Satumaailmassa rakennelmat eivät romahda |
| 5 | Vuorokausi | **Päällä**, 20 min kierto, ja vanhempi voi lukita |
| 6 | Tyyppien määrä | **8**, joista Sateenkaari vain legendoille |
| 7 | Moninpeli | **Ei v1.0:ssa.** Jakokoodit v1.2 |
| 8 | Ääniohjeet | **TTS-esigeneroidut** v1.0:ssa, äänitetyt myöhemmin |
| 9 | Kieli | **Suomi**, rakenne lokalisoitavissa |
| 10 | Alusta | **Web (PWA)**, tabletti ensin. Sovelluskauppaversio Capacitorilla myöhemmin |

---

## 21. Liitteet

### 21.1 Sanasto

| Termi | Merkitys |
|---|---|
| MiniBox | Keltainen taikakuutio: rakennuspalikka, valuutta ja kaverin koti |
| BoxPet / kaveri | Kuutiotaikaolento |
| Unelmarakentaja | Pelaaja |
| Taika | Kaverin maailmaa muuttava kyky |
| Taikapalikka | Kaverin taian tuottama erikoismateriaali |
| Pesäkuutio | Elinympäristön keskus, josta vaatimus lasketaan |
| Leikkiottelu | Vuoropohjainen kaksintaistelu ilman satuttamista |
| Puhti | Kestävyys ottelussa (HP) |
| Rakennuspaikka | Seikkailusaaren muokattava alue, joka ratkaisee reitin |
| Herääminen | Saaren värimittari 0–100 % |
| Unisaari | Päivän seedillä generoitu loppupelisaari |
| Unelmamuna | Kultainen MiniBox, josta kuoriutuu kaveri |

### 21.2 Lajin tietomalli (v1.0)

```jsonc
{
  "id": "pilvilammas",
  "name": "Pilvilammas",
  "types": ["tuuli"],
  "rarity": "uncommon",
  "base": { "hp": 52, "atk": 40, "def": 55, "spd": 48 },
  "learnset": [[1, "puhallus"], [5, "pilvipehmo"], [12, "tuulenpyorre"]],
  "evolvesTo": { "species": "ukkoslammas", "level": 18, "condition": { "friendship": 5 } },
  "magic": "puhalla",
  "habitat": {
    "radius": 5,
    "needs": [{ "block": "pilvi", "count": 3 }, { "block": "ruoho", "count": 6 }],
    "minHeight": 12,
    "time": "day",
    "weather": ["wind", "sun"]
  },
  "favorites": { "food": "mansikka", "block": "pilvi", "color": "#FFFFFF" },
  "personalityPool": ["uninen", "kiltti", "utelias"],
  "rideable": false,
  "voxel": {
    "body": "round",
    "size": [10, 8, 12],
    "colors": { "main": "#F4F7FF", "accent": "#BFD3FF", "dark": "#5C6B8A", "core": "#9FE3F0" },
    "parts": [{ "part": "wool_puffs", "count": 6 }, { "part": "ears_droop" }, { "part": "horns_curl", "color": "#E8C27A" }],
    "face": { "eyes": "big", "mouth": "smile", "cheeks": true }
  },
  "dex": "Pörröinen lammas, joka nukkuu pilven päällä ja herää, kun tuuli kutittaa.",
  "voice": { "pitch": 1.3, "pattern": "baa" }
}
```

### 21.3 Kaverin (yksilö) tietomalli

```ts
type Pet = {
  uid: string; species: string; nickname: string;
  level: number; xp: number; hp: number; moves: string[]; gear?: string;
  needs: Needs; friendship: number; cosmetics: PetCosmetics;
  personality: "utelias" | "ujo" | "leikkisa" | "uninen" | "rohkea" | "kiltti";
  variant: "normal" | "golden" | "rainbow";
  magicLevel: 1 | 2 | 3;           // evoluutiovaiheen mukaan
  trainedStats: Partial<Stats>;    // treeniradoilta, katto per laji
  homeNest?: string;               // pesäkuution id kotisaarella
  wishes: Wish[];                  // enintään 1 aktiivinen
  metAt: { island: string; day: string };
};

type Wish =
  | { kind: "block-near-nest"; block: string; count: number }
  | { kind: "food"; item: string }
  | { kind: "play"; minutes: number }
  | { kind: "visit"; island: string }
  | { kind: "photo"; with: string };
```

### 21.4 Uuden ominaisuuden tarkistuslista

- [ ] Tukeeko vähintään yhtä pilaria (P1–P5)? Mitä?
- [ ] Toimiiko ilman lukemista?
- [ ] Onko epäonnistuminen lempeä ja peruttavissa?
- [ ] Näkyvätkö kaverit tai hyötyvätkö ne?
- [ ] Ei aikapainetta, FOMOa tai menetyksiä?
- [ ] Kosketusalueet ≥ 56 px, ja värin lisäksi ikoni tai muoto?
- [ ] Puhdas logiikka `src/core`-kansiossa testeineen?
- [ ] Mahtuuko suorituskykybudjettiin?

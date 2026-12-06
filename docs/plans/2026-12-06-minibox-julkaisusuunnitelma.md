# MiniBox – julkaisusuunnitelma: Cursor, Unity, App Store ja Google Play

> 6.12.2026 · @Toni  
> Tämä suunnitelma vie MiniBoxin ideasta myyntivalmiiksi sovellukseksi Applen ja Googlen kaupoissa. Oletuksena on Unity (aiempi suositus) ja Cursor koodieditorina. Tekniset ja kauppojen vaatimukset on haettu 6.12.2026, ja ne muuttuvat usein, joten tarkista ne ennen jokaista vaihetta.

## 1. Mitä ”myyntivalmis” tarkoittaa

Sovellus on myyntivalmis, kun kaikki tämä pätee:

1. Se läpäisee Applen ja Googlen tarkistuksen ilman muutoskierroksia lasten kategoriassa.
2. Lapsi pelaa alusta mestarin voittoon ilman apua (lastentestaus, luku 4 käynnistyspaketissa).
3. Se toimii sulavasti vanhalla tabletilla ja edullisella Android-laitteella.
4. Peli toimii ilman verkkoa, ja tietoja kerätään minimaalisesti.
5. Ostot ovat vanhemman portin takana, eikä pelisisällä ole mainoksia tai kolmannen osapuolen seurantaa.
6. Kauppasivu (kuvakaappaukset, kuvaus, tietosuojaseloste) on valmis suomeksi ja englanniksi.

## 2. Tilit ja ennakkovalmistelut (aloita heti)

Näillä on pitkä läpimenoaika, ja ne kannattaa käynnistää ennen kuin koodia on kirjoitettu.

| Asia | Mitä tarvitaan | Huomio |
| --- | --- | --- |
| Julkaisija | Yritys, jonka nimiin tilit tehdään (esimerkiksi oma tyttärynhtiö tai Herva Group Oy) | Päätä yhdessä kirjanpitäjän ja juristin kanssa. Tilien siirto myöhemmin on hankalaa |
| D-U-N-S-numero | Ilmainen Dun & Bradstreetiltä | Hankinta voi kestää päivistä viikkoihin, joten aloita ensin |
| Apple Developer Program | 99 dollaria vuodessa; organisaatiotili vaatii D-U-N-S-numeron, oman verkkosivun ja yrityssähköpostin samalla verkkotunnuksella | Tarvitset myös Macin iOS-julkaisua varten (Xcode toimii vain Macilla) |
| Google Play Console | 25 dollarin kertamaksu; organisaatiotili vaatii D-U-N-S-numeron | Organisaatiotili vapauttaa 12 testaajan ja 14 päivän suljetusta testistä |
| Verkkosivu ja sposti | Tuotesivu, tietosuojaseloste, tuki-sposti | Molemmat kaupat vaativat tietosuoja- ja tuki-URL:n |
| Nimet ja tunnukset | Tavaramerkkihaku, verkkotunnus, sovelluskauppojen nimet | Ks. käynnistyspaketin luku 6 |

## 3. Tekninen pohja ja Cursor-työnkulku

**Pohja.** Unity 6 (LTS), mobiilille sopiva renderöintiputki (URP), Git ja Git LFS isoille tiedostoille, ja sama projekti iOS:lle ja Androidille. Tarkista Unity-lisenssin ehdot ennen myyntiä.

**Cursor Unityn kanssa.**

- Aseta Unityn asetuksissa Cursor ulkoiseksi koodieditoriksi (Preferences → External Tools). Ongelma projektin tunnistuksessa korjautuu, kun lisäät argumentteihin rivin `"$(ProjectPath)" -g "$(File)":$(Line):$(Column)` (ohje vanhempi — tarkista Unity-versiosi).
- Unity tarjoaa betavaiheen tekoälytyökalut (MCP), joilla Cursor näkee suoraan Unity-projektin: kohtaukset, konsolin ja skriptit. Edellytyksenä on Unity 6 ja asennettu `com.unity.ai.assistant`-paketti. Kun asiakas yhdistää ensimmäistä kertaa, Unity pyytää hyväksynnän.
- Pidä tekoälytyökalut vain kehitystyökaluina. Pelin sisällä ei saa olla tekoälyn ajonaikaista käyttöä (lasten turvallisuus).

**Työtapa Cursorissa.**

1. Anna agentille projektin säännöt (luku 9) ja pyydä ensin suunnitelma, ei koodia.
2. Pienet tehtävät: yksi ominaisuus kerrallaan, ja commit jokaisen jälkeen.
3. Pyydä testit pelilogiikalle (taistelu, kauppa, tallennus) Unity Test Frameworkilla.
4. Pyydä lukemaan konsoli kompiloinnin jälkeen ja korjaamaan virheet.
5. Tarkista jokainen diff itse, erityisesti uudet paketit ja verkkopyynnöt.
6. Älä anna agentin muokata `.meta`-tiedostoja tai Unityn projektiasetuksia ilman tarkistusta.

## 4. Laatu: mitä ”paras mahdollinen” vaatii

| Alue | Tavoite |
| --- | --- |
| Suorituskyky | Sulava (60 kuvaa sekunnissa) keskitason tabletilla; testaa myös vanhalla laitteella ja edullisella Androidilla |
| Vakaus | Ei kaatumisia ensimmäisen tunnin aikana; testaa muistinkulutus ja pitkät sessiot |
| Latausajat | Alle muutama sekunti; näytä latausruudulla animaatio |
| Sovelluskoko | Pidä pienenä, koska perheet lataavat usein mobiiliverkossa |
| Offline | Ydinpeli toimii ilman verkkoa |
| Tallennus | Automaattinen, versioitu, ei menetä tietoja päivityksissä |
| Ohjaus | Suuret napit (vähintään 64 px), toimii sormella ilman tarkkuutta |
| Esteettömyys | Värisokeusystävällinen (tyyppikuvakkeet), äänenvoimakkuus, tekstikoko |
| Kielet | Suomi, englanti ja ruotsi (kaikki teksti lokalisointitiedostoista) |
| Ensikokemus | Ensimmäiset 10 minuuttia testataan lasten kanssa ja viilataan |
| Turvallisuus | Vanhempien portti, ei vapaata tekstiä, ei ulkoisia linkkejä |

## 5. Apple App Store

**Vaatimukset (haettu 6.12.2026).**

- Uudet lataukset on rakennettava Xcode 26:lla ja iOS 26 -SDK:lla tai uudemmalla 28.4.2026 alkaen. Apple näyttää julkistaneen jo seuraavan version (Xcode 27), joten tarkista ajankohtainen vaatimus ennen lähetystä.
- Ikäluokituskysely on uudistettu; uusia sisältökuvaajia 16.11.2026 alkaen.
- Tietosuojatiedot (Privacy Nutrition Label) ovat pakollisia.
- Kids-kategoria: ei kolmannen osapuolen mainoksia tai analytiikkaa.

**Vaiheet.**

1. Luo sovellus App Store Connectissa (bundle ID, nimi, kieli).
2. Rakenna Unitylla iOS-projekti ja avaa se Xcodessa.
3. Testaa TestFlightilla (sisäinen ja ulkoinen testi, esimerkiksi lastentestauksen perheet).
4. Valitse Kids-kategoria (suositus, kohderyhmä 6–9 v) ja vastaa ikäluokituskyselyyn.
5. Toteuta sisäiset ostot StoreKitillä (Unity IAP) vanhemman portin takana.
6. Täytä tietosuojatiedot ja lisää tietosuojaselosteen sekä tuen URL:t.
7. Tee kuvakaappaukset iPadille ja iPhonelle, kuvaus, avainsanat ja sovellusesikatselu (video).
8. Kirjoita tarkastajalle muistiinpano: miten vanhempien portti toimii ja miten ostot testataan.
9. Lähetä tarkistettavaksi ja varaa aikaa korjauskierroksiin.

## 6. Google Play

**Vaatimukset (haettu 6.12.2026).**

- Uusien sovellusten ja päivitysten kohteena on oltava Android 16 (API 36) 31.8.2026 alkaen.
- Julkaisu tehdään allekirjoitettuna Android App Bundlena (`.aab`), ei APK:na.
- Henkilökohtaisella tilillä (luotu 13.11.2023 jälkeen) vaaditaan suljettu testi vähintään 12 testaajalla 14 päivän ajan ennen tuotantojulkaisua. Organisaatiotili on vapautettu tästä.
- Lapsille suunnatuissa sovelluksissa Families-ohjelman vaatimukset.

**Vaiheet.**

1. Luo sovellus Play Consolessa ja ota käyttöön Play App Signing.
2. Rakenna Unitylla Android App Bundle (API 36 -tavoite).
3. Testaa sisäisellä ja suljetulla testillä; jos tili on henkilökohtainen, rekrytoi 12 testaajaa ennen kellon aloitusta.
4. Täytä kohderyhmä ja sisältö (lapset), Data safety -lomake ja sisällön ikäluokitus.
5. Toteuta ostot Play Billingillä (Unity IAP) vanhemman portin takana.
6. Kauppasivu: kuvake, kuvakaappaukset puhelimelle ja tabletille, kuvaus, tietosuojaseloste.
7. Julkaise vaiheittain (esimerkiksi 10 prosentille ensin) ja seuraa kaatumisia Android vitals -näkymästä.

## 7. Kaupallistaminen

- **Malli:** ilmainen peruspeli ja kosmeettiset ostot (vaatteet, asusteet, teemapaketit), vanhemman portin takana. Vaihtoehtoisesti kertaosto ”Premium”-paketille. Ei arpalaatikoita, ei mainoksia.
- **Huomio pelisuunnitelmaan 2.2:** kotiversion lukittu malli on kertaosto; tämä luku kuvaa myös Tonin vaihtoehtoa B. Vahvista ennen toteutusta.
- **Hinnoittelu:** testaa hintoja lastentestauksen vanhemmilla. Ostetut asiat eivät anna taisteluetua.
- **Palkkiot:** kaupat perivät ostoista osuuden; pienyrityksille on tavallisesti alennettu osuus — tarkista voimassa olevat luvut.
- **Verotus ja kirjanpito:** kysy kirjanpitäjältä arvonlisävero ja tulokirjaus kauppojen tilityksille.

## 8. Julkaisun jälkeen

- Seuranta ilman kolmansia osapuolia: kauppojen oma kaatumis- ja käyttödata (Xcode Organizer, Android vitals) ja mahdollisesti oma minimaalinen palvelin.
- Päivitysrytmi: uusi BoxPet tai kosmeettinen paketti 4–8 viikon välein.
- Tuki: tuki-sposti ja vastaus vanhemmille 1–2 arkipäivässä.
- Arvostelut: vastaa ja korjaa palautteen perusteella.
- Markkinointi: vanhempien yhteisöt, päiväkodit ja koulut. Ei suoramarkkinointia lapsille.

## 9. Cursor-säännöt

Kopioitu tiedostoon: `.cursor/rules/minibox.mdc` (alwaysApply).

Hyödylliset kehotepohjat:

- ”Suunnittele ensin, älä kirjoita koodia: [ominaisuus]”
- ”Kirjoita testit tälle luokalle ja aja ne”
- ”Tarkista, onko projektissa kolmannen osapuolen SDK:ita tai verkkopyyntöjä”
- ”Tee suorituskykykatsaus tälle kohtaukselle”

## 10. Aikataulu (arvio)

| Vaihe | Kesto | Sisältö |
| --- | --- | --- |
| A. Valmistelu | 2–4 viikkoa | Yritys, D-U-N-S, tilit, Mac, Unity-projekti, Cursor-säännöt, tavaramerkkihaku |
| B. Vertical slice | 3–5 kuukautta | Maailma 1, BoxPetit, rakentaminen, mestari, kauppa |
| C. Beta | 1–2 kuukautta | TestFlight ja suljettu testi, lastentestaus, korjaukset |
| D. Julkaisuvalmistelu | 1–2 kuukautta | Kauppasivut, lokalisointi, ikäluokitus, tietosuojalomakkeet, ostot |
| E. Julkaisu | 1–2 viikkoa | Lähetys, tarkistus, vaiheittainen julkaisu |

Kokonaisaika vertical slicen alusta julkaisuun on karkeasti **7–12 kuukautta**, ja se riippuu tiimistä. Tämä on arvio eikä lupaus.

## 11. Julkaisua edeltävä tarkistuslista

- [ ] Rakennettu vaaditulla SDK:lla (iOS) ja API-tasolla (Android)
- [ ] Ei mainos- tai analytiikka-SDK:ita (tarkista paketit ja riippuvuudet)
- [ ] Vanhempien portti toimii ostoissa ja linkeissä
- [ ] Ikäluokitus ja kohderyhmä täytetty molemmissa kaupoissa
- [ ] Tietosuojaseloste ja tietosuojalomakkeet vastaavat todellista käsittelyä
- [ ] Testattu vanhalla tabletilla ja edullisella Androidilla
- [ ] Lastentestaus tehty ja havainnot korjattu
- [ ] Tavaramerkkihaku ja IP-tarkistus tehty
- [ ] Kauppasivut valmiina suomeksi ja englanniksi
- [ ] Tuki-sposti ja palautekanava toimivat

## Lähteet

Haettu 6.12.2026; vahvista ajankohtaiset vaatimukset virallisista lähteistä ennen jokaista vaihetta (Apple Developer, Google Play Console, Unity-dokumentaatio).

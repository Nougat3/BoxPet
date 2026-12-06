# MiniBox Maailma – "Minicraft lapsille" -toteutussuunnitelma

> **KORVATTU 6.12.2026:** Vapaa kuutiomuokkaus hylättiin luonnoksessa 2.0. Voimassa oleva toteutussuunnitelma on `2026-12-06-vaihe-0-prototyyppi-toteutus.md`. Tästä dokumentista voi käyttää valaistus-, taivas-, atlas- ja laatutasotehtäviä (V2) sekä hahmotehtäviä (V6).

> **Agentille:** Toteuta tehtävä kerrallaan (superpowers:executing-plans). Jokainen vaihe päättyy vihreisiin testeihin, buildiin, committiin ja esikatseludeployhin.

**Suunnittelun lähde:** `docs/plans/2026-12-06-minibox-maailma-gdd.md` (GDD). Jos tämä dokumentti ja GDD ovat ristiriidassa, GDD voittaa. Tämä dokumentti kertoo, *miten* ja *missä järjestyksessä* asiat toteutetaan.

**Tavoite:** Muutetaan BoxPets kuvan `docs/reference/minibox-maailma-key-art.jpg` mukaiseksi lasten kuutiomaailmaksi. Siinä tutkitaan leijuvia saaria, kerätään keltaisia **MiniBox-kuutioita** ja rakennetaan niillä mitä tahansa. BoxPet-kaverit kulkevat mukana ja auttavat.

**Arkkitehtuuri:** Pelin ytimeksi tulee puhdas voksel-moottori kansioon `src/core/voxel` (data, generointi, säteenheitto, reitinhaku, muutokset, mesh-data), ja se testataan vitestillä. Moottorin päällä on React Three Fiber -renderöinti kansiossa `src/game/voxel`: chunk-meshit, pikselitekstuuriatlas, taivas, valo ja jälkikäsittely. Nykyiset järjestelmät jäävät käyttöön sellaisinaan: lemmikit, taistelu, hoito, talous, HUD-modaalit ja zustand-store. Vain maailma, hahmomallit ja ilme vaihtuvat.

**Tekniikka:** Next.js 15, React 19, TypeScript, three 0.171, @react-three/fiber 9, drei 10, uutena **@react-three/postprocessing 3** (bloom ja vinjetti), zustand 5 ja vitest.

---

## 1. Visio yhdellä sivulla

### Mikä peli on

**MiniBox Maailma on Minecraftin kaltainen rakennus- ja seikkailupeli 6–9-vuotiaille.** Siinä ei ole hirviöitä, nälkää, kuolemaa tai monimutkaista askartelua (crafting).

| Minecraft | MiniBox Maailma |
|---|---|
| Kaiva blokkeja ja askartele niistä | **Kerää keltaisia MiniBox-kuutioita.** Asetettu MiniBox muuttuu valitsemaksesi palikaksi |
| Selviytyminen, hirviöt ja yö | Turvallinen, aina valoisa satumaailma. Yö on vain tunnelmavalo |
| Vapaa näppäimistö ja hiiri | Napauta kävelläksesi ja napauta rakentaaksesi. Isot napit ja pikapalkki |
| Tyhjä sivu | **Rakennusohjeet:** haamumalli näyttää, mihin palikat menevät. Lisäksi vapaa rakennus |
| Eläimet | **BoxPetit:** kerättäviä kuutiokavereita, joilla on omat kyvyt (valo, nosto, korjaus) |

### MiniBox-kuutio – pelin sydän

- **Ulkonäkö:** kirkkaan keltainen, hehkuva kuutio, jossa on pieni nappikasvo (kuvassa pojan kädessä).
- **Kerääminen:** MiniBoxeja leijuu saarilla. Niitä löytyy myös arkuista ja tehtävistä, ja BoxPetit kaivavat niitä esiin.
- **Rakentaminen:**
  - Pikapalkista valitaan materiaali: ruoho, puu, kivi, lasi, villa, tiili, valo ja niin edelleen.
  - Napautus asettaa palikan. MiniBox "pomppaa" paikalleen ja muuttuu valituksi materiaaliksi kipinöiden kera.
  - Palikan asettaminen maksaa yhden MiniBoxin. Palikan purkaminen palauttaa MiniBoxin, joten mikään ei mene hukkaan eikä lapsi voi tehdä peruuttamatonta virhettä.
- **Materiaalit:** uusia materiaaleja avautuu saarilta ja mestareilta, esimerkiksi lasi Kristallijärveltä ja tiili linnasta. Tämä korvaa askartelupuun.

### Ydinsilmukka

```
  KOTISAARI (oma, vapaasti muokattava)
  rakenna · koristele · hoida kavereita · pukeudu
        ▲ MiniBoxit, materiaalit,          │ portaali
        │ kaverit, merkit                  ▼
  SEIKKAILUSAARET (käsin tehdyt)
  tutki · kerää MiniBoxeja · ratkaise rakennuspaikat (silta, portaat)
  · kohtaa villejä BoxPetejä · ottele mestareita · avaa portaali
```

- **Mikro (1–3 min):** näe leijuva MiniBox, mieti reitti sen luo, rakenna portaat ja nappaa se.
- **Keski (15–25 min):**
  - Saari läpi: rakennuspaikat (silta, tikkaat, hissi) avaavat reitin.
  - Mestari antaa merkin ja uuden materiaalin.
  - Portaali avautuu seuraavalle saarelle.
- **Makro (päiviä):**
  - Kotisaari kasvaa: talo, torni, eläintarha kavereille ja omat luomukset.
  - Kaverikirja täyttyy.
  - Rakennusohjekirja täyttyy.

### Mikä säilyy nykyisestä pelistä

- BoxPet-lajit (28), tasot, evoluutio, hoito, ystävyys, iskut, ottelut ja nappaaminen, kolikot ja kauppa sekä vaatteet. Logiikka säilyy ennallaan, vain ulkoasu muuttuu.
- **Kolikot** ostavat jatkossakin vaatteita, iskuja ja ruokaa. **MiniBoxit** ovat rakennusvaluutta. Kaksi selvästi erilaista asiaa on 6–9-vuotiaalle helppo hahmottaa: kolikko ostaa ja kuutio rakentaa.

### Mikä poistuu

- Clash of Clans -tyylinen ruutukylä (`VillageScene`, `Board`, sijoitustila, rakennusten tasot ja energiakaivo). **Kotisaari korvaa sen.**
- Isometrinen ortografinen kamera korvautuu perspektiivikameralla, joka seuraa pelaajaa.
- Pahvi- ja robottilelutyyli korvautuu voksel-tyylillä. Robottilelun henki säilyy hahmoissa: hehkuva ydinkuutio, nappisilmät ja ruuvipikselit.

---

## 2. Taidesuunta – kuvan purku tarkistuslistaksi

Jokainen vaihe tarkistetaan näitä vasten (kuvakaappaus rinnakkain referenssin kanssa).

| # | Piirre referenssissä | Toteutus |
|---|---|---|
| A1 | Kaikki on kuutioita, mutta pinnoilla on **pikselitekstuuri** (ruoho, multa, lankku, kivi) | 16×16 px proseduraalinen tekstuuriatlas, `NearestFilter`, ei sumeutta |
| A2 | Lämmin **kultainen iltavalo**, matala aurinko, pitkät pehmeät varjot | Suunnattu aurinkovalo noin 25° korkeudella, väri `#FFD9A0`, PCF soft shadows, hemisphere-valo sininen/vihreä |
| A3 | **Hehkuvat** kohteet: lyhdyt, ikkunat, MiniBox-kuutio ja violetti portaali | Emissiiviset materiaalit ja bloom (`luminanceThreshold` noin 0,85) |
| A4 | **Ilmaperspektiivi:** kaukaiset vuoret ja saaret haalistuvat siniseen | `fog` (exp2), sävy taivaan horisonttiväristä |
| A5 | Saaren reunasta näkyy multa- ja kivikerros, ja saari **leijuu** | Generaattori kaventaa saaren pohjan, ja alapinnassa roikkuu kivipikseleitä |
| A6 | Taustalla: leijuvat saaret, linna vuorella, vesiputous, tuulimylly, kuumailmapallo, laiva ja pilvet | Saarikohtaiset maamerkkirakenteet ja taustakerros (kaukaiset LOD-saaret) |
| A7 | Ilmassa leijuu **värikkäitä kuutioita** | `FloatingCubes`: hidas pyöriminen ja keinunta, osa kerättäviä MiniBoxeja |
| A8 | Hahmot: kuutiopää, isot silmät, pikselikasvo, piikkitukka ja reppu | Voksel-hahmot, kasvot pikselitekstuurina (ilmeet tekstuurin vaihtona) |
| A9 | Kaveri (koira) on kuutioeläin, jolla on punainen kaulapanta | BoxPet-voksel-pohjat eri vartalotyypeille ja tarvikkeet (asusteet) |
| A10 | Kamera on matalalla kolmannen persoonan kulmassa, ja horisontti näkyy | Perspektiivikamera, FOV 40, kallistus 20–35°, seuraa pelaajaa |
| A11 | Kukat ovat ristitasoja (pikselisprite), ja aidat ja lyhtypylväät on tehty palikoista | Ristitasomesh kasveille, vokselimallit propseille |
| A12 | Logossa on paksut 3D-kirjaimet, "Box" on kultainen ja "O" on kuutio, alla puukyltti "Maailma" | `Logo`-komponentti: SVG ja CSS (paksut ääriviivat, kerrosvarjo, kultagradientti) |

**Värikartta (art bible):**

- **Taivas:** zeniitti `#3E8EF0`, horisontti `#BFE3FF` ja auringon puoli `#FFC98A`.
- **Ruoho:** `#6CC644`, varjossa `#3F8F2E`.
- **Multa ja ruohon reuna:** `#8B5A2B` ja `#6B4220`.
- **Lankku:** `#B9814A`, sauma `#8A5A2E`.
- **Kivi:** `#9AA0A6` ja `#6E747A`.
- **Vesi:** `#3FA9F5`, matala `#7FD3FF`.
- **MiniBox:** `#FFD23F`, hehku `#FFB800`, kasvo `#7A4B00`.
- **Portaali:** `#A64DFF`.
- **Lyhty:** `#FFB347`.
- **UI-puu:** `#A0612E`, reuna `#5E3516`.
- **UI-teksti:** `#2B1B0E` tai valkoinen paksulla ääriviivalla.

**Turvallisuus- ja selkeysperiaatteet säilyvät** (visiodokumentista):

- Ei pelottavaa ja ei menetyksiä.
- Väri ei kanna merkitystä yksin.
- Hahmojen kasvot eivät peity.
- Isot kosketusalueet (vähintään 56 px).

Visiodokumentin osio "Visuaalinen suunta" päivitetään tehtävässä V0.2.

---

## 3. Tekninen arkkitehtuuri

```
src/core/voxel/            ← puhdas TypeScript, ei three.js:ää, 100 % testattu
  blocks.ts                palikkarekisteri (id, nimi, atlas-tilet, kiinteä, läpinäkyvä, hehku, asetettava)
  world.ts                 VoxelWorld: chunkit 16×16×32, get/set, rajat, versionumero per chunk
  generate.ts              deterministinen saarigeneraattori (seed + muoto + maamerkit + polut)
  structures.ts            rakenteet palikkalistoina (talo, puu, linna, tuulimylly, silta…)
  edits.ts                 pelaajan muutokset base-maailmaan nähden; tallennuksen koodaus ja purku
  raycast.ts               DDA-säteenheitto → osuttu palikka ja pinnan normaali
  walk.ts                  seisontakorkeudet ja A* portaittain (nousu ≤ 1, pudotus ≤ 3)
  mesher.ts                näkyvät pinnat, AO ja atlas-UV:t → MeshData (typed arrayt)
  blueprints.ts            rakennusohjeet: kohdepalikat, edistyminen, valmis-tarkistus
  minibox.ts               MiniBox-talous: aseta, pura, kerää (puhtaat funktiot)

src/game/voxel/            ← renderöinti
  atlas.ts                 proseduraalinen 16 px -tekstuuriatlas canvasiin (NearestFilter)
  ChunkMeshes.tsx          yksi mesh per chunk, uudelleenrakennus chunkin versionumeron muuttuessa
  Water.tsx                läpikuultava vesi, aaltoileva UV, vesiputouspartikkelit
  VoxelModel.tsx           pienet vokselimallit (hahmot, propsit) yhdeksi geometriaksi, välimuisti
  faces.ts                 pikselikasvot (ilmeet ja räpytys) CanvasTexture-tekstuureina
  BuildController.tsx      napautus → aseta tai pura, haamupalikka, korostus
  Sky.tsx                  gradienttitaivas, aurinko, vokselipilvet, kaukaiset saaret
  Post.tsx                 bloom, vinjetti, laatutasot
  quality.ts               laatutaso (low/med/high): dpr, varjot, bloom, näköetäisyys

src/game/scenes/
  IslandScene.tsx          korvaa VillageScenen ja AreaScenen (sama kohtaus, eri saari)
  BattleScene.tsx          areena leijuvalle vokselisaarelle (logiikka ennallaan)
  CareScene.tsx            vokselihuone (logiikka ennallaan)
  TitleScene.tsx           avainkuvan dioraama otsikkoruutuun
```

**Keskeiset päätökset ja perustelut**

1. **Saaret ovat pieniä, enintään 64×64×32 palikkaa.** Ne mahtuvat 16 chunkiin, joten meshaus onnistuu pääsäikeessä alle 30 ms:ssa. Web Worker lisätään vasta, jos profilointi sitä vaatii (V9).
2. **Peli tallentaa vain muutokset, ei koko maailmaa.** Generaattori on deterministinen, joten tallennukseen riittää `edits` (palikka avaimittain). Tallennus pysyy pienenä (enintään 30 000 muutosta per saari, noin 300 kt pahimmassa tapauksessa).
3. **Logiikka pysyy ruutupohjaisena.** Taistelija-, villi-, arkku- ja porttientiteetit säilyttävät `at: [x, y]` -koordinaatit. Korkeus haetaan `walk.surfaceY(x, z)`:llä, joten nykyinen sisältö-JSON toimii pienin lisäyksin.
4. **Säteenheitto tehdään omalla DDA:lla, ei three.js:n raycasterilla**, joten palikan valinta on tarkka, nopea ja testattava. Three.js:n raycasteria käytetään edelleen hahmojen ja entiteettien napautuksiin `userData.kind`-kentän avulla.
5. **Komponenttien rajapinnat pysyvät:** `PetModel({species, cosmetics, expression, legPhase, glow, still})` ja `TrainerModel({look, outfit, legPhase})`. HUD, muotokuvat (`portraits.tsx`) ja Showcase toimivat ilman muutoksia.
6. **Tallennus v4** ja migraatio v3 → v4: lemmikit, kolikot, merkit ja asut säilyvät. Vanha kylä korvataan valmiilla kotisaarella, ja pelaaja saa **MiniBox-hyvityksen**: 40 + 20 × rakennusten tasojen summa.

---

## 4. Vaiheet ja tehtävät

Arviot ovat yhden kehittäjän päiviä. Jokainen vaihe päättyy esikatseludeployhin haarasta `minicraft`. **Tuotantoon (main) yhdistetään vasta V4:n jälkeen**, kun pelattava ydin on valmis. Siihen asti nykyinen peli pysyy tuotannossa.

---

### V0 – Valmistelu (0,5 pv)

**V0.1 Haara ja referenssi**
- `git checkout -b minicraft`
- Referenssikuva on jo tallennettu: `docs/reference/minibox-maailma-key-art.jpg`.
- Commit: `chore: add MiniBox Maailma key art reference`.

**V0.2 Päivitä visiodokumentti**
- Muokkaa tiedostoa `docs/plans/2026-12-04-boxpet-visio-ja-visuaalinen-identiteetti.md`:
  - Vaihda "Taiteellinen ajatus", "Muotokieli ja materiaalit", "Värit" sekä "Valo ja kamera" osion 2 mukaisiksi.
  - Lisää MiniBox-kuution kuvaus.
- Lisää dokumentti versionhallintaan (nyt se on versionhallinnan ulkopuolella).

**V0.3 Riippuvuus**
- `npm i @react-three/postprocessing@^3`
- Tarkista, että `npx tsc --noEmit` ja `npm run build` menevät läpi (kehityspalvelin sammutettuna ja `.next` poistettuna).

---

### V1 – Voksel-ydin, puhdas ja testattu (2 pv)

Kaikki testit tulevat kansioon `tests/core/voxel/*.test.ts`. Jokaisessa tehtävässä noudatetaan TDD:tä: kirjoita testi, aja se (punainen), toteuta, aja uudelleen (vihreä) ja commitoi.

**V1.1 `src/core/voxel/blocks.ts` – palikkarekisteri**

```ts
export const AIR = 0;
export type BlockId = number;
export type Face = "top" | "side" | "bottom";

export type BlockDef = {
  id: BlockId;
  key: string;
  name: string;                       // näytetään lapselle: "Ruoho", "Lankku"…
  tiles: Record<Face, number>;        // atlas-indeksit
  solid: boolean;                     // törmäys ja kävely
  transparent?: boolean;              // lasi, lehdet, vesi: ei piilota naapurin pintaa
  glow?: string;                      // emissiivinen väri (lyhty, MiniBox, portaali)
  placeable: boolean;                 // näkyy pikapalkissa
  unlock?: string;                    // merkki tai saari, joka avaa materiaalin
};

export const BLOCKS: BlockDef[] = [/* 0 air, 1 grass, 2 dirt, 3 stone, 4 sand, 5 planks, 6 log,
  7 leaves, 8 glass, 9 brick, 10 cobble, 11–18 villa (8 väriä), 19 lantern, 20 water, 21 minibox, 22 portal */];
export const blockByKey = (key: string) => BLOCKS.find((b) => b.key === key)!;
export const isOpaque = (id: BlockId) => id !== AIR && !BLOCKS[id].transparent;
```

- **Testit:**
  - id:t ovat yksilöllisiä ja vastaavat taulukon indeksiä.
  - Jokaisella asetettavalla palikalla on nimi.
  - `isOpaque(AIR) === false` ja `isOpaque(glass) === false`.

**V1.2 `src/core/voxel/world.ts` – chunk-maailma**

```ts
export const CHUNK = 16;
export const HEIGHT = 32;

export class VoxelWorld {
  readonly chunks = new Map<string, Uint8Array>();
  readonly versions = new Map<string, number>();
  constructor(readonly sizeX: number, readonly sizeZ: number) {}

  static chunkKey(cx: number, cz: number) { return `${cx},${cz}`; }
  inBounds(x: number, y: number, z: number) {
    return x >= 0 && z >= 0 && y >= 0 && x < this.sizeX && z < this.sizeZ && y < HEIGHT;
  }
  get(x: number, y: number, z: number): number {
    if (!this.inBounds(x, y, z)) return 0;
    const c = this.chunks.get(VoxelWorld.chunkKey(x >> 4, z >> 4));
    return c ? c[((y * CHUNK) + (z & 15)) * CHUNK + (x & 15)] : 0;
  }
  set(x: number, y: number, z: number, id: number) {
    if (!this.inBounds(x, y, z)) return false;
    const k = VoxelWorld.chunkKey(x >> 4, z >> 4);
    let c = this.chunks.get(k);
    if (!c) { c = new Uint8Array(CHUNK * CHUNK * HEIGHT); this.chunks.set(k, c); }
    c[((y * CHUNK) + (z & 15)) * CHUNK + (x & 15)] = id;
    this.bump(k);
    // reunapalikka: naapurichunkin näkyvät pinnat muuttuvat myös
    if ((x & 15) === 0) this.bump(VoxelWorld.chunkKey((x >> 4) - 1, z >> 4));
    if ((x & 15) === 15) this.bump(VoxelWorld.chunkKey((x >> 4) + 1, z >> 4));
    if ((z & 15) === 0) this.bump(VoxelWorld.chunkKey(x >> 4, (z >> 4) - 1));
    if ((z & 15) === 15) this.bump(VoxelWorld.chunkKey(x >> 4, (z >> 4) + 1));
    return true;
  }
  private bump(k: string) { this.versions.set(k, (this.versions.get(k) ?? 0) + 1); }
}
```

- **Testit:**
  - get palauttaa setin arvon.
  - Rajojen ulkopuolella get palauttaa 0 ja set palauttaa `false`.
  - Chunkin reunapalikan asettaminen kasvattaa myös naapurichunkin versionumeroa.

**V1.3 `src/core/voxel/mesher.ts` – näkyvät pinnat, AO ja UV**

- Funktio `meshChunk(world, cx, cz, atlasCols): MeshData`, jossa `MeshData = { positions, normals, uvs, colors, indices }` (typed arrayt).
- Pinta piirretään vain, jos naapuri ei ole läpinäkymätön (`!isOpaque(n)`). Lisäksi läpinäkyvä palikka ei piirrä pintaa saman lajin naapuria vasten (lasi ja vesi).
- Kulmakohtainen ambient occlusion lasketaan klassisella kaavalla `ao = side1 && side2 ? 0 : 3 - (side1 + side2 + corner)` ja tallennetaan värikanavaan (0,55–1,0).
- Quad käännetään AO-anisotropian mukaan (`a00 + a11 > a01 + a10`).
- Palikkakohtainen sävyvaihtelu `±4 %` hashilla `(x*73856093 ^ y*19349663 ^ z*83492791)`, jolloin pinnat eivät näytä tasaisilta (A1).
- Läpinäkyvät palikat tulevat erilliseen `MeshData`-pakettiin (`opaque` / `transparent`), jotta piirtojärjestys on oikea.
- **Testit:**
  - Yksi palikka → 6 pintaa (24 verteksiä ja 36 indeksiä).
  - Kaksi vierekkäistä → 10 pintaa.
  - 2×2×2-kuutio → 24 pintaa.
  - Lasipalikka kiinteän vieressä → kiinteän pinta piirretään.
  - Lattiapalikan AO-arvo seinän vieressä on alle 1.
  - Sävyvaihtelu on deterministinen.

**V1.4 `src/core/voxel/raycast.ts` – DDA**

```ts
export type Vec3 = [number, number, number];
export type RayHit = { pos: Vec3; normal: Vec3; block: number; distance: number };

export function raycast(get: (x: number, y: number, z: number) => number, origin: Vec3, dir: Vec3, maxDist = 40): RayHit | null {
  const pos: Vec3 = [Math.floor(origin[0]), Math.floor(origin[1]), Math.floor(origin[2])];
  const step = dir.map(Math.sign) as Vec3;
  const tDelta = dir.map((d) => (d === 0 ? Infinity : Math.abs(1 / d))) as Vec3;
  const tMax = [0, 1, 2].map((i) => {
    if (dir[i] === 0) return Infinity;
    const frac = origin[i] - Math.floor(origin[i]);
    return (dir[i] > 0 ? 1 - frac : frac) * tDelta[i];
  }) as Vec3;
  let normal: Vec3 = [0, 0, 0];
  let t = 0;
  while (t <= maxDist) {
    const block = get(pos[0], pos[1], pos[2]);
    if (block !== 0) return { pos: [...pos], normal, block, distance: t };
    const axis = tMax[0] < tMax[1] ? (tMax[0] < tMax[2] ? 0 : 2) : tMax[1] < tMax[2] ? 1 : 2;
    t = tMax[axis];
    tMax[axis] += tDelta[axis];
    pos[axis] += step[axis];
    normal = [0, 0, 0];
    normal[axis] = -step[axis];
  }
  return null;
}
```

- **Testit:**
  - Suora säde alas osuu lattiaan ja normaali on `[0, 1, 0]`.
  - Vino säde osuu oikeaan palikkaan.
  - Tyhjään maailmaan säde palauttaa `null`.
  - Origo palikan sisällä palauttaa sen palikan (normaali on `[0, 0, 0]`, ja kutsuja ohittaa tämän tapauksen).

**V1.5 `src/core/voxel/walk.ts` – kävely portaittain**

- `standY(world, x, z): number | null` on ylin kiinteä palikka + 1, kun sen yläpuolella on kaksi tyhjää. Vesi ei ole seisottava.
- `findPath(world, from, to, blocked)` on A* 4-suuntaisesti. Askel sallitaan, kun `dy ≤ 1` ylös ja `dy ≥ -3` alas. Hinta on 1 ja nousu maksaa +0,5 (mieluummin tasainen reitti).
- `nearestStandable(world, x, z)` palauttaa lähimmän seisottavan ruudun, kun napautus osuu veteen tai seinään.
- **Testit:**
  - Tasainen reitti onnistuu.
  - Kahden palikan seinää ei voi ylittää, mutta portaiden kautta pääsee.
  - Kolmen palikan pudotus sallitaan ja neljän ei.
  - `blocked`-ruudut (entiteetit) kierretään.

**V1.6 `src/core/voxel/edits.ts` – muutokset ja tallennus**

- `type Edits = Map<number, number>`, jossa avain on `x + z * 256 + y * 65536` ja arvo palikka-id (0 = purettu).
- `applyEdits(world, edits)`
- `encodeEdits(edits): string` on kompakti merkkijono (base36-tripletit). `decodeEdits(s)`.
- `recordEdit(edits, base, x, y, z, id)`: jos uusi arvo on sama kuin generoitu base, avain poistetaan, jolloin tallennus ei kasva turhaan.
- **Testit:**
  - encode → decode säilyttää muutokset.
  - Palikan asettaminen ja purku takaisin baseen tyhjentää muutokset.
  - Raja 30 000 muutosta.

**V1.7 `src/core/voxel/minibox.ts` – rakennustalous**

```ts
export type BuildResult = { ok: true; miniboxes: number } | { ok: false; reason: "empty" | "occupied" | "protected" | "locked" };
export function canPlace(...): BuildResult
export function place(state, world, edits, at, blockId): BuildResult   // −1 MiniBox
export function remove(state, world, edits, at): BuildResult            // +1 MiniBox
```

- Suojatut palikat (`protected`): portaalit, NPC-rakennukset, seikkailusaarten muut kuin rakennuspaikat, palikka pelaajan tai entiteetin kohdalla sekä maailman pohjakerros `y = 0`.
- **Testit:**
  - Asettaminen ilman MiniBoxeja palauttaa `empty`.
  - Asetus ja purku nollaavat saldon muutoksen.
  - Suojattua palikkaa ei voi purkaa.
  - Lukittua materiaalia ei voi asettaa.

**V1.8 `src/core/voxel/generate.ts` ja `structures.ts`**

- `generateIsland(def: IslandDef): VoxelWorld` toimii deterministisesti seedistä (oma `rng.ts` on jo olemassa).
- **Saaren muoto ja kerrokset:**
  - Muoto on kohinaa ja säteittäistä vaimennusta.
  - Pinta on ruohoa.
  - Alla on 2–3 kerrosta multaa ja sen alla kiveä.
  - Alapinta kapenee kartioksi (A5).
- **Polut ja vesi:**
  - Polut (`paths` nykyisestä JSONista) ovat hiekkaa ja tasaisia.
  - Vesi tulee `water`-alueisiin.
- **Pelialue ja reunat:**
  - Pelialue (nykyinen 24×24) on **korkeintaan yhden palikan korkeusvaihteluin**, jotta lapsen reitit pysyvät helppoina.
  - Reunoilla on mäkiä ja kallioita (3–8 palikkaa).
- **Rakenteet:** `structures.ts` sisältää rakenteet funktioina, jotka palauttavat `[dx, dy, dz, blockKey][]`:
  - `oakTree(h)`, `pine(h)`, `house()`, `windmill()`, `castleTower()`, `bridge(len)`, `portalFrame()`, `lampPost()` ja `fence(len)`.
- **Testit:**
  - Sama seed tuottaa saman tarkistussumman.
  - Pelialueen jokainen polkuruutu on seisottava.
  - Spawnista pääsee jokaiseen entiteettiin (`walk.findPath`), kun rakennuspaikat on täytetty.
  - Rakenteet eivät leikkaa polkuja.

**V1.9 `src/core/voxel/blueprints.ts` – rakennusohjeet**

- `type Blueprint = { id; name; emoji; origin: Vec3; blocks: [dx, dy, dz, blockKey][]; reward: { coins?; miniboxes?; unlock? } }`
- `progress(world, bp) → { placed, total, nextLayer }`: haamu näyttää vain alimman keskeneräisen kerroksen, jotta lapsi rakentaa alhaalta ylös.
- `isComplete(world, bp)`
- **Testit:**
  - Tyhjän rakennusohjeen edistyminen on 0.
  - Väärä materiaali ei lasku.
  - Valmis rakennusohje palauttaa `isComplete === true`.
  - `nextLayer` etenee kerroksittain.

**Vaiheen lopputulos:** noin 40 uutta testiä vihreänä. Commit: `feat(core): voxel engine core`.

---

### V2 – Renderöinti ja tunnelma (2 pv)

**V2.1 `src/game/voxel/atlas.ts`**
- Tekstuuriatlas piirretään canvasiin 8×4 tileä, 16 px kukin. Jokainen tile piirretään koodilla: pohjaväri, pikselikohina (siemen) ja yksityiskohdat:
  - ruohon reuna (vihreä yläreuna mullan päällä)
  - lankun saumat
  - kiven halkeamat
  - lasin kehys
  - lyhdyn ristikko
  - MiniBox-kasvo
  - portaalin pyörre
- `THREE.CanvasTexture`, `magFilter = minFilter = NearestFilter`, `generateMipmaps = false` ja `colorSpace = SRGBColorSpace`.
- **Tarkistus:** debug-näkymä `?debug=atlas` näyttää atlaksen suurennettuna.

**V2.2 `ChunkMeshes.tsx`**
- Komponentti lukee `VoxelWorld`-instanssin storen viitteestä (`useGameStore.getState().world`, ei reaktiivinen).
- `useFrame` vertaa chunkien versionumeroita ja rakentaa muuttuneet uudelleen (enintään kaksi chunkia per frame, jotta peli ei nyi).
- Materiaalit: `MeshStandardMaterial({ map: atlas, vertexColors: true, roughness: 0.9 })`. Läpinäkyville `transparent`, `depthWrite: false`.
- Emissiiviset palikat saavat erillisen `emissiveMap`-tekstuurin samasta atlaksesta, joten bloom poimii vain ne.

**V2.3 `Sky.tsx`, valot ja sumu**
- **Taivas:** iso pallo ja ShaderMaterial, jossa gradientti zeniitti → horisontti ja aurinkokiekko halolla (A2).
- **Valot** (`Lights`-komponentin uudelleenkirjoitus):
  - aurinko (`directionalLight`, varjokartta 2048 / laatutaso)
  - `hemisphereLight` (taivas `#BFE3FF` / maa `#6CC644`)
  - pieni täytevalo.
- **Sumu:** `fogExp2` horisontin sävyllä (A4). Saarikohtainen sävy tulee teemasta.
- **Pilvet:** vokselipilvet eli 6–10 litteää valkoista vokseliryhmää, jotka ajelehtivat hitaasti.

**V2.4 `Post.tsx` ja `quality.ts`**
- `EffectComposer`: `Bloom(mipmapBlur, intensity 0.8, threshold 0.85)`, `Vignette(0.35)` ja `ToneMapping(ACES)`.
- **Laatutasot:**
  - **low:** puhelin tai heikko GPU. dpr 1, ei bloomia, varjot 1024, näköetäisyys 60.
  - **med:** dpr 1,5, bloom, varjot 2048.
  - **high:** dpr 2, bloom, pehmeät varjot.
- Tunnistus: `navigator.hardwareConcurrency`, `deviceMemory` ja FPS-mittari ensimmäisen 3 sekunnin ajan. Taso laskee automaattisesti, jos FPS on alle 45. Asetus tallentuu.

**V2.5 Perspektiivikamera (`CameraRig` uusiksi)**
- `PerspectiveCamera` FOV 40. Seuraa pelaajaa pehmeästi: etäisyys 9–22 (nipistys ja rulla), kallistus 22–40°.
- **Yhden sormen veto:** kiertää kameraa pelaajan ympäri (yaw ja pieni pitch). Inertia säilyy.
- **Napautus** (alle 8 px liike) ohjataan joko `BuildControllerille` (rakennustila) tai kävelylle.
- `TapHit` laajenee: `{ entityId, kind, tile, voxel?: RayHit }`.
- Kamera ei saa mennä maan sisään: kamerasta pelaajaan heitetään DDA-säde, ja jos se osuu, kamera siirtyy lähemmäs.

**V2.6 Debug-kohtaus `?debug=voxel`**
- Tasainen 32×32-testisaari, kaikki palikat rivissä, aurinko ja bloom.
- **Hyväksyntä:** kuvakaappaus rinnakkain referenssin kanssa; kohdat A1, A2, A3 ja A4 täyttyvät.

---

### V3 – Kotisaari ja liikkuminen (2 pv)

**V3.1 Saarimääritykset**
- Uusi `content/game/islands/home.json` ja nykyisiin `areas/a*.json`-tiedostoihin lisäkenttä `island`:

```json
"island": { "seed": 1201, "radius": 30, "playOrigin": [20, 20], "baseY": 8, "theme": "leaf",
            "landmarks": [{ "type": "windmill", "at": [52, 14] }, { "type": "floatingIsle", "at": [-20, 40], "y": 22 }],
            "buildSites": [{ "id": "a1-bridge", "blueprint": "bridge5", "at": [11, 12], "dir": "x" }] }
```

- Ruutukoordinaatit `at: [x, y]` muunnetaan maailmaan: `wx = playOrigin.x + x` ja `wz = playOrigin.z + y`, ja korkeus tulee `standY`-funktiosta.
- `content.test.ts` saa testin, että jokaisen saaren jokainen entiteetti on seisottavalla palikalla.

**V3.2 `IslandScene.tsx`**
- Kohtaus korvaa `VillageScene`n ja `AreaScene`n:
  - `ChunkMeshes`, `Water`, `Sky`
  - entiteetit (nykyiset `Trainers`, `Chests`, `Wilds`, `Legend`, `Stall` ja `Gate` → portaali) siirretään `IslandScene`en
  - `PlayerWalker` ja `Butterflies`.
- `SceneId`: `"village"` muuttuu muotoon `"home"` ja `"area"` muotoon `"island"`. `GameCanvas`in switch päivitetään, ja exhaustive-tarkistus nappaa unohdukset.

**V3.3 `PlayerWalker` korkeuksilla**
- Reitti haetaan `walk.findPath`illa. Liike interpoloi y-koordinaatin. Nousussa on pieni hyppykaari (0,25 s), pudotuksessa painovoimakaari.
- Kaveri seuraa polkujälkeä kuten nyt, ja sen y tulee `standY`stä.

**V3.4 Store**
- `world: VoxelWorld | null` ja `islandId` ovat transienttia tilaa (ei persistoida). `edits` persistoidaan saarikohtaisesti.
- `enterIsland(id)` generoi maailman, ajaa `applyEdits`in ja asettaa spawnin.
- Generoitu base pidetään muistissa `recordEdit`-vertailua varten.

**Hyväksyntä:**
- Kotisaarella voi kävellä mäkiä ylös ja alas napauttamalla.
- Kamera kiertää ja zoomaa.
- Kaveri seuraa.
- 60 FPS MacBookilla ja vähintään 45 FPS keskitason puhelimella (Chrome DevTools, 4× CPU throttle).

---

### V4 – Rakentaminen (pelin sydän, 3 pv) → **tuotantojulkaisu**

**V4.1 Tila ja HUD**
- `mode: "explore" | "build"`. Iso **MiniBox-nappi** oikeassa alakulmassa: keltainen kuutio ja laskuri. Napautus vaihtaa rakennustilan päälle tai pois.
- **Pikapalkki** näkyy rakennustilassa alhaalla: 8 isoa materiaalipalaa (vähintään 56 px) ja "Lisää…"-arkki kaikille avatuille materiaaleille. Lisäksi työkalut:
  - 🧱 Aseta
  - 🔨 Pura
  - ↩️ Peru (10 viimeisintä)
- Nykyinen `CoinCounter` jää ylös, ja MiniBox-laskuri tulee sen viereen.

**V4.2 `BuildController.tsx`**
- **Osoitus:** hiiri tai sormen osoittama kohde. Kosketuksella haamu näkyy viimeisen napautuksen kohdalla kahden vaiheen vahvistuksella:
  1. Ensimmäinen napautus näyttää haamupalikan (puolihehkuva, materiaalin värinen).
  2. Toinen napautus samaan kohtaan asettaa palikan.
  - Valinnainen asetus "Pikarakennus" asettaa heti.
  - Tämä estää lapsen vahinkoasetukset kameraa kierrettäessä.
- **Aseta:** `hit.pos + hit.normal`. **Pura:** `hit.pos`.
- **Palaute:**
  - Asettaessa MiniBox lentää repusta kohteeseen (0,25 s), palikka "poksahtaa" (skaalaus 0 → 1,15 → 1), kipinät ja `playSfx("place")`.
  - Purkaessa palikka hajoaa 8 minikuutioksi, ja MiniBox lentää takaisin laskuriin.
- **Virhetilanteet:**
  - Kielletty kohde: haamu muuttuu punaiseksi ja ravistuu, ja näkyy ystävällinen vihje ("Tähän ei voi rakentaa – kokeile vieressä!").
  - MiniBoxit loppu: kuutio-ikoni pomppaa, ja vinkki kertoo, mistä niitä löytää.

**V4.3 Kerättävät MiniBoxit**
- `FloatingCubes`: saaren määrityksessä on `cubes: [x, y, z][]` (osa korkealla, jolloin kerääminen vaatii portaiden rakentamista; tämä on ydinpulma).
- **Keräys:** kun pelaaja on alle 1,2 yksikön päässä tai napauttaa vierestä, kuutio imeytyy (A7) ja saa `collect`-äänen. Tallennukseen merkitään `collectedCubes`.
- Arkut antavat 5–20 MiniBoxia. BoxPetit kaivavat satunnaisesti 1 MiniBoxin kävellessä (enintään 10 päivässä): "Nappihiiri löysi MiniBoxin!"

**V4.4 Tallennus v4 ja migraatio**
- `SaveV4 = Omit<SaveV3, "version" | "entities" | "fountain" | "currentArea"> & { version: 4; miniboxes: number; unlockedBlocks: string[]; islandEdits: Record<string, string>; collectedCubes: string[]; blueprintsDone: string[]; currentIsland: string; quality?: "low" | "med" | "high" }`
- `migrateV3(v3): SaveV4`:
  - Kaikki säilyy.
  - `miniboxes = 40 + 20 × Σ(entity.level ?? 1)` rakennuksista.
  - `currentIsland = "home"`.
  - Perusmateriaalit avataan.
- persist-avain on `boxpets-save-v4`, ja v3 luetaan migraatiota varten.
- **Testit:** `tests/core/save.test.ts`:
  - v3-tallennus muuntuu v4:ksi, ja lemmikit, kolikot ja merkit säilyvät.
  - Hyvitys lasketaan oikein.
  - Tyhjä tallennus on validi.

**V4.5 Kotisaaren aloitusrakennukset**
- Kotisaarella on valmiina kaksi rakennusta:
  - **MiniBox-talo:** lankku- ja hirsitalo, hehkuvat ikkunat ja savupiippu (kuten kuvassa).
  - **Portaali** seikkailusaarille.
- Rakennukset ovat suojattuja. Nykyiset toiminnot toimivat napauttamalla rakennusta:
  - Talon ovi avaa vaatekaapin ja hoitohuoneen.
  - Kauppakoju avaa kaupan.
  - Kirjapukki avaa kaverikirjan.
  - Portaali avaa maailmankartan.
  - Rakennukset ja koju ovat valmiita rakenteita, joilla on `userData.kind`.

**Hyväksyntä ja julkaisu:**
- Lapsi pystyy 2 minuutissa ilman ohjeita keräämään 5 MiniBoxia, rakentamaan portaat ja noutamaan korkealla leijuvan kuution.
- Tallennus säilyy sivun uudelleenlatauksen yli.
- Vanha v3-tallennus muuntuu ja lemmikit näkyvät.
- `tsc`, `lint`, `vitest` ja `build` menevät läpi. Esikatselu → selaintesti → yhdistetään mainiin → Vercelin tila on READY.

---

### V5 – Rakennusohjeet ja rakennuspaikat (1,5 pv)

**V5.1 Rakennusohjekirja (`BlueprintModal`)**
- Valmiita malleja kortteina: kuva on 3D-esikatselu samalla offscreen-tekniikalla kuin `portraits.tsx`. Tarjolla on myös pelaajan omia malleja.
- Aloitusmallit:
  - Pikkutalo (24 palikkaa)
  - Puu (10)
  - Torni (30)
  - Silta (5–9)
  - Kaverikoppi (16): lemmikin koti, josta saa ystävyysbonuksen
  - Lyhtypylväs (4)
  - Suihkulähde (20)
- Valittu malli sijoitetaan napauttamalla maata. Haamu näyttää vain seuraavan kerroksen, ja jokainen oikea palikka saa "pling"-äänen ja vihreän välähdyksen.
- **Valmistuminen:** konfetti, palkinto ja merkintä kirjaan ✅.

**V5.2 Rakennuspaikat seikkailusaarilla**
- Nykyiset `obstacle`-esteet (puu, kivi ja niin edelleen, jotka vaativat tietyn tyypin lemmikin) korvautuvat rakennuspaikoilla:
  - kuilu, johon rakennetaan silta
  - korkea kieleke, jolle rakennetaan portaat
  - virta, jonka yli rakennetaan.
- Rakennuspaikka näkyy hehkuvana keltaisena kehyksenä ja kylttinä "Rakenna silta! 🧱 5". Sen palikat ovat poikkeuksellisesti muokattavia, vaikka saari muuten on suojattu.
- **Kaverikyvyt** (vanhan esteen henki säilyy). Tämä on alustava versio: täydet taiat toteutetaan vaiheessa K4 GDD:n luvun 4.3 mukaisesti.
  - Kipinä-tyypin kaveri sulattaa jääpalikat.
  - Lehti-tyyppi kasvattaa köynnöstikkaat (ilmaiset portaat).
  - Kide-tyyppi jäädyttää veden kävelykelpoiseksi.
  - Kyky käynnistyy napauttamalla kohdetta, kun tiimissä on sopiva tyyppi. Muuten näkyy vinkki.
- **Testit:**
  - Jokaisen saaren reitti spawnista mestarille on avoin, kun rakennuspaikat on täytetty, ja suljettu ilman niitä (varmistaa, että pulma on olemassa ja ratkaistavissa).

---

### V6 – Hahmot vokseleiksi (2,5 pv)

**V6.1 `VoxelModel.tsx` ja `faces.ts`**
- Malli määritellään ohjelmallisesti `VoxelGrid`illä (sama mesher, oma pieni maailma, ilman atlasta: vain värit ja AO). Geometria tallennetaan välimuistiin avaimella.
- **Kasvot:** 8×8 px pikselitekstuuri kuutiopään etupinnalla, `NearestFilter`.
- Ilmeet ovat `open`, `happy`, `sleepy`, `dizzy` ja `blink`. Räpytys hoidetaan tekstuurinvaihdolla, kuten nyt animaatiolla.

**V6.2 Pelaaja (`TrainerModel`)**
- Kuvan mukainen hahmo:
  - kuutiopää (8×8×8 vokselia, skaala 1 vokseli = 0,07)
  - hiukset vokselikerroksina kampauksen mukaan (`short`, `long`, `curly`, `bun`, `spiky`)
  - vartalo 8×12×4 ja kädet ja jalat 4×12×4
  - **reppu**, jossa hehkuva MiniBox-taskuvalo.
- **Asut** (`outfit`) ovat värejä ja lisäpalikoita: hattu, paita, housut ja kengät. Nykyiset `cosmetics.json`-kohteet saavat `voxel`-kentän.
- Kävelyanimaatio: kädet ja jalat heiluvat (`legPhase`). Rakennustilassa oikeassa kädessä on MiniBox, ja asetus soittaa "heitto"-animaation.

**V6.3 BoxPetit (`PetModel`)**
- Rajapinta pysyy ennallaan. Vartalotyypit vokselipohjina:
  - `round`: kuutiopallo, kuten hiiri
  - `bean`: koira tai kettu, kuten kuvassa: vaakavartalo, iso pää ja 4 jalkaa
  - `bird`: pöllö: pysty vartalo ja siivet
  - `fish`: pullea ja evät
  - `long`: mato, segmentit
  - `blob`: sammakko tai sieni, matala ja leveä.
- Tarvikkeet (`ears`, `tail`, `back`) ovat pieniä vokselipaloja.
- Ydinkuutio hehkuu tyypin värillä rinnassa, kuten robottilelun ydin, ja kaulapanta on oletusasuste (kuvan koira).
- Hengitys, pään kallistus ja hyppy säilyvät nykyisestä `useFrame`-logiikasta. Ne siirretään vokseliryhmille.
- **Hyväksyntä:**
  - Kaikki 28 lajia renderöityvät (testi: `lookOf` + `buildPetVoxels` kaikille lajeille ei kaadu, ja vokselimäärä on 150–1500).
  - Siluetit erottuvat harmaasävyssä 64 px koossa (muotokuvatarkistus).

**V6.4 Muotokuvat ja Showcase**
- Toimivat ilman muutoksia. Tarkistetaan rajaus (pääpainotteinen) ja päivitetään valaistus kultaiseksi.

---

### V7 – Seikkailusaaret, maamerkit ja kohtaukset (3 pv)

**V7.1 Saaret a1–a5**

| Saari | Teema | Maamerkit (A6) | Uusi materiaali (mestarilta) |
|---|---|---|---|
| a1 Pehmeä polku | leaf | tuulimylly, kukkaniityt, leijuva minisaari | Lankku → Villa (värit) |
| a2 Kristallijärvi | lake | **vesiputous**, puusilta, **laiva**, lumpeet | Lasi |
| a3 Sienilaakso | mushroom | jättisienet, hehkusienet (bloom) | Hehkusieni-palikka |
| a4 Tuulikukkula | windy | **kuumailmapallo**, korkeat kalliot, tuulikellot | Pilvipalikka |
| a5 Sydänpuu | heart | **linna vuorella**, **violetti portaali**, jättipuu | Tiili ja kultapalikka |

- **Portit** (`Gate`) korvautuvat violetilla portaalikehyksellä. Lukittu portaali on himmeä ja kivinen, ja avautunut pyörteinen ja hehkuva.
- **Villit BoxPetit** liikkuvat korkeudet huomioiden (`standY`). Taistelun käynnistys pysyy ennallaan.

**V7.2 Taustakerros**
- **Kaukaiset leijuvat saaret** ovat matalan resoluution vokselimeshejä (2× isommat vokselit, 1 draw call per saari).
- Lisäksi:
  - pohjalla meri (iso vesitaso sumussa)
  - ilmassa leijuvat värikuutiot (A7)
  - kuumailmapallo kiertää hitaasti.

**V7.3 Taisteluareena**
- Pieni leijuva vokselisaari: ruohoareena, reunoilla lyhtypylväät ja taustalla saaren maamerkki.
- `BattleScene`n logiikka pysyy ennallaan, ja `Arena`-propsi korvataan.
- Kapselin nappaus tehdään MiniBox-kuutiolla: kapseli on keltainen kuutio, jolloin kuutioteema kantaa myös tässä.

**V7.4 Hoitohuone**
- Vokselihuone: lankkulattia, hirsiseinät, ikkuna, josta tulee kultainen valo, sänky ja ruokakuppi. Logiikka pysyy ennallaan.

**V7.5 Siivous**
- Poistetaan:
  - `VillageScene.tsx` ja `world/Board.tsx`
  - CoC-tilat: `placing`, `mode: "decorate"`, `fountain` ja rakennusten tasopäivitykset
  - vanhat `buildings.tsx`- ja `decor.tsx`-mallit, jotka korvautuvat rakenteilla
  - käyttämättömät testit.
- Koristelutila korvautuu rakentamisella, koska rakentaminen *on* koristelua.
- `rg`-tarkistus: ei viittauksia poistettuihin.

---

### V8 – Otsikkoruutu, logo ja UI (2 pv)

**V8.1 `Logo.tsx`**
- **"MiniBox"** paksulla Fredoka-fontilla (900):
  - valkoinen täyttö, tumma 6 px ääriviiva ja 3D-kerrosvarjo (`text-shadow`-pino)
  - "Box" on kultagradientilla, ja **"o" on SVG-kuutio**, jossa on nappikasvo
  - alla on **puukyltti "Maailma"**: lankkutekstuuri CSS-gradientilla ja naulat (A12).
- Sivun nimi on "MiniBox Maailma" (`layout.tsx`-metadata, `manifest`, `icon.svg` keltaiseksi kuutioksi).

**V8.2 `TitleScene.tsx` – avainkuva elävänä**
- Koko ruudun 3D-dioraama, joka vastaa kuvaa:
  - vasemmalla hirsitalo ja lyhty
  - keskellä pelaaja nostaa hehkuvaa MiniBoxia, ja kaveri istuu vieressä
  - oikealla vesiputous, linna ja portaali
  - taivaalla pallo ja leijuvat kuutiot.
- Kamera liikkuu hitaasti (parallaksi).
- **Pelaajan oma hahmo ja oma kaveri** näkyvät, jos tallennus on olemassa. Muuten näkyvät oletushahmo ja kipinäkettu.
- Logo ja napit ("Jatka seikkailua" ja "Uusi peli") ovat päällä: isot, puiset ja kultaiset.
- Uuden pelin luonti- ja aloituskaverinäkymät käyttävät samaa taustaa (sumennettuna) ja nykyistä Showcasea vokselimalleilla.

**V8.3 HUD-reskin**
- **Tailwind-teema:** värit osion 2 mukaan (`wood`, `woodDark`, `grass`, `gold`, `sky`, `ink`).
- **Paneelit ja napit:**
  - Paneelit (`Sheet`) saavat lankkureunuksen ja kermataustan.
  - Napit ovat "palikkanappeja": 4 px tumma ala- ja oikea reuna, painettaessa ne painuvat alas.
  - Pyöreys pienenee (`rounded-xl`), mutta pysyy lapsiystävällisenä.
- Ikonit pysyvät emojeina. MiniBox-ikoni on oma pieni SVG-kuutio.
- **Saavutettavuus:** kontrasti vähintään 4,5:1, kosketusalueet vähintään 56 px, `aria-label` kaikkiin ikoninappeihin.

---

### V9 – Suorituskyky, laatu ja julkaisu (1,5 pv)

**V9.1 Profilointi**
- Tavoitteet:
  - Keskitason Android: vähintään 45 FPS (low/med).
  - iPad: 60 FPS (med).
  - Desktop: 60 FPS (high).
- Kriteerit: draw callit alle 150 ja kolmiot alle 400 000.
- Tarvittaessa meshaus siirretään Web Workeriin (`mesher.ts` on puhdas, joten siirto on suoraviivainen) ja kaukaisille saarille lisätään LOD.

**V9.2 Bundle**
- three ja postprocessing ladataan vain pelin ja otsikon dynaamisissa importeissa.
- `PetPortrait` ei saa vetää three.js:ää ensilatauksen pakettiin: siirretään dynaamiseksi tai lazy-hookiksi.
- Tavoite: First Load JS alle 200 kt.

**V9.3 Visuaalinen hyväksyntä**
- Jokaisesta kohtauksesta otetaan kuvakaappaus: otsikko, koti, a1–a5, taistelu, hoito, rakennustila ja rakennusohje.
- Kuvat käydään läpi osion 2 tarkistuslistaa A1–A12 vasten, ja poikkeamat korjataan.

**V9.4 Pelitesti**
- Skriptattu selaintesti (CDP-apurit kuten aiemmin):
  - uusi peli → kerää 5 kuutiota → rakenna portaat → kerää korkea kuutio
  - rakennusohje valmiiksi → portaali → a1 → ottelu → nappaa → hoito → takaisin kotiin
  - lataa sivu uudelleen → kaikki tallessa.
- Migraatiotesti: oikea v3-tallennus (Seikkailija) muuntuu.

**V9.5 Julkaisu**
- `tsc`, `lint`, `vitest` ja `build` (kehityspalvelin sammutettuna ja `.next` poistettuna) → `main` → Vercelin tila on READY → tuotannon tarkistus.
- Versio v1.0 "MiniBox Maailma".

---

### K – Kaverijärjestelmät (GDD luku 4, yhteensä ~6 pv)

Nämä vaiheet tekevät BoxPeteistä pelin ytimen. Kaikki logiikka on puhdasta ja testattua koodia kansiossa `src/core/pets/`. Vaiheet ajetaan V6:n (vokselikaverit) jälkeen ja ennen V7:ää. Poikkeus on K1, joka voidaan tehdä heti V4:n jälkeen.

**K1 – Tyypit 4 → 8 ja sisältömalli (1 pv)**
- `ElementType` laajenee: `"kivi" | "tuuli" | "tahti" | "sateenkaari"`. `TYPE_LABEL` ja `typeMultiplier` päivitetään kahdeksi kehäksi (GDD 4.2).
  - Exhaustive-switchit paljastavat kaikki käsiteltävät kohdat.
- `SpeciesDef`: `type` → `types: ElementType[]` sekä uudet kentät `magic`, `habitat`, `favorites`, `personalityPool`, `activeTime`, `voxel` ja `voice` (GDD 21.2).
  - Migraatioskripti `scripts/migrate-species.mjs` muuntaa nykyisen `species.json`in.
- `Pet` saa uudet kentät: `personality`, `variant`, `magicLevel`, `trainedStats`, `homeNest`, `wishes` ja `metAt`. Save v4 -migraatio täyttää oletukset: persoonallisuus arvotaan uid-seedillä ja `variant` on `normal`.
- **Testit:**
  - Tyyppien kerroin: kehät 1,5× / 0,67×, neutraali 1×.
  - Kaksoistyyppien kertoimet kerrotaan.
  - Kaikilla lajeilla on uudet kentät (`content.test.ts`).
  - Migraatio säilyttää vanhat kaverit.

**K2 – `core/pets/ai.ts` ja `PetActor` (1,5 pv)**
- Puhdas tilakone `step(state, input, dt) → state`:
  - Tilat: `idle`, `wander`, `sleep`, `play`, `eat`, `hide`, `curious`, `shy`, `follow`, `goNest`, `celebrate` ja `doMagic`.
  - Syöte: pelaajan etäisyys ja nopeus, vuorokausi, tarpeet, luonne, lähimmät kohteet (pesä, ruoka, toinen kaveri) ja satunnaisuus (seedattu).
- `src/game/pets/PetActor.tsx` muuntaa tilan animaatioksi ja liikkeeksi `walk.findPath`illa ja asettaa ilmeen (`expression`).
  - Kotisaarella elää enintään 20 kaveria. Kaukana olevat kaverit siirtyvät LOD-tilaan: staattinen malli ja harvempi päivitys.
- **Testit:**
  - Ujo kaveri piiloutuu, kun pelaaja juoksee lähellä.
  - Yöllä kaveri hakeutuu pesälle.
  - Uninen luonne nukkuu useammin (tilastollinen testi seedillä).
  - `follow` pysyy enintään 3 palikan päässä.

**K3 – Ystävystyminen (`befriend.ts`) ja uusi kohtaamis-UI (1 pv)**
- Luottamusmalli:
  - herkku: suosikki +35, muu +10
  - silitys +15 (kun luottamus on vähintään 50)
  - leikkiottelun voitto +40, häviö +15.
- Kutsu on mahdollinen, kun luottamus on vähintään 60. Onnistuminen määräytyy ajoituksesta ja luottamuksesta, ja kolmas yritys onnistuu aina.
  - Nykyinen kapselin ajoitusminipeli käytetään uudelleen, ja kapselin malli vaihtuu MiniBoxiksi.
- `EncounterSheet`: isot kuvanapit 🍓 / ⚔️ / 🤚 / 🧊 ja luottamusmittari sydämenä, joka täyttyy.
- Vanhempien asetus "ottelut pois" piilottaa ⚔️-napin.
- **Testit:**
  - Armomekaniikka toimii.
  - Epäonnistunut kutsu palauttaa MiniBoxin.
  - Suosikkiherkku vaikuttaa enemmän kuin muut.
  - Ottelut-pois-asetuksella ystävystyminen on silti mahdollista.

**K4 – Taiat (`magic.ts`, `MagicFx`) (1,5 pv)**
- `type MagicTarget = { kind: "ice" | "lantern" | "sapling" | "water" | "gap" | "broken" | "stone" | "mill" | …; at: Vec3 }`
- `castMagic(world, target, petType, level) → { edits: [Vec3, BlockId][]; fx: FxId } | { error: "needType"; type }`
- Taikakohteet merkitään generoinnissa ja rakennuspaikoissa (`magicTargets` saaren JSONissa). Pelaajan rakentamat jää- ja lyhtypalikat ovat automaattisesti kohteita.
- Kaveri juoksee kohteeseen (`doMagic`), sitten tulee animaatio, efekti ja palikkamuutokset `edits`iin.
- Taikapalikat avautuvat ensimmäisestä tietyn tyypin kaverista (`unlockedBlocks`).
- **Testit:**
  - Jokaiselle tyypille ja tasolle on vähintään yksi testi.
  - Väärä tyyppi palauttaa `needType`.
  - Tähtisilta on väliaikainen: se palautuu 60 sekunnin jälkeen `time`-syötteellä.

**K5 – Elinympäristöt ja vierailijat (`habitat.ts`, `spawn.ts`) (1 pv)**
- Pesäkuutio on oma palikka. Jokaiselle pesälle lasketaan `habitatScore(world, nest, req)` 5 sekunnin välein (vain muuttuneet chunkit).
- `spawn.ts` arpoo seedillä vierailijat: täyttyneet vaatimukset × vuorokausi × sää. Kotisaarella voi olla enintään 3 odottavaa vierailijaa, ja ne tulevat myös offline-aikana (katto).
- Kaverikirjan elinympäristönäkymä: vaatimukset kuvina, ja täyttyneet näkyvät vihreinä (GDD 4.9).
- **Testit:**
  - Vaatimus täyttyy tarkalleen oikealla palikkamäärällä säteen sisällä.
  - Yökaveri ei vieraile päivällä.
  - Offline-katto toimii.
  - Jokaisen lajin elinympäristö on täytettävissä viimeistään luvun 5 avaamilla palikoilla (sisältötesti).

**K6 – Toiveet, työt ja treeniradat (`wishes.ts`, `work.ts`, `training.ts`) (1,5 pv)**
- Toiveet: enintään 1 aktiivinen per kaveri. Generointi luonteen ja suosikkien pohjalta, ja tarkistus tapahtumista. Ajatuskupla näkyy kaverin yllä.
- Työt: pesällä asuva kaveri tuottaa 2 MiniBoxia tunnissa, katto 30 vuorokaudessa. "Kaverit löysivät…"-yhteenveto näytetään paluussa.
- Treeniradat:
  - Treenipalikat (este, rengas, tunneli ja maali) ovat omia palikoitaan.
  - `evaluateCourse(world, start)` etsii radan maalipalikkaan saakka ja pisteyttää sen pituuden ja vaihtelevuuden mukaan.
  - Ajossa kaveri juoksee radan, ja napautusrytmi antaa kertoimen. Tulos annetaan kokemuksena ja `trainedStats`-arvoina (katto per laji).
- **Testit:**
  - Toive täyttyy oikeasta tapahtumasta.
  - Työn katto pätee offline-aikana.
  - Rata ilman maalia ei ole kelvollinen.
  - Pidempi ja vaihtelevampi rata tuottaa enemmän kokemusta.
  - Päiväkatto pätee.

**K-vaiheiden hyväksyntä (lapsitesti):**
- Lapsi rakentaa lammen, jotta sammakko tulee, ilman aikuisen apua (kaverikirjan vihjeestä).
- Lapsi käyttää taikaa rakennuspaikassa ja mainitsee kaverin nimeltä.

### T – Tarina, aika ja kiillotus (GDD luvut 3, 6.3–6.4, 11–14, ~5 pv)

- **T1 `core/story.ts`:** luvut, liput ja tavoitepallon prioriteetti (GDD 10.4). Repliikit tiedostoon `content/game/lines.fi.json`, ja ääniohjeiden TTS-esigenerointi skriptillä `scripts/gen-voice.mjs`.
- **T2 `core/time.ts`:** 20 minuutin vuorokausi ja seedattu sää. Taivas, valo ja sumu interpoloidaan aikaan. Yöllä lyhdyt ja tähtipalikat hehkuvat, ja käytössä on bloom-esiasetus.
- **T3 Saaren herääminen:** värikylläisyys `uSaturation` välillä 0,15–1 chunk-materiaalissa sekä "väriaalto"-animaatio pelaajan ympäriltä, kun mittari nousee.
- **T4 FTUE-käsikirjoitus** (GDD 11) skriptattuna `story.ts`-lipuilla, ja jokainen vaihe on ohitettavissa.
- **T5 Vanhempien alue** (GDD 13.2): laskuportti, asetukset, peliaikamuistutus, viikon yhteenveto ja tallennuksen vienti ja tuonti JSON-tiedostona.
- **T6 Saavutettavuus** (GDD 14): tekstikoko, vähennetty liike, ajoituspelien helppo-tila ja pitkä painallus lukee ääneen.
- **T7 Unelmaportti (kevyt):** `generateIsland` päivän seedillä, satunnaisbiomi, 5–10 MiniBoxia, 2–4 kaveria ja yksi rakennuspaikka.
- **T8 Luku 6 (Sumu):** pastellisumusaari, finaalin rakennusohje "Sumun koti" ja Sumu ystävystyy.

---

## 5. Aikataulu ja virstanpylväät

**Toteutusjärjestys GDD:n roadmapin mukaan:**

| Versio (GDD 17) | Tämän dokumentin vaiheet |
|---|---|
| v0.6 Näyttää kuvalta | V0, V1, V2 |
| v0.7 Minicraft → tuotantoon | V3, V4 |
| v0.8 Kuutiokaverit | V6, K1, K2 |
| v0.9 Taiat | K3, K4, K5 |
| v0.10 Saaret | V5, V7, T1, T3 |
| v0.11 Satu valmis | K6, T7, T8 |
| v0.12 Kiillotus | V8, T2, T4, T5, T6 |
| v1.0 | V9 |

Alla oleva taulukko on alkuperäinen karkea jako ilman K- ja T-vaiheita. Kokonaisarvio K- ja T-vaiheiden kanssa on noin 12 viikkoa (GDD 17).

| Virstanpylväs | Vaiheet | Kesto | Pelaaja näkee |
|---|---|---|---|
| **M1 Näyttää kuvalta** | V0–V2 | ~4,5 pv | Debug-saari kuvan tunnelmalla (esikatselu) |
| **M2 Minicraft toimii** | V3–V4 | ~5 pv | Kotisaari: kävele, kerää ja rakenna, tallennus **→ tuotantoon** |
| **M3 Rakentamisen ilo** | V5 | ~1,5 pv | Rakennusohjeet ja rakennuspaikkapulmat |
| **M4 Kuutiokaverit** | V6 | ~2,5 pv | Pelaaja ja 28 BoxPetiä vokseleina |
| **M5 Koko maailma** | V7–V8 | ~5 pv | 5 seikkailusaarta, maamerkit, otsikkodioraama ja uusi UI |
| **M6 Valmis** | V9 | ~1,5 pv | Sujuva mobiilissa, v1.0 |

**Yhteensä noin 20 työpäivää.** Järjestys on valittu niin, että riskialttein osa (moottori, kamera, rakentaminen mobiilissa) varmistetaan ensin. Tuotantoon päästään jo M2:ssa.

---

## 6. Riskit ja vastatoimet

| Riski | Vastatoimi |
|---|---|
| Mobiilin suorituskyky (varjot, bloom, perspektiivi) | Laatutasot V2.4, pienet saaret ja chunk-rajattu uudelleenmeshaus. Worker on varasuunnitelma |
| Lapsi asettaa palikoita vahingossa kameraa kääntäessään | Kaksivaiheinen asetus (haamu → vahvistus), peru-nappi ja 8 px liikeraja napautukselle |
| Lapsi jumittaa itsensä (rakentaa itsensä umpeen) | Pelaajan kohdalle ei voi rakentaa. "Kotiin"-nappi teleporttaa aina spawnille |
| Tallennus kasvaa liian suureksi | Vain muutokset tallennetaan, muutos takaisin baseen poistaa merkinnän, 30 000 muutoksen raja ja varoitus 80 %:ssa |
| Vanha tallennus hajoaa | Migraatiotestit oikealla v3-datalla, ja v3-avain säilytetään varmuuskopiona |
| Tyylikonflikti robottilelu vs. voksel | Robottilelu elää yksityiskohdissa (ydinkuutio, nappisilmät, ruuvipikselit), ja muoto on voksel |
| Minecraft-samankaltaisuus (tavaramerkki) | Omat tekstuurit, oma nimi ja hahmot, ei "craft"-sanaa tuotteessa, keltainen MiniBox brändin keskiössä |
| Laajuus venyy | Virstanpylväät ovat itsenäisesti julkaistavia. V5–V8 voi järjestää uudelleen palautteen mukaan |

---

## 7. Avoimet kysymykset (oletus valittu, voidaan muuttaa)

GDD:n luku 20 on ensisijainen. Alla olevat ovat toteutuksen näkökulmasta.

1. **Jäävätkö ottelut ja nappaaminen?** Oletus: **kyllä**, sellaisinaan. Ne antavat kaverit ja materiaalit. Jos rakentaminen vie huomion, ottelut voidaan myöhemmin keventää leikkimielisiksi "kisoiksi".
2. **Saako seikkailusaaria muokata vapaasti?** Oletus: **vain rakennuspaikoilla**. Näin pulmat ja reitit eivät hajoa. Kotisaari on täysin vapaa.
3. **Kerätäänkö materiaaleja vai avataanko ne?** Oletus: **avataan**. MiniBox muuttuu mihin tahansa avattuun materiaaliin, joten lapselle on vain yksi resurssi.
4. **Moninpeli tai kotisaaren jakaminen?** Ei v1:ssä. `encodeEdits` mahdollistaa myöhemmin "jaa saaresi koodina" -ominaisuuden.
5. **Opetussisältö?** Ei v1:ssä. Rakennusohjeet ovat luonteva paikka myöhemmälle laskemiselle ja hahmottamiselle ("Montako palikkaa tarvitaan?").

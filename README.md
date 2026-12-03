# MiniBox World

Hauska oppimisseikkailu 6–9-vuotiaille: MiniBox-koti, robottieläinkaani ja Gabby-tyylinen askartelumetsä. Ei kilpailua — oppiminen on pelimekaniikkaa.

## Live

- Peli: https://boxpet.vercel.app
- Repo: https://github.com/Nougat3/BoxPet

## Proto (v0.4) — 3D-kylä

- React Three Fiber, isometrinen ortokamera: raahaa (inertia), nipistys/rulla-zoom, napautus
- Robotti kävelee A*-reitinhaulla, idle-vaeltelu, perhoset, savu, efektit ja syntetisoidut äänet
- Kylä: MiniBox-talo, Robottitalli, Pukimo, Kokoelmamuseo, Seikkailuportti, Energiakaivo
- Energiakiteet tulevat vain oppimisesta (kaivo kerätään napauttamalla) → rakennusten päivitykset
- Koristelutila: osta napeilla, sijoita/siirrä/poista ruudukolla, validointi
- Elämän metsä 3D-scenenä: asemat avautuvat järjestyksessä, uusinta antaa harjoitusenergiaa
- Ei ajastimia, ei hyökkäyksiä, ei pelin sisäistä rahaa; tallennus localStorageen
- Sisältö JSON-muodossa: `content/worlds/`, `content/village/`
- Mallit on rakennettu koodissa (`src/game/models/`) — kaupalliseen julkaisuun tilattu taide

## Kehitys

```bash
npm install
npm run dev
```

## Dokumentit

- [Tuoterunko & suunnitelma v0.3](docs/plans/2026-12-03-minibox-world-suunnitelma.md)
- [CoC-tyylinen kylä: suunnittelu](docs/plans/2026-12-03-coc-style-village-design.md)

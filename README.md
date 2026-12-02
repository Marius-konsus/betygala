# Betygalos investicijų apskaita

UAB „Gražmanta“ (Betygalos projektas) akcininkų investicijų, tarpusavio įsipareigojimų ir finansavimo poreikio apskaita.
Akcininkai: Jonas Staikūnas (50 %) ir UAB „Konsauditas“ (50 %; Rolandas Mištautas 70 %, Marius Vaškas 30 %).

## Failai

| Failas | Kas tai |
|---|---|
| `index.html` | Apskaitos puslapis (faktas, planas, balansai, pardavimo scenarijai) |
| `rinka.html` | Sklypų rinkos vertės analizė |
| `local-db.js` | Vietinė duomenų saugykla (naršyklės atmintis), kai puslapis veikia ne Claude aplinkoje |
| `data/duomenys.json` | Duomenų kopija, eksportuota 2026-12-02 |
| `assets/ikona.png` | Ikona (1024×1024) |

## ⚠️ Prieš keliant į GitHub

Duomenyse yra asmenų vardai, paskolos, sumos ir sutarčių informacija.

- Kurkite **privačią** repozitoriją.
- **GitHub Pages iš privačios repozitorijos** veikia tik su mokamu GitHub planu (Pro, Team, Enterprise). Nemokamame plane Pages puslapis būtų **viešas internete**.
- Jei reikia viešo puslapio, nekelkite `data/duomenys.json` (ištrinkite jį arba įrašykite į `.gitignore`). Duomenis tada įkelkite mygtuku „Importuoti JSON“.

## Kaip paleisti

**GitHub Pages:** repozitorijoje atidarykite *Settings → Pages → Build and deployment → Deploy from a branch*, pasirinkite `main` ir `/ (root)`. Po minutės puslapis bus adresu `https://<vartotojas>.github.io/<repozitorija>/`.

**Kompiuteryje:** aplanke paleiskite `python3 -m http.server` ir atidarykite <http://localhost:8000>. Atidarius `index.html` tiesiai iš disko, naršyklė neleidžia nuskaityti `data/duomenys.json`. Tada duomenis įkelkite mygtuku „Importuoti JSON“.

## Kaip veikia duomenys ne Claude aplinkoje

- Pirmą kartą atidarius, duomenys užkraunami iš `data/duomenys.json` ir toliau saugomi **tos naršyklės atmintyje** (localStorage).
- Pakeitimai **nesidalina** tarp kompiuterių, naršyklių ar žmonių ir **nesisinchronizuoja** su Claude versija.
- Mygtukai apačioje dešinėje:
  - **Eksportuoti JSON** atsisiunčia visus duomenis.
  - **Importuoti JSON** įkelia duomenis iš failo.
  - **Atstatyti** užkrauna duomenis iš `data/duomenys.json` (vietiniai pakeitimai prarandami).
- Norėdami atnaujinti duomenis repozitorijoje, eksportuokite JSON, pakeiskite juo `data/duomenys.json` ir padarykite commit.

## Kas veikia tik Claude versijoje

- Bendri duomenys visiems prisijungusiems žmonėms ir pakeitimai realiu laiku.
- Prieigos teisės (kas gali redaguoti).
- Mėnesinis automatinis atnaujinimas (nuoma, palūkanos, priminimai) ir savaitinė rinkos analizė.

Claude versijoje `local-db.js` nieko nedaro, todėl tą patį `index.html` galima naudoti abiejose vietose.

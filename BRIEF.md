# BRIEF site-02 — „NOKTURN" (teatr wnętrz po zmroku)

Port: **3002** · Katalog: `deliverables\site-02\` · Czerpie ze STYLE_PROFILE, prowadzi w stronę:
**kinowego, wieczornego doświadczenia** — wnętrza ARKADY oglądane po zmroku, jak spektakl
światła: mosiądz, świece, marmur w półmroku.

## 1. Pomysł kreatywny

„Prawdziwy luksus widać po zmroku." Strona jest **sekwencją scen** — jak nocny spacer po
rezydencji i hotelu butikowym: każda scena to pełnoekranowy kadr/wideo z krótkim, sugestywnym
tekstem. Emocja przed informacją; informacja przychodzi w scenach „gabinetowych".
Adresuje mocno Personę 2 (hotel min. 4*, biura >1000 m²) oraz wieczorny, statusowy wymiar
Persony 1.

## 2. Język wizualny

- Tło: głęboki grafit (#0e0d0b), sceny w czerni z bursztynowym światłem; NIGDY czysty #000.
- Akcenty: mosiądz (#c9a35f), ciepła biel kości słoniowej dla tekstu (#efe9dd).
- Typografia: **Segoe UI Variable / Segoe UI Light** — wielkie, cienkie, świetlne litery
  z szerokim trackingiem (majuskuły); akcenty: Georgia italic (didaskalia, cytaty).
- Obrazy: wieczorne/nocne kadry (dedykowana pula night), złote punkty światła, głębokie cienie.
- Ornament: cienka mosiężna linia, numer sceny (01–07), „kurtynowe" przejścia.

## 3. Narracja (sceny)

1. **Uwertura:** pełnoekranowe wideo ambient (powolna jazda przez wieczorne lobby/salon)
   z logo i jednym zdaniem przesłania; przycisk „Wejdź".
2. **Scena I — Rezydencja nocą** (kadr + tekst o ponadczasowości i komforcie bez wysiłku).
3. **Scena II — Hotel butikowy** (min. 4*; doświadczenie: 2 hotele — fakt ze strategii).
4. **Scena III — Biuro reprezentacyjne** (>1000 m²; długoterminowa wartość wizerunkowa).
5. **Scena IV — Kulisy spektaklu / Metoda:** pełna odpowiedzialność od koncepcji po
   wykonawstwo, 8–12 miesięcy, branżowcy — jako „program spektaklu" (akty I–IV).
6. **Scena V — Reżyserka:** portret Zdjecie_4 (ciemny golf) + biogram doktor architektury,
   zabytki, historia wnętrz; Zdjecie_5 w kontekście komercyjnym.
7. **Finał — Kontakt:** dane letterheadu na czarnej kurtynie, formularz „rezerwacja rozmowy"
   (lokalny, uczciwy komunikat), mosiężna linia zamknięcia.

## 4. Nawigacja

**Menu-kurtyna:** przycisk (trzy mosiężne linie) otwiera pełnoekranową kurtynę z listą scen
(wielkie cienkie litery, numeracja); wskaźnik postępu scen (kropki/cyfry) przy krawędzi;
przewijanie sekwencyjne — sceny dosnapowane (CSS scroll-snap, miękko), klawisze PgUp/PgDn/strzałki.
Mobile: te same sceny w naturalnym przewijaniu (bez snap), kurtyna zachowana.

## 5. Prezentacja projektów

Nie galeria, lecz **spektakl**: jedna scena = jeden kadr dominujący + 2–3 kadry „za kulisami"
w poziomym pasie przesuwanym (drag/scroll). Podpisy jak didaskalia: kursywa, krótkie,
zawsze z oznaczeniem „koncepcja autorska — wizualizacja".

## 6. Charakter ruchu

Kinowy: cross-fade i powolny zoom kadrów (Ken Burns ≤ 4%), kurtynowe przejścia (clip-path),
**reflektor**: subtelna winieta światła podążająca za kursorem na scenach (desktop only),
świetlne pojawianie liter (letter-spacing + opacity). Wideo: autoplay wyciszone, pauza poza
viewportem. `prefers-reduced-motion`: statyczne kadry, zero snap.

## 7. Assety

Manifest: `ASSETS_MANIFEST.md` (dedykowana pula NIGHT: lobby, salon o zmierzchu, łazienka przy
świecach, biuro wieczorem + wybrane z puli C/D; wideo ambient 1–2 szt.; Zdjecie_4, _5; logo
w kontrze — jasny wariant).

## 8. Anty-wzorce (dla rozłączności)

Zakaz: jasnych kremowych sekcji jako dominanty, szeryfowej typografii nagłówków jako wiodącej,
łukowych masek kadrów, układów magazynowych (siatki edytorskie), elementów technicznych
(mono/tabele/dossier).

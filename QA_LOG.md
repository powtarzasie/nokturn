# QA_LOG — site-02 „Nokturn" (localhost:3002)

Protokół: ORCHESTRATION.md §4. Priorytety: P0 blokujące / P1 ważne / P2 kosmetyczne.
Lista kontrolna rundy: koncepcja vs brief · wizual · hierarchia · typografia · czytelność ·
UX · mobile 380/768 · animacje+reduced-motion (wideo!) · spójność z marką (zakazy A.5) · obrazy ·
szybkość · błędy techniczne · dostępność · kompletność.

## Rundy

### Runda 1 — 2026-07-10 (pełna lista kontrolna; desktop 1440×900 + mobile 380×800, CDP)

**Metodyka:** zrzuty wszystkich 7 scen (desktop+mobile) sterownikiem CDP (tools\qa-shot.mjs),
sondy interakcji i zasobów (tools\qa-eval.mjs), przegląd źródeł. Uwaga środowiskowa: panel
przeglądarki nie wykonuje klatek rAF (smooth-scroll/screenshot wiszą) — to ograniczenie
narzędzia, nie strony; scroll natychmiastowy i realne przeglądarki działają.

**Znaleziska i działania:**
- **P0 — główne kadry scen (`.reveal-wipe`) nigdy się nie odsłaniały.** Chrome uwzględnia
  `clip-path` w geometrii IntersectionObserver: element schowany przez `inset(100% 0 0)` ma
  ratio 0 i nigdy nie „przecina" viewportu → `is-visible` nie było nadawane. Dotyczyło 4 scen
  (Rezydencja, Hotel, Biuro, Finał — pełnokadrowe media). **Naprawa:** wipe'y obserwowane
  przez rodzica `.scene` (osobny IO); zrzuty po naprawie potwierdzają pełne kadry. (main.js)
- **P1 — waga transferu 11 MB na starcie:** JS wymuszał `preload='auto'` dla OBU wideo.
  **Naprawa:** auto tylko dla wideo uwertury; pozostałe `metadata` (doładowanie przy wejściu
  w scenę przez IO.play()). (main.js)
- **P2 — typografia cytatu:** mieszany cudzysłów `„…"` → poprawiono na `„…”.` (index.html)
- P2 (obserwacja, do rundy 2): czytelność tekstu sceny Rezydencja na mobile na jasnym
  fragmencie kadru (lampa) — ocenić scrim po naprawie P0.

**Wyniki listy kontrolnej:** koncepcja zgodna z briefem (sceny, kurtyna, didaskalia, reflektor);
fakty tylko z kanonu (weryfikacja treści get_page_text — zero zakazów A.5, podpisy „koncepcja
autorska — wizualizacja" wszędzie); interakcje OK (kurtyna: focus-trap+inert+aria-expanded,
zamykanie po kliknięciu linku; klawiatura ↑↓ zmienia sceny; licznik scen aktualizuje się);
formularz: walidacja (3×aria-invalid, fokus na pierwszym błędzie) + uczciwy komunikat
z mailto/tel; wideo muted+loop+playsinline+poster; a11y: main/nav/1×h1, 0 obrazów bez alt,
meta description, favicon; 0 błędów JS; 0 zasobów ≥400; hero ≤400 KB (42/122/239 KB).
Rebuild po poprawkach: OK.

### Runda 2 — 2026-07-10 (weryfikacja poprawek, tablet 768×1024, reduced-motion, waga)

- **Weryfikacja P0 z rundy 1:** wszystkie 4 kadry `.reveal-wipe` odsłaniają się po wejściu
  w scenę (zrzuty: Rezydencja z kominkiem, Hotel pełnokadrowy, Biuro, Finał) — NAPRAWIONE.
- **Weryfikacja P1 (preload):** transfer startowy spadł z 11,0 MB do **5,3 MB** (tylko wideo
  uwertury `auto`; V-02 `metadata`, doładowuje się przy wejściu w scenę) — NAPRAWIONE.
- **P1 (nowe): czytelność tekstu scen <1024 px** — tekst zachodził na jasne partie kadrów
  (tablet: pościel apartamentu; mobile: abażur). **Naprawa:** wzmocniony scrim w media query
  ≤1023 px (linear+radial); zrzuty po poprawce — kontrast komfortowy. Rebuild OK.
- `prefers-reduced-motion`: hero pokazuje statyczny kadr zamiast wideo, treści scen widoczne
  bez animacji — zgodnie z briefem.
- Tablet 768: kompozycja scen, kurtyna, didaskalia — poprawne.
- Werdykt rundy: dwie naprawy zweryfikowane, jedna nowa naprawa wykonana i zweryfikowana.

### Runda 3 — 2026-07-10 (regresja końcowa na buildzie finalnym)

- Audyt referencji (tools\check-assets.mjs): 41 referencji → 0 brakujących, 0 nieużywanych (32/32 assety w użyciu, oba wideo).
- Regresja pełnej sondy interakcji: kurtyna (fokus, aria-expanded, zamykanie po linku), klawiatura scen, walidacja + uczciwy komunikat formularza, wideo muted/loop/playsinline/poster, 0 błędów JS, 0×404, transfer startowy 5,3 MB (w tym wideo uwertury 4,25 MB), landmarki i alt-y — wszystko zielone.
- **Werdykt końcowy: strona przyjęta.** 3 pełne rundy; naprawione: 1×P0 (reveal-wipe/clip-path), 2×P1 (preload wideo, scrim <1024), 1×P2 (cudzysłów); zero otwartych znalezisk.

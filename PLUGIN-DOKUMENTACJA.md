# Secondary Sidebar Aside — dokumentacja pluginu

## Opis

[`Secondary Sidebar Aside`](package.json) to rozszerzenie do Visual Studio Code, które modyfikuje układ prawego panelu pomocniczego przez wstrzyknięcie własnego CSS bezpośrednio do pliku workbencha aplikacji.

Plugin został przygotowany do działania jako lokalnie instalowana paczka VSIX i udostępnia dwa polecenia:

- `Secondary Sidebar Aside: Apply Custom CSS`
- `Secondary Sidebar Aside: Remove Custom CSS`

## Cel pluginu

Głównym celem rozszerzenia jest przebudowanie układu `secondary sidebar` / `auxiliary bar` tak, aby prawa kolumna zachowywała się bardziej jak osobny, nowocześniej uporządkowany obszar roboczy. Aktualny styl osadzony w rozszerzeniu:

- odwraca kierunek układu panelu przez [`flex-direction: row-reverse`](style.css:3),
- ustawia sekcję kompozytu jako układ kolumnowy przez [`flex-direction: column`](style.css:9),
- dodaje górny offset dla części nawigacyjnej i treści przez [`margin-top: 35px`](style.css:13) i [`margin-top: 35px`](style.css:17),
- układa ikony widoków pionowo przez [`flex-direction: column`](style.css:21),
- powiększa i centruje przyciski ikon przez [`mask-size: 24px`](style.css:31), [`height: 48px`](style.css:32) i [`width: 48px`](style.css:33),
- ukrywa przycisk zamykania panelu przez [`display: none`](style.css:45),
- pozycjonuje tytuł, akcje tytułu i akcje globalne absolutnie w górnej części panelu przez [`position: absolute`](style.css:51), [`position: absolute`](style.css:57) i [`position: absolute`](style.css:67).

W praktyce daje to bardziej „aplikacyjny” układ: pionową listę ikon, wyraźniej oddzielony nagłówek oraz lepiej kontrolowane rozmieszczenie akcji.

## Jak działa plugin

Implementacja znajduje się w [`extension.js`](extension.js:1).

Mechanizm działania wygląda następująco:

1. Po aktywacji rozszerzenie rejestruje komendy VS Code w [`activate()`](extension.js:75).
2. Plugin wykrywa lokalizację pliku workbencha VS Code przez [`getWorkbenchHtmlPath()`](extension.js:144).
3. Po uruchomieniu komendy aplikującej dopisuje do pliku workbencha blok `<style>` z osadzonym CSS w [`applyStyles()`](extension.js:94).
4. Po uruchomieniu komendy usuwającej usuwa wcześniej wstawiony blok stylów po specjalnych markerach w [`removeStyles()`](extension.js:117).
5. Jeżeli style były już wcześniej dodane, plugin podmienia istniejący blok zamiast dopisywać kolejny, dzięki użyciu wyrażenia regularnego w [`applyStyles()`](extension.js:101).

Do oznaczania wstrzykniętego fragmentu używane są znaczniki:

- [`STYLE_MARKER_START`](extension.js:5)
- [`STYLE_MARKER_END`](extension.js:6)

Dzięki temu kolejne użycie pluginu nie powinno dublować stylów, tylko aktualizować istniejący wpis do nowszej wersji CSS.

## Osadzony CSS

CSS nie jest odczytywany z zewnętrznego pliku podczas działania zainstalowanego rozszerzenia. Został zapisany bezpośrednio w stałej [`EMBEDDED_CSS`](extension.js:7).

To rozwiązanie:

- upraszcza działanie wersji VSIX,
- eliminuje zależność runtime od pliku [`style.css`](style.css),
- zmniejsza ryzyko błędów związanych z odczytem plików po instalacji,
- gwarantuje, że paczka zawiera dokładnie ten zestaw reguł, który był przewidziany przy publikacji.

Plik [`style.css`](style.css) pozostaje jednak ważnym plikiem źródłowym przy dalszym rozwijaniu wyglądu pluginu, ponieważ odzwierciedla aktualny kierunek zmian wizualnych.

## Co zmienia aktualna wersja stylu

Nowsza wersja stylu skupia się na uporządkowaniu górnej części panelu i zwiększeniu czytelności elementów sterujących:

- główna zawartość panelu i pasek kompozytów są rozdzielone wizualnie przez przesunięcie w dół,
- lista ikon po prawej stronie ma pionowy układ i większe pola klikalne,
- nagłówek panelu jest „ręcznie” rozmieszczony, co daje większą kontrolę nad pozycją tytułu i akcji,
- globalne akcje są przypinane do prawego górnego rogu,
- zbędny przycisk zamknięcia jest ukryty, co zmniejsza wizualny szum.

To podejście jest bardziej agresywne niż standardowe stylowanie, ale pozwala osiągnąć układ, którego nie da się skonfigurować oficjalnym API VS Code.

## Wykrywanie pliku workbencha

Plugin używa [`vscode.env.appRoot`](extension.js:145), aby ustalić katalog instalacyjny VS Code, a następnie sprawdza kilka możliwych lokalizacji pliku workbencha w funkcji [`getWorkbenchHtmlPath()`](extension.js:144).

Obsługiwane są różne warianty ścieżek, między innymi:

- `out/vs/code/electron-browser/workbench/workbench.html`
- `vs/code/electron-browser/workbench/workbench.html`
- `out/vs/code/electron-sandbox/workbench/workbench.html`
- `vs/code/electron-sandbox/workbench/workbench.html`
- `out/vs/code/electron-browser/workbench/workbench.esm.html`
- `vs/code/electron-browser/workbench/workbench.esm.html`
- `out/vs/code/electron-sandbox/workbench/workbench.esm.html`
- `vs/code/electron-sandbox/workbench/workbench.esm.html`

To jest potrzebne, ponieważ różne wydania VS Code mogą przechowywać plik workbencha w różnych lokalizacjach i pod różnymi nazwami.

## Dostępne polecenia

Polecenia są zdefiniowane w [`package.json`](package.json:24).

### 1. Apply Custom CSS

Polecenie:

- `Secondary Sidebar Aside: Apply Custom CSS`

Powiązana komenda techniczna:

- [`secondarySidebarAside.applyStyles`](package.json:27)

Działanie:

- znajduje plik workbencha,
- buduje blok `<style id="secondary-sidebar-aside-style">` w [`applyStyles()`](extension.js:97),
- wstrzykuje lub aktualizuje osadzony CSS,
- zapisuje zmodyfikowany plik,
- wyświetla komunikat informacyjny o zastosowaniu stylów.

Logika znajduje się w [`applyStyles()`](extension.js:94).

### 2. Remove Custom CSS

Polecenie:

- `Secondary Sidebar Aside: Remove Custom CSS`

Powiązana komenda techniczna:

- [`secondarySidebarAside.removeStyles`](package.json:31)

Działanie:

- znajduje plik workbencha,
- wyszukuje wcześniej dodany blok CSS po markerach,
- usuwa ten fragment,
- zapisuje zmodyfikowany plik,
- wyświetla komunikat informacyjny o usunięciu stylów.

Logika znajduje się w [`removeStyles()`](extension.js:117).

## Instalacja pluginu

### Instalacja z pliku VSIX

Gotową paczkę instalacyjną można zainstalować z pliku:

- [`secondary-sidebar-aside-0.0.4.vsix`](secondary-sidebar-aside-0.0.4.vsix)

Sposób instalacji:

1. Otwórz Visual Studio Code.
2. Przejdź do widoku Extensions.
3. Otwórz menu `...` w prawym górnym rogu.
4. Wybierz `Install from VSIX...`.
5. Wskaż plik [`secondary-sidebar-aside-0.0.4.vsix`](secondary-sidebar-aside-0.0.4.vsix).

## Budowanie pluginu

Konfiguracja projektu znajduje się w [`package.json`](package.json:1).

Do zbudowania paczki używany jest skrypt:

- [`package`](package.json:38)

Polecenie budowania:

```bash
npm run package
```

Po wykonaniu polecenia tworzony jest plik `.vsix` w katalogu projektu.

## Struktura projektu

Najważniejsze pliki projektu:

- [`extension.js`](extension.js:1) — główna logika rozszerzenia,
- [`package.json`](package.json:1) — manifest rozszerzenia,
- [`README.md`](README.md) — skrócona instrukcja użycia,
- [`PLUGIN-DOKUMENTACJA.md`](PLUGIN-DOKUMENTACJA.md) — pełna dokumentacja pluginu,
- [`style.css`](style.css) — źródłowy plik CSS użyty przy tworzeniu wersji osadzonej.

## Ograniczenia i uwagi

Plugin działa przez bezpośrednią modyfikację wewnętrznego pliku VS Code. To oznacza kilka ważnych ograniczeń:

- po aktualizacji VS Code zmiany mogą zostać nadpisane,
- może być wymagane ponowne użycie komendy aplikującej,
- w niektórych instalacjach może być potrzebne uruchomienie VS Code z uprawnieniami administratora,
- rozwiązanie nie korzysta z oficjalnego API VS Code do stylowania interfejsu, ponieważ takie API nie istnieje dla globalnych zmian workbencha,
- część selektorów CSS opiera się na wewnętrznej strukturze DOM VS Code, więc po aktualizacjach aplikacji może być potrzebne dostosowanie reguł w [`style.css`](style.css:1) i [`EMBEDDED_CSS`](extension.js:7).

## Diagnostyka problemów

Jeżeli plugin nie działa poprawnie, sprawdź:

1. Czy została zainstalowana najnowsza paczka VSIX.
2. Czy VS Code miał uprawnienia do zapisu pliku workbencha.
3. Czy po zastosowaniu stylów zostało wykonane przeładowanie okna lub restart VS Code.
4. Czy struktura plików w instalacji VS Code nie różni się od obsługiwanych wariantów.
5. Czy osadzony CSS w [`EMBEDDED_CSS`](extension.js:7) odpowiada aktualnemu wariantowi rozwijanemu w [`style.css`](style.css:1).

Najważniejsze miejsca w kodzie diagnostycznym:

- [`activate()`](extension.js:75)
- [`applyStyles()`](extension.js:94)
- [`removeStyles()`](extension.js:117)
- [`getWorkbenchHtmlPath()`](extension.js:144)
- [`readWorkbenchHtml()`](extension.js:136)

## Wersja

Aktualna wersja rozszerzenia:

- [`0.0.4`](package.json:5)

Numer wersji w dokumentacji odpowiada bieżącemu wpisowi w [`package.json`](package.json:5). Jeżeli następna paczka ma odzwierciedlać nowy wygląd z [`style.css`](style.css:1), przed publikacją warto zaktualizować także wersję manifestu i nazwę pliku VSIX.

## Podsumowanie

Plugin [`Secondary Sidebar Aside`](package.json) umożliwia szybkie włączenie i wyłączenie niestandardowego układu prawego panelu VS Code, korzystając z osadzonego CSS i instalacji przez plik VSIX. Aktualna dokumentacja opisuje nowszy wariant stylu, szersze wykrywanie plików workbencha oraz techniczne konsekwencje utrzymywania własnego layoutu opartego na wewnętrznym DOM VS Code.

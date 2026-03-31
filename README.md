# Secondary Sidebar Aside

Rozszerzenie VS Code, które ma CSS osadzony bezpośrednio w kodzie i wstrzykuje go do interfejsu workbencha, aby zmienić układ prawego panelu pomocniczego.

## Jak to działa

Po aktywacji rozszerzenie uruchamia komendę `secondarySidebarAside.applyStyles` i dopisuje osadzony CSS do pliku `workbench.html` używanego przez VS Code. Dodatkowo komenda `secondarySidebarAside.removeStyles` usuwa wcześniej wstrzyknięty blok stylów.

## Użycie

1. Otwórz ten folder jako projekt rozszerzenia.
2. Uruchom `npm install`.
3. Aby wygenerować paczkę instalacyjną, uruchom `npm run package`.
4. Wciśnij `F5`, aby uruchomić nowe okno Extension Development Host.
5. W uruchomionym oknie wywołaj polecenie `Secondary Sidebar Aside: Apply Custom CSS`.
6. Aby wyłączyć modyfikację, wywołaj `Secondary Sidebar Aside: Remove Custom CSS`.
7. Zrestartuj okno VS Code, jeśli styl nie odświeży się od razu.

## Ważne

- Rozszerzenie modyfikuje wewnętrzny plik `workbench.html` w instalacji VS Code.
- Po aktualizacji VS Code może być konieczne ponowne uruchomienie komendy.
- Niektóre instalacje mogą wymagać uruchomienia VS Code z uprawnieniami administratora, jeśli plik workbencha jest chroniony przed zapisem.
- Wygenerowany plik `.vsix` można zainstalować przez `Extensions: Install from VSIX...`.

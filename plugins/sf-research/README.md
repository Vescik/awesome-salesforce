# sf-research

- **Agent `researcher`** (na liście „Salesforce Researcher”): korzysta z `record-research` i dobiera skille domenowe ze spisu.
- **Skill `record-research`**: research rekordów wybranego obiektu i ich zależności finansowych, tylko do odczytu.

Skill opisuje, **jak** prowadzić research. Zasady biznesowe, np. działanie faktur, bierze z osobnego **skilla
domenowego**. Bez niego opisze dane i postawi hipotezy, ale niczego nie uzna za błąd finansowy.

Spis domen w pliku agenta powstaje przez `npm run build` ze skilli `domain-*` w pluginie `sf-domain`. Gdy pojawi się
pierwsza domena, zainstaluj oba pluginy, bo `sf-research` nie instaluje `sf-domain` automatycznie.

Przykład z agentem: wybierz „Salesforce Researcher” i napisz „Sprawdź faktury z ostatniego kwartału w orgu `<alias>`
i znajdź te, których kwoty nie zgadzają się z płatnościami”.

Przykład bez agenta: „Użyj `record-research` razem ze skillem `<skill-o-fakturach>`. Sprawdź faktury z ostatniego kwartału
w orgu `<alias>` i znajdź te, których kwoty nie zgadzają się z powiązanymi rekordami”.

Research będzie dokładniejszy, jeśli skill domenowy poda:

- nazwy API obiektów i pól oraz powiązania między nimi
- znaczenie statusów i dat
- wzory, znaki kwot, waluty, zaokrąglenia i dopuszczalne różnice
- wyjątki, które są poprawne

Potrzebujesz Salesforce CLI (`sf`) zalogowanego do orga. Najlepiej użyj konta z uprawnieniami tylko do odczytu, bo
sam skill nie blokuje zapisu. Copilot zobaczy wyniki zapytań, więc przed pracą na danych produkcyjnych sprawdź,
czy pozwalają na to zasady firmy.

## Test przed wdrożeniem

Pole `skills` opisuje dokumentacja VS Code, ale nie tabela pól agenta w dokumentacji CLI. Dlatego w każdym kliencie
wybierz agenta i zapytaj:

```text
Do not run any commands. List the report sections required by record-research and every domain skill in your index.
Load each domain skill and say whether it worked.
```

Agent powinien podać pięć sekcji raportu i potwierdzić wczytanie każdej domeny ze spisu. Jeśli spis jest pusty,
powinien o tym napisać.

# Jak dodać zasób

## Co wybrać

| Potrzeba | Typ |
| --- | --- |
| Reguły, które mają zawsze obowiązywać dla danych plików | instrukcja |
| Powtarzalna procedura, uruchamiana wtedy, gdy pasuje do zadania | skill |
| Osobna rola z własnym zestawem narzędzi, np. reviewer tylko do odczytu | agent |
| Automatyczna kontrola niezależna od decyzji modelu | hook |

## Kroki

1. Utwórz branch i skopiuj szablon z `templates/`:
   - **skill** do `plugins/<plugin>/skills/<nazwa>/SKILL.md`. Pole `name` musi być takie jak nazwa folderu
   - **agent** do `plugins/<plugin>/com.github.copilot/agents/<nazwa>.agent.md`
   - **instrukcja** do `instructions/<nazwa>.instructions.md`
   - **plugin** do `plugins/<nazwa>/`. Pole `name` musi być takie jak nazwa folderu
   - **hook** do `plugins/<plugin>/com.github.copilot/hooks/hooks.json`. Za wzór weź `sf-guardrails`
2. Przy każdej zmianie w istniejącym pluginie podnieś `version` w jego `plugin.json`:
   - **patch** dla poprawek treści
   - **minor** dla nowego zasobu
   - **major**, gdy usuwasz zasób albo zmieniasz jego nazwę
3. Uruchom `npm run build`, a potem `npm run check`. Wymagany jest Node 20 lub nowszy, bez `npm install`.
4. Wypróbuj zasób lokalnie (poniżej) i opisz wynik w PR.

## Wiedza domenowa

Zasady biznesowe, np. działanie faktur, trzymamy w pluginie `sf-domain` jako skille `domain-<nazwa>`.

1. Przy pierwszej domenie skopiuj `templates/sf-domain/` do `plugins/sf-domain/`. Później tylko podnoś `version`.
2. Skopiuj `templates/domain-skill/SKILL.md` do `plugins/sf-domain/skills/domain-<nazwa>/SKILL.md`.
3. Uzupełnij szablon z właścicielem domeny. Usuń instrukcję wypełniania i wszystkie pola `<...>`, bo walidator
   ich nie przepuści. W `description` podaj też słowa, których używa zespół, bo ten opis trafi do spisu agenta.
4. Przy dodaniu domeny, jej usunięciu albo zmianie jej nazwy lub `description` podnieś też `version` w `sf-research`,
   bo zmienia się spis w pliku agenta `researcher`.
5. Uruchom `npm run build`, które zaktualizuje spis, a potem `npm run check`.
6. Przy pierwszej domenie dodaj `"sf-domain@awesome-salesforce": true` do `enabledPlugins` w repo SFDX
   i w przykładzie w `README.md`.

Pole `skills` w agencie może wskazywać tylko skille z tego samego pluginu. Domen tam nie wpisuj, bo agent
wczytuje tylko te, których potrzebuje.

## Test lokalny

```bash
copilot plugin marketplace add "$PWD"
```

```bash
copilot plugin install sf-apex@awesome-salesforce
```

Pluginy z lokalnego marketplace działają bezpośrednio z tego folderu. Po zmianie wystarczy zacząć nową sesję Copilota.

Jeśli marketplace jest już dodany z GitHuba, najpierw go usuń (`copilot plugin marketplace remove`),
bo obie wersje mają tę samą nazwę.

## Zasady

- Nazwy plików i folderów: małe litery, cyfry i myślniki. Nazwy nowych pluginów zaczynaj od `sf-`.
- Frontmatter: jedno pole w jednej linii, a tekst w apostrofach. Apostrof w tekście zapisz jako `''`.
- `description` decyduje, czy Copilot użyje zasobu. Napisz, co on robi **i kiedy** go użyć.
- Treść dla modelu piszemy po angielsku, a dokumentację dla zespołu po polsku.
- Nie powtarzaj ogólnej wiedzy o Salesforce. Zapisuj decyzje zespołu i to, co model robi źle.
- Nie wpisuj na stałe wersji API, aliasów orgów ani ID rekordów. Wersję API bierz z `sfdx-project.json`.
- **Żadnych** haseł, tokenów, auth URL, danych klientów ani rekordów z produkcji, także w przykładach.
- Hooki i skrypty uruchamiają się na komputerach całego zespołu, więc wymagają dokładnego review i testów.
- Nie edytuj ręcznie `docs/CATALOG.md`, listy `plugins` w `marketplace.json` ani spisu domen w `researcher.agent.md`.

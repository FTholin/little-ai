# 8. Languages

Date: December 30, 2026

## Decision

- Each language is one file in `apps/game/src/texts`. French is the reference: its shape is the `Texts` type, so a missing text in another file does not compile.
- The texts of the levels are looked up by level and command, which the types do not check. A test compares every language with French: same texts, none empty, none left in French, and the same commands named in each hint and explanation.
- Components read the texts with `useTexts`. Another test fails when a text is written directly in a component.
- The game follows the languages of the browser until the player chooses one in the settings. Without French or English in the browser, it is in English.
- Changing the language keeps the game in progress. What the player wrote in a theory is never translated.
- Both languages are in the first load. They weigh little once compressed, and changing the language needs no connection.
- In English, the robot is "it", as nothing in the game says otherwise. When a tile is also there, the sentence names the one it means.
- The browser tests run in French, except `english.spec.ts`.

## Adding a language

Add its code and its name to `language.ts`, then its file to `texts`. The types and the tests list what is missing.

## Save format, version 4

`language` is new. It is a setting: erasing the progress keeps it. Saves and exported files of versions 1 to 3 are still read.

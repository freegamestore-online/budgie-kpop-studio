# Who sings in the auditions

The singing is made from recordings of real people: thirteen takes of "Row, Row, Row Your Boat" (first printed 1852, out of copyright) from VocalSet.

> Julia Wilkins, Prem Seetharaman, Alison Wahl, Bryan Pardo. "VocalSet: A Singing Voice Dataset". ISMIR 2018. https://doi.org/10.5281/zenodo.1442513
> Licence: Creative Commons Attribution 4.0 (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/

What this game changed: the takes are cut, levelled, resampled and packed by `scripts/make-voices.mjs`; the game then moves their notes, timing and size for each trainee, adds mistakes for weaker ones, and rearranges the words for six tunes written for this game. The singers are anonymous in the dataset and do not endorse this game.

The build downloads the takes from two public GitHub repositories that carry them with the same credit, fixed to one commit and checked by SHA-256: `UnlimitedEditing/vocalset-references` (g1 to g3, b1 to b3) and `pierrecinema/ai-music-studio` (g4 to g6, b4 to b7, whose own voice folder states CC BY 4.0). Set `VOICE_SRC` to a folder with `g1.wav` to `b7.wav` to build without the network.

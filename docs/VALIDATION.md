# Validation of ronna 0.4.3

Run on 28 December 2026 on one Windows 11 computer with Microsoft Edge.

| What was checked | Result |
|---|---|
| Type check of the interface | No errors |
| Interface tests | 659 passed |
| Drawing, checking and export engine | 324 passed |
| Desktop program | 54 passed, 1 skipped |
| Whole program in a browser | 48 passed, 1 skipped |
| Self-hosting server | 6 passed |
| Rust code checker (clippy) | No errors, 5 style notes |
| Figures saved by the older program | 16 of 16 opened with every object |
| Settings and private folder of older versions | Carried over |
| Installer | Installed over 0.4.1; Microsoft Defender found no threats |
| Assistant, with a real Claude account | Drew a 32-object figure in 220 s; one undo removed it |
| Cancel | Claude stopped in under 1 s; closing the window also stops it |

The rows on older figures, older settings, the figure drawn by the Assistant, Cancel and clippy were run on 0.4.0. The self-hosting server was last checked on 0.4.0. Versions 0.4.1 and 0.4.2 change the start page and the Recent list only, and 0.4.3 adds colours for parts of an icon. The app and the engine gave the same drawing for all 475 icons compared. Everything else was run again.

## Not checked

- Other computers, macOS and Linux
- Firefox and Safari
- Use by people other than the developer
- An independent security review

The installer has no signing certificate, so Windows shows a warning.

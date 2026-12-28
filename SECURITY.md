# Security and privacy

## Report a security problem

Please report it privately: [open a private report](https://github.com/juanyuune/ronna/security/advisories/new). Say what you did, what happened and which version you have. Please do not write about it in a public issue until it is fixed.

Only the newest version gets fixes.

## Where your data goes

- **Figures** are drawn and saved on your computer. ronna has no server for them, no accounts and no tracking.
- **The browser version** loads its files from GitHub Pages. GitHub can see the visit, as with any website it hosts. Recent figures are kept in that browser, so use a private window on a shared computer.
- **The Assistant** is optional. When you press Send, your request and the open figure go to the AI provider you chose, under your own account. Under **Sharing** you can hold back text and data, or turn it off. ronna never asks for your password.

## The Windows installer

- Download it only from this repository's [releases](https://github.com/juanyuune/ronna/releases) or from [the website](https://juanyuune.github.io/ronna/).
- It has no paid signing certificate, so Windows shows a warning about an unknown publisher.
- Each release lists a SHA-256. To compare it, run `Get-FileHash <file>` in PowerShell.
- It installs for your Windows account only and needs no administrator.

## Known limits

No independent security review has been done. What was tested, and what was not, is in [Validation](docs/VALIDATION.md).

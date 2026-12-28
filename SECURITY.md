# Security

## Reporting a vulnerability

Use the "Report a vulnerability" button in the Security tab of the repository. The report stays private. Do not open a public issue.

## What is checked

| Check                                                     | When                           |
| --------------------------------------------------------- | ------------------------------ |
| Keys and passwords in the whole history (Gitleaks)        | Every change, every night      |
| Vulnerable dependencies (`pnpm audit`)                    | Every change, every night      |
| CI files (zizmor)                                         | Every change, every night      |
| Scan of the built game (OWASP ZAP)                        | Every change                   |
| Headers, external requests, script injection (Playwright) | Every change                   |
| Code analysis (CodeQL)                                    | Public repository only         |
| Licenses of new dependencies                              | Public repository only         |
| Best practices (OpenSSF Scorecard), provenance            | Public repository, `main` only |

These tools do not replace a human review, which is planned before the first release.

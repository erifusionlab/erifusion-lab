# Security policy — www.erifusionlab.com

## Reporting a vulnerability
Please report security problems privately to **erifusionlab@gmail.com** with the subject "Security".
Do not open a public issue for a security problem.

Include the page, what you found, and the steps to reproduce it. We will acknowledge the report,
keep you informed and fix confirmed problems as quickly as we can. We will not take action against
anyone who reports in good faith and follows these rules:

- Do not access, change or delete other people's data.
- Do not overload the site, send spam or run disruptive automated scans.
- Do not phish, trick or pressure our team or visitors.
- Give us reasonable time to fix a problem before disclosing it.

Full public policy: https://www.erifusionlab.com/security.html

## Scope
This repository is a static website (HTML, CSS, JavaScript) hosted on GitHub Pages. It has no server,
database, user accounts or payment processing. Form messages are delivered by email through FormSubmit.

## Rules for anyone changing this website
- Never commit secrets: API secret keys, service-role keys, passwords, bank or card details.
- No inline `<script>` blocks or `on...=` attributes: every page's Content-Security-Policy blocks them.
- Escape every user- or file-supplied value before inserting it into HTML.
- Load third-party code only with a pinned version and a Subresource Integrity (`integrity=`) hash,
  and add its host to the page's Content-Security-Policy only if it is really used.
- Keep `CNAME` and `.well-known/security.txt` (renew its `Expires` date every year).

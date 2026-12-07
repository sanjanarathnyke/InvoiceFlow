# Security Policy

## Project Scope

InvoiceFlow is an open-source MVP built for local use, self-hosting experimentation, and learning purposes. Before exposing any deployment to the public internet, make sure to configure:

- Strong, unique `JWT_SECRET` and database credentials in `.env`
- HTTPS / TLS termination
- Rate limiting on authentication endpoints
- Restricted database network access

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues.

Instead, use GitHub's [Private Vulnerability Reporting](https://github.com/sanjanarathnyke/InvoiceFlow/security/advisories/new) on this repository (or contact the maintainer directly via GitHub) with steps to reproduce the issue.

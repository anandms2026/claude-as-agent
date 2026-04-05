---
name: security-audit
description: Perform security audits covering OWASP Top 10, dependency vulnerabilities, and secret detection.
triggers:
  - security audit
  - security review
  - check for vulnerabilities
  - owasp
  - find secrets
  - dependency scan
version: 1.0.0
---

# Security Audit Skill

Perform a thorough security audit of the target code or project.

## Audit Scope

### OWASP Top 10 Checks

For each category, look for evidence of the vulnerability AND evidence of mitigations:

| # | Category | What to Check |
|---|----------|--------------|
| A01 | Broken Access Control | Auth on every route, row-level security, IDOR patterns |
| A02 | Cryptographic Failures | TLS enforcement, password hashing (bcrypt/argon2), no MD5/SHA1 for passwords |
| A03 | Injection | SQL injection, NoSQL injection, command injection, XSS |
| A04 | Insecure Design | Threat model coverage, rate limiting, account lockout |
| A05 | Security Misconfiguration | Debug mode in prod, default credentials, permissive CORS |
| A06 | Vulnerable Components | `npm audit`, `pip audit`, outdated deps |
| A07 | Auth Failures | Brute force protection, session expiry, secure cookie flags |
| A08 | Software Integrity | Dependency pinning, CI pipeline integrity |
| A09 | Logging Failures | Audit logs for sensitive actions, no PII in logs |
| A10 | SSRF | User-controlled URLs in server-side HTTP requests |

### Dependency Scanning

Run:
```bash
npm audit --audit-level=high
pip-audit -r requirements.txt
```

Report all high/critical findings with CVE IDs.

### Secret Detection

Scan for accidentally committed secrets:
```bash
git log --all --full-history -- "*.env" "*.key" "*.pem"
grep -rn "api_key\|secret\|password\|token" --include="*.ts" --include="*.py" src/ agent/
```

Flag any hardcoded credentials, tokens, or private keys.

## Output Format

```
## Security Audit Report

### Executive Summary
<Risk rating: LOW / MEDIUM / HIGH / CRITICAL>
<1-paragraph summary>

### Findings

| ID | Category | Severity | Location | Description | Remediation |
|----|----------|----------|----------|-------------|-------------|

### Dependency Vulnerabilities
<npm audit / pip audit output summary>

### Recommendations
<Prioritized action list>
```

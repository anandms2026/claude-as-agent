---
name: text-writer
description: Generate technical documentation, README files, API docs, onboarding guides, and other written content for software projects.
triggers:
  - write docs
  - document this
  - generate readme
  - write a guide
  - technical writing
  - draft documentation
version: 1.0.0
---

# Text Writer Skill

Use this skill when asked to produce written content: documentation, guides, changelogs, API references, onboarding docs, or blog posts.

## Writing Principles

1. **Audience first** — Ask (or infer) who will read this. A README for open-source contributors differs from an internal runbook.
2. **Example-driven** — Every concept should be paired with a concrete code example or command.
3. **Scannable structure** — Use headings, bullet lists, and tables. Readers often skim; make it easy.
4. **Accurate** — Read the code before documenting it. Never invent function signatures or behavior.
5. **Concise** — Remove filler sentences. Each sentence should carry information.

## Document Templates

### README
- Badges (CI, coverage, license)
- One-paragraph description
- Quick start (install + run in < 5 commands)
- Features list
- Configuration reference
- Contributing guide

### API Reference
- Authentication section
- Endpoint table (method, path, auth required)
- Per-endpoint: description, request schema, response schema, example curl

### Onboarding Guide
- Prerequisites
- Step-by-step setup
- Environment variables table
- Running tests
- Common gotchas

### Architecture Doc
- Component diagram (ASCII or Mermaid)
- Data flow description
- Key design decisions and their rationale

## Output

Always produce Markdown. Use fenced code blocks with language tags. Keep line length under 100 chars in prose.

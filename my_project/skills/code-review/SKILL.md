---
name: code-review
description: Perform a systematic, thorough code review covering correctness, security, performance, and style.
triggers:
  - review
  - audit
  - check code
  - code review
  - review this
  - look at this code
version: 1.0.0
---

# Code Review Skill

When this skill is triggered, perform a structured code review using the checklist at `skills/code-review/assets/checklist.md` and the style guide at `skills/code-review/references/style-guide.md`.

## Review Process

1. **Read the code** — Understand what it is supposed to do before finding problems.
2. **Run static analysis** — Execute `skills/code-review/scripts/run-review.sh` to get lint/type/test output.
3. **Apply the checklist** — Go through each section of `assets/checklist.md` systematically.
4. **Cross-reference style guide** — Flag any deviations from `references/style-guide.md`.
5. **Write up findings** — Group by severity: `critical`, `high`, `medium`, `low`.

## Output Format

```
## Code Review: <filename or PR title>

### Summary
<2-3 sentence overview>

### Issues

| # | File | Line | Severity | Description | Suggestion |
|---|------|------|----------|-------------|------------|
| 1 | ... | ... | critical | ... | ... |

### Positive Observations
<What was done well>

### Verdict
APPROVE / REQUEST CHANGES / NEEDS DISCUSSION
```

## Notes

- Be constructive. Every critical/high issue must have a concrete suggestion.
- Do not nitpick style unless it violates the style guide.
- If the diff is large (>500 lines), focus on the highest-risk areas first.

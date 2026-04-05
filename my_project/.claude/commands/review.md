Perform a thorough code review of $ARGUMENTS checking for:

1. **Bugs** — logic errors, off-by-one mistakes, unhandled edge cases, null/undefined dereferences.
2. **Security issues** — injection vulnerabilities, exposed secrets, improper auth checks, missing input validation.
3. **Performance problems** — unnecessary re-renders, missing indexes, N+1 queries, large bundle imports.
4. **Style violations** — deviations from the conventions in CLAUDE.md, inconsistent naming, missing types.
5. **Test coverage** — are the happy path and key error paths covered?

For each issue found, report:
- File path and line number
- Severity: `critical` / `high` / `medium` / `low`
- Description of the problem
- Suggested fix

End with a summary table of issues by severity.

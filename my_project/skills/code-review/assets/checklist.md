# Code Review Checklist

## Correctness

- [ ] Does the code do what the ticket/PR description says it should?
- [ ] Are all edge cases handled (empty arrays, null/undefined, zero, negative numbers)?
- [ ] Are async operations properly awaited?
- [ ] Are error states handled and surfaced to the caller?
- [ ] Do loops/recursion have a guaranteed termination condition?
- [ ] Is state mutation avoided where immutability is expected?

## Security

- [ ] Is all user input validated and sanitized before use?
- [ ] Are SQL queries using parameterized statements (never string concatenation)?
- [ ] Are secrets/tokens absent from the code and read from env vars?
- [ ] Is auth checked before accessing protected resources?
- [ ] Are file paths constructed safely (no path traversal)?
- [ ] Is rate limiting or throttling in place for public endpoints?
- [ ] Are CORS headers configured correctly?

## Performance

- [ ] Are database queries using appropriate indexes?
- [ ] Are N+1 query patterns absent (use joins or `include` in Prisma)?
- [ ] Are expensive computations memoized where appropriate?
- [ ] Are large data sets paginated rather than fetched in full?
- [ ] Are React components avoiding unnecessary re-renders (`useMemo`, `useCallback`)?
- [ ] Are imports tree-shakeable (no wildcard `import *` from large libs)?

## Readability

- [ ] Are variable and function names descriptive and unambiguous?
- [ ] Are magic numbers replaced with named constants?
- [ ] Is complex logic accompanied by an inline comment explaining *why*?
- [ ] Are functions short and single-purpose (< ~40 lines is a good heuristic)?
- [ ] Is dead code absent (no commented-out blocks, unused variables)?
- [ ] Does the code follow the naming conventions in the style guide?

## Tests

- [ ] Are new functions covered by unit tests?
- [ ] Are happy path and at least one error path tested?
- [ ] Do tests describe behavior, not implementation details?
- [ ] Are mocks used sparingly and only at system boundaries?
- [ ] Do integration tests cover the critical user journey?
- [ ] Is test coverage >= 80% for changed files?

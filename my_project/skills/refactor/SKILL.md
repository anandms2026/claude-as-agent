---
name: refactor
description: Refactor code to improve readability, reduce complexity, and apply appropriate design patterns without changing behavior.
triggers:
  - refactor
  - clean up
  - simplify this
  - improve readability
  - reduce complexity
  - apply patterns
version: 1.0.0
---

# Refactor Skill

Refactor the target code while preserving its observable behavior. **Never change behavior** during a refactor — that belongs in a separate commit.

## Refactoring Goals (in priority order)

1. **Correctness preserved** — All existing tests must still pass after refactoring.
2. **Readability** — Code should read like well-written prose. Reduce cognitive load.
3. **Reduced complexity** — Lower cyclomatic complexity. Functions should do one thing.
4. **DRY** — Eliminate duplication, but only when the duplication is truly the same concept.
5. **Appropriate patterns** — Apply design patterns where they genuinely simplify, not as an exercise.

## Common Refactoring Moves

### Extract Function
When a block of code has a clear, nameable purpose, extract it into a function.

### Replace Magic Numbers/Strings
```typescript
// Before
if (status === 3) { ... }
// After
const STATUS_SUSPENDED = 3;
if (status === STATUS_SUSPENDED) { ... }
```

### Early Return (Guard Clauses)
```typescript
// Before
function process(user) {
  if (user) {
    if (user.active) {
      // main logic
    }
  }
}
// After
function process(user) {
  if (!user) return;
  if (!user.active) return;
  // main logic
}
```

### Replace Callback Hell with async/await
Flatten nested promise chains using `async/await`.

### Introduce Type Narrowing
Replace `any` with `unknown` + type guards.

## Process

1. Read the code and identify the primary complexity sources.
2. Write a brief plan: list the moves you will make.
3. Make **one refactoring move at a time** — separate commits for each logical change.
4. After each move, verify tests still pass.
5. Do NOT add new features or fix bugs during the refactor.

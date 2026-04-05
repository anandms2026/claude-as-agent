# TypeScript Style Guide

## Formatting

- **Indent**: 2 spaces (no tabs)
- **Quotes**: Single quotes for strings; template literals when interpolating
- **Semicolons**: Always
- **Line length**: 100 characters max
- **Trailing commas**: ES5 style (objects, arrays, parameters — not function type params)
- **Braces**: Always use braces for `if`/`for`/`while` bodies, even single-line

## Naming

| Construct | Convention | Example |
|-----------|-----------|---------|
| Variables & functions | `camelCase` | `getUserById` |
| React components | `PascalCase` | `LoginForm` |
| Types & interfaces | `PascalCase` | `ApiResponse` |
| Enums | `PascalCase` members | `UserRole.Admin` |
| Constants | `UPPER_SNAKE_CASE` | `MAX_RETRIES` |
| Files (components) | `PascalCase.tsx` | `LoginForm.tsx` |
| Files (utils/services) | `camelCase.ts` | `validators.ts` |
| Private class members | `_camelCase` | `_cache` |

## TypeScript Rules

- **No `any`**: Use `unknown` and narrow with type guards. Disable rule violations with a comment explaining why.
- **Explicit return types**: All exported functions must have explicit return types.
- **Non-null assertions**: Avoid `!`. Prefer optional chaining `?.` or explicit null checks.
- **`interface` vs `type`**: Use `interface` for object shapes that may be extended; `type` for unions, tuples, and aliases.
- **Generics**: Name single-param generics `T`; multiple params use descriptive names (`TInput`, `TOutput`).
- **`as` casts**: Only cast when you have proof the shape is correct (e.g., API response after zod parse).

## Import Ordering

Imports must be ordered in this sequence, separated by blank lines:

```typescript
// 1. Node built-ins
import fs from 'fs';

// 2. External packages
import { z } from 'zod';
import React from 'react';

// 3. Internal absolute imports (using path aliases)
import { ApiService } from '@/services/api';
import type { User } from '@/types';

// 4. Relative imports
import { formatDate } from '../utils/helpers';
import styles from './Component.module.css';
```

Use `import type` for type-only imports.

## React Conventions

- Prefer function components with explicit prop type declarations.
- Extract hooks into `use<Name>.ts` files when they exceed ~30 lines.
- Co-locate component-specific types at the top of the component file.
- Never use index as a list key unless items are static and never reordered.

## Error Handling

- Always handle promise rejections — no floating promises.
- Use `Result<T, E>` patterns or throw typed errors (not raw strings).
- Log errors with `src/utils/logger.ts`, not `console.error`.

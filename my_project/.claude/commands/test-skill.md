Run the full test suite for $ARGUMENTS and report results with coverage.

Steps:
1. Run `npm test -- --coverage --testPathPattern="$ARGUMENTS"` (or omit pattern if $ARGUMENTS is empty to run all tests)
2. Parse the coverage report and identify any files below 80% coverage
3. Report:
   - Total tests: passed / failed / skipped
   - Coverage summary (statements, branches, functions, lines)
   - Files below coverage threshold
   - Any failing test names and their error messages

If tests fail, suggest likely causes and fixes based on the error output.

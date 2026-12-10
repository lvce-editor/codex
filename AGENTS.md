# Agent instructions

## Function layout

Prefer one function per module. Put each exported function in its own folder
and file, named after the function in PascalCase:

```text
packages/<package>/src/parts/<FunctionName>/<FunctionName>.ts
```

For example, `getApprovalPolicy` lives in
`packages/node/src/parts/GetApprovalPolicy/GetApprovalPolicy.ts`. Import it
with its relative path, for example
`import { getApprovalPolicy } from '../GetApprovalPolicy/GetApprovalPolicy.ts'`.

Apply this for most code. Small, tightly coupled helpers can stay in their
module when splitting them would only add indirection. Keep the module that
holds a file's primary function, and do not create a cycle between modules: if
a helper must call back into the module that imports it, keep both in the same
file.

Lint directives such as `/* eslint-disable ... */` and `// cspell:ignore ...`
apply to a whole file. When you move a function, copy any file-level directive
it depends on into its new file.

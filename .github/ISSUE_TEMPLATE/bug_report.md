---
name: 🐞 Bug Report
title: 🐞 Bug Report
about: Something is broken
labels: [ "bug", "needs triage" ]
---

**Describe the bug**

A clear and concise description of what is wrong.

**Reproduction**

A minimal injectable and the code that triggers the problem.

```ts
import { inject, Injectable } from '@remotex-labs/xinject';

@Injectable()
class Service {
    /* ... */
}

const instance = inject(Service);
```

**Expected behavior**

What you expected to happen.

**Actual behavior**

What actually happened. Include the full error message and stack trace if there is one.

```text
Error: ...
    at ...
```

**Environment**

|                                 | |
|---------------------------------|-|
| `@remotex-labs/xinject` version | |
| Node.js version                 | |
| TypeScript version              | |
| OS                              | |

**Checklist**

- [ ] I have searched for existing issues, and this is not a duplicate.
- [ ] I am using the latest published version.
- [ ] I have included a minimal reproduction above.

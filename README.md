# xInject

[![Documentation](https://img.shields.io/badge/Documentation-orange?logo=typescript&logoColor=f5f5f5)](https://remotex-labs.github.io/xInject/)
[![npm version](https://img.shields.io/npm/v/@remotex-labs/xinject.svg)](https://www.npmjs.com/package/@remotex-labs/xinject)
[![downloads](https://img.shields.io/npm/dm/@remotex-labs/xinject?label=npm%20downloads)](https://www.npmjs.com/package/@remotex-labs/xinject)
[![License: MPL 2.0](https://img.shields.io/badge/License-MPL_2.0-brightgreen.svg)](https://opensource.org/licenses/MPL-2.0)
[![Test CI](https://github.com/remotex-labs/xInject/actions/workflows/ci.yml/badge.svg)](https://github.com/remotex-labs/xInject/actions/workflows/ci.yml)
[![Discord](https://img.shields.io/discord/1364348850696884234?logo=Discord&label=Discord)](https://discord.gg/psV9grS9th)
[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/remotex-labs/xInject)

A tiny, dependency-free dependency-injection container for TypeScript. Mark a class with `@Injectable`, declare
what each constructor parameter needs with `@Inject`, and resolve it with `inject` - the container builds the
class and supplies its dependencies, with full type safety.

It keeps no global registry: a class's `@Injectable` metadata, its `@Inject` parameter tokens, and its cached
singleton all live on the class itself, so there is nothing to wire up or reset between tests, registrations
never leak, and resolution is a direct property read rather than a map lookup. No `reflect-metadata` and no
`emitDecoratorMetadata` are needed - tokens are explicit, so it works under esbuild, Vite, and Bun.

## Key Features

- **Decorator-driven**: mark a class with `@Injectable`, declare each dependency with `@Inject`, resolve with `inject`.
- **Resolution by token**: bind a token to a class, `useClass`, `useFactory`, or `useValue` - order-independent.
- **Flexible tokens**: a class, an `abstract class`, a typed `InjectionToken`, or a plain `string` / `symbol`.
- **Scopes**: `singleton` for one shared instance, `transient` for a fresh instance on every resolution.
- **No global state**: metadata and singletons live on the class, so there is no shared container to reset.
- **Cycle detection**: dependency cycles throw with the offending path instead of overflowing the stack.
- **Zero dependencies**: a tiny runtime with no external packages, shipped as both ESM and CommonJS.

## Installation

```bash
npm install @remotex-labs/xinject
# or
pnpm add @remotex-labs/xinject
# or
yarn add @remotex-labs/xinject
```

xInject requires Node.js 22 or later and has no runtime dependencies. Enable `"experimentalDecorators": true` in
your `tsconfig.json`.

## Quick start

```ts
import { inject, Inject, Injectable } from '@remotex-labs/xinject';

@Injectable()
class Database {
}

@Injectable()
class UserService {
    constructor(@Inject(Database) public db: Database) {
    }
}

const users = inject(UserService);
users.db instanceof Database; // true
```

`inject` reads the class's registration, resolves the token each `@Inject` parameter requests, and passes the
results to the constructor. A class token that has no explicit provider resolves itself.

## @Injectable

`@Injectable(options?)` registers a class for resolution. A class that is never decorated cannot be injected.

| Option      | Type                         | Default       | Description                                                          |
|-------------|------------------------------|---------------|----------------------------------------------------------------------|
| `scope`     | `'singleton' \| 'transient'` | `'transient'` | Instance lifetime.                                                   |
| `providers` | `ProvidersType`              | -             | Token registry resolved on demand when a parameter requests a token. |
| `factory`   | `(...deps) => Instance`      | -             | Replaces constructor instantiation. Receives the resolved arguments. |

`@Injectable` is a plain function, so it also works without decorator syntax: `Injectable(options)(MyClass)`.
(`@Inject` is a parameter decorator and does need decorator syntax.)

## @Inject

`@Inject(token)` marks a constructor parameter with the token to resolve for it. The token is looked up in the
class's `providers`; a class token absent from the registry self-injects.

```ts
const SQL = new InjectionToken<string>('SQL');

@Injectable({ providers: [ { provide: SQL, useValue: 'SELECT * FROM users' } ] })
class Database {
    constructor(@Inject(Logger) public logger: Logger, @Inject(SQL) public sql: string) {
    }
}
```

Resolution is **by token, not by position** - the order of parameters and of `providers` is irrelevant.

## Tokens

A token is any stable key. Pick by need:

| Token            | Use it for                                | Side-effect-free | Value-typed |
|------------------|-------------------------------------------|:----------------:|:-----------:|
| class            | a class dependency (no provider needed)   |       yes        |     yes     |
| `abstract class` | an interface it also types                |       yes        |     yes     |
| `InjectionToken` | a primitive / config, with its value type |    no (`new`)    |     yes     |
| `string`         | a primitive / config, zero ceremony       |       yes        |     no      |

```ts
// InjectionToken - typed
const API_URL = new InjectionToken<string>('API_URL');

@Injectable({ providers: [ { provide: API_URL, useValue: 'https://api.example.com' } ] })
class ApiClient {
    constructor(@Inject(API_URL) private url: string) {
    }
}

// string - lightest, allocates nothing
@Injectable({ providers: [ { provide: 'API_URL', useValue: 'https://api.example.com' } ] })
class ApiClient2 {
    constructor(@Inject('API_URL') private url: string) {
    }
}

// abstract class - side-effect-free and typed for an interface
abstract class Clock {
    abstract now(): number;
}

@Injectable()
class SystemClock extends Clock {
    now() {
        return Date.now();
    }
}

@Injectable({ providers: [ { provide: Clock, useClass: SystemClock } ] })
class Scheduler {
    constructor(@Inject(Clock) private clock: Clock) {
    }
}
```

## Providers

Each provider binds a token to the value it produces.

| Form         | Example                                                   | Meaning                               |
|--------------|-----------------------------------------------------------|---------------------------------------|
| Bare class   | `UserService`                                             | Self-provided class (shorthand).      |
| `useClass`   | `{ provide: Logger, useClass: FileLogger }`               | Resolve a token to a different class. |
| `useFactory` | `{ provide: DSN, useFactory: makeDsn, deps: [ CONFIG ] }` | Call a factory with resolved `deps`.  |
| `useValue`   | `{ provide: API_KEY, useValue: 'sk-xxx' }`                | Supply a fixed value as-is.           |

`useFactory` resolves the tokens in `deps` and passes them to the factory, in order.

## Scopes

```ts

@Injectable()                        // transient (default) - new instance each time
class RequestContext {
}

inject(RequestContext) === inject(RequestContext); // false

@Injectable({ scope: 'singleton' })  // one shared, cached instance
class Config {
}

inject(Config) === inject(Config);   // true
```

The cached singleton lives on the class itself - there is no global container to reset.

## inject & forceInject

`inject(token, ...args)` resolves and constructs a class. Arguments you pass fill undecorated parameters and take
precedence over the `@Inject` token at each position:

```ts
const stub = new Logger();
inject(UserService, stub).logger === stub; // true - explicit argument wins
```

`forceInject(token, ...args)` drops any cached singleton first, so a fresh instance is always built (and becomes
the new cached instance for a singleton):

```ts
const first = inject(Config);
const fresh = forceInject(Config);

fresh === first;           // false
inject(Config) === fresh;  // true
```

## Error handling

```ts
class NotRegistered {
}

inject(NotRegistered); // throws: Cannot inject NotRegistered - not marked @Injectable

@Injectable()
class Service {
    constructor(@Inject('MISSING') v: string) {
    }
}

inject(Service);       // throws: No provider for MISSING
```

Dependency cycles throw `Circular dependency detected: A -> B -> A` rather than overflowing the stack.

## Documentation

Full guides and the complete API reference live at
**[remotex-labs.github.io/xInject](https://remotex-labs.github.io/xInject/)**.

## Contributing

Contributions are welcome! Open an [issue](https://github.com/remotex-labs/xInject/issues) or a pull request
on GitHub.

## Links

[Documentation](https://remotex-labs.github.io/xInject/),
[GitHub Repository](https://github.com/remotex-labs/xInject),
[Issue Tracker](https://github.com/remotex-labs/xInject/issues),
[npm Package](https://www.npmjs.com/package/@remotex-labs/xinject)

## License

This project is licensed under the Mozilla Public License 2.0 - see the [LICENSE](LICENSE) file for details.

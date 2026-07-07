# Release Notes

What changed in each release of `@remotex-labs/xinject`.

## v1.0.0

Initial release: a tiny, dependency-free dependency-injection container with decorators, providers, and singleton/transient scopes.

### Core

- [`@Injectable`](core/injectable): registers a class with the container, with per-class options and an optional [custom factory](core/injectable#custom-factory). The registration is readable via [`getInjectableOptions`](core/injectable#reading-the-registration).
- [`@Inject`](core/inject-decorator): marks a constructor parameter for resolution by token, with [explicit-argument overrides](core/inject-decorator#overriding-with-an-explicit-argument).
- [`inject` and `forceInject`](core/inject): resolve an instance from a class or token, with full [type inference](core/inject#type-inference).

### Providers

- [Provider shapes](providers/overview): bare class (self-provided), [`useClass`](providers/overview#useclass), [`useFactory`](providers/overview#usefactory), and [`useValue`](providers/overview#usevalue).
- [`InjectionToken`](providers/injection-token): typed tokens for injecting values and interfaces, alongside [string and symbol tokens](providers/injection-token#string-and-symbol-tokens).
- [Type guards](providers/overview#type-guards): `isProviderUseClass`, `isProviderUseValue`, `isProviderUseFactory`.

### Scopes

- [Transient (default) and singleton lifetimes](guides/scopes), with [singleton reset](guides/scopes#resetting-a-singleton).

### Types

- Exported types: `InjectableOptionsInterface`, `TokenType`, `ProviderType`, `ProvidersType`, `ProviderUseClassInterface`, `ProviderUseValueInterface`, `ProviderUseFactoryInterface`.

## See also

- [Getting Started](guide)
- [Providers](providers/overview)

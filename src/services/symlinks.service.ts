/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { ConstructorType, ConstructorLikeType } from '@interfaces/types.interface';
import type { ProviderUseFactoryInterface } from '@services/interfaces/symlinks-service.interface';
import type { TokenType, ProviderType, ProvidersType } from '@services/interfaces/symlinks-service.interface';
import type { ProviderUseClassInterface, ProviderUseValueInterface } from '@services/interfaces/symlinks-service.interface';
import type { InjectableOptionsInterface, MetadataCarrierInterface } from '@services/interfaces/symlinks-service.interface';

/**
 * Imports
 */

import { hasProviderKey } from '@components/object.component';

/**
 * Per-class metadata key holding the `@Injectable` options.
 *
 * @remarks
 * Module-private symbol.
 * Storing metadata on the class (rather than in a shared module-level map) keeps the container free of global mutable state,
 * and lets each class carry its own registration.
 *
 * @since 1.0.0
 */

export const METADATA = Symbol('xinject.injectable');

/**
 * Per-class metadata key holding the cached singleton instance.
 *
 * @remarks
 * Module-private symbol.
 * Present as an own property only after a `singleton`-scoped class has been resolved once.
 *
 * @since 1.0.0
 */

export const SINGLETON = Symbol('xinject.singleton');

/**
 * Per-class metadata key holding the `@Inject` parameter-token map.
 *
 * @remarks
 * Module-private symbol.
 * Maps a constructor parameter index to the token resolved at that position.
 * Present as an own property only after at least one constructor parameter has been decorated with `@Inject`.
 *
 * @since 1.0.0
 */

export const INJECT = Symbol('xinject.inject');

/**
 * Renders a resolution token as a readable name for error messages.
 *
 * @param token - The token being resolved.
 * @returns The token's `name` when it is a class, otherwise its `String` form (an `InjectionToken` prints
 *          as `InjectionToken(description)`).
 *
 * @since 1.0.0
 */

function tokenName(token: unknown): string {
    return (token as { name?: string }).name ?? String(token);
}

/**
 * Type guard that checks whether a provider binds a class.
 *
 * @param provider - The provider to check.
 * @returns `true` if the provider is a {@link ProviderUseClassInterface}.
 *
 * @see ProviderUseClassInterface
 * @since 1.0.0
 */

export function isProviderUseClass(provider: unknown): provider is ProviderUseClassInterface {
    return hasProviderKey(provider, 'useClass');
}

/**
 * Type guard that checks whether a provider binds a factory function.
 *
 * @param provider - The provider to check.
 * @returns `true` if the provider is a {@link ProviderUseFactoryInterface}.
 *
 * @see ProviderUseFactoryInterface
 * @since 1.0.0
 */

export function isProviderUseFactory(provider: unknown): provider is ProviderUseFactoryInterface {
    return hasProviderKey(provider, 'useFactory');
}

/**
 * Type guard that checks whether a provider binds a value.
 *
 * @param provider - The provider to check.
 * @returns `true` if the provider is a {@link ProviderUseValueInterface}.
 *
 * @see ProviderUseValueInterface
 * @since 1.0.0
 */

export function isProviderUseValue(provider: unknown): provider is ProviderUseValueInterface {
    return hasProviderKey(provider, 'useValue');
}

/**
 * Reads the `@Injectable` options recorded on a class.
 *
 * @param token - The class to inspect.
 * @returns The registered options, or `undefined` when the class was never decorated with `@Injectable`.
 *
 * @remarks
 * Reads the class's own metadata only, so a subclass is not mistaken for an injectable via inheritance.
 *
 * @see Injectable
 * @since 1.0.0
 */

export function getInjectableOptions(token: ConstructorType): InjectableOptionsInterface | undefined {
    const carrier = token as unknown as MetadataCarrierInterface;

    return Object.hasOwn(carrier, METADATA) ? carrier[METADATA] : undefined;
}

/**
 * Class decorator that registers a class for resolution by `inject`.
 *
 * @param options - Scope, factory, and provider metadata for the class.
 *
 * @remarks
 * Records `options` on the class so `inject` can construct it and resolve the tokens its constructor requests through `@Inject`.
 * Apply it to any class resolved through `inject` or `forceInject`; without it, `inject` throws.
 *
 * @example <caption>Plain injectable</caption>
 * ```ts
 * @Injectable()
 * class OrderService {}
 *
 * const service = inject(OrderService);
 * ```
 *
 * @example <caption>With scope and token providers</caption>
 * ```ts
 * @Injectable({ scope: 'singleton', providers: [{ provide: SQL, useValue: 'SELECT 1' }] })
 * class Database {
 *     constructor(@Inject(SQL) private sql: string) {}
 * }
 * ```
 *
 * @see inject
 * @see InjectableOptionsInterface
 *
 * @since 1.0.0
 */

export function Injectable<T extends ConstructorType = ConstructorType>(options?: InjectableOptionsInterface<T>) {
    return (target: T): void => {
        (target as unknown as MetadataCarrierInterface)[METADATA] = (options ?? {}) as InjectableOptionsInterface;
    };
}

/**
 * Constructor-parameter decorator that selects which token to inject for that parameter.
 *
 * @param token - The {@link TokenType} to resolve and pass as the decorated constructor argument.
 *
 * @remarks
 * Records `token` against the parameter's index on the class,
 * so `inject` resolves that position from the class's `providers` registry
 * (or, for a class token absent from the registry, by injecting it directly).
 * An explicit argument passed to `inject` still wins over the decorator.
 * Works without `reflect-metadata`, since the token is given explicitly rather than read from emitted type metadata.
 *
 * @example
 * ```ts
 * @Injectable({ providers: [{ provide: SQL, useValue: 'SELECT * FROM users' }] })
 * class Database {
 *     constructor(@Inject(Logger) private logger: Logger, @Inject(SQL) private sql: string) {}
 * }
 *
 * const db = inject(Database);
 * ```
 *
 * @see inject
 * @see Injectable
 *
 * @since 1.0.0
 */

export function Inject(token: TokenType) {
    return (target: object, _propertyKey: string | symbol | undefined, parameterIndex: number): void => {
        const carrier = target as unknown as MetadataCarrierInterface;
        const params = Object.hasOwn(carrier, INJECT) ? carrier[INJECT] as Record<number, TokenType> : {};

        params[parameterIndex] = token;
        carrier[INJECT] = params;
    };
}

/**
 * Builds a token lookup map from a class's `providers` array.
 *
 * @param providers - The provider registry declared on `@Injectable`.
 * @returns A map from each provider's token to its binding; empty when no providers are declared.
 *
 * @remarks
 * A bare class entry is keyed by the class itself (self-provided); every other entry is keyed by its `provide`.
 *
 * @since 1.0.0
 */

function buildRegistry(providers?: ProvidersType): Map<TokenType, ProviderType> {
    const registry = new Map<TokenType, ProviderType>();
    for (const provider of providers ?? []) {
        registry.set(typeof provider === 'function' ? provider : provider.provide, provider);
    }

    return registry;
}

/**
 * Resolves a single token to its injected value using the active registry.
 *
 * @param token - The token to resolve.
 * @param registry - The token lookup map of the class currently being constructed.
 * @param path - The active resolution path, threaded into nested resolutions for cycle detection.
 * @returns The resolved value for the token.
 *
 * @throws Error - When the token has no provider and is not a directly-injectable class.
 *
 * @remarks
 * A token found in the registry resolves through its binding.
 * A class token that is absent from the registry self-injects, so a plain class dependency needs no explicit provider entry.
 *
 * @see resolveBinding
 * @since 1.0.0
 */

function resolveToken(token: TokenType, registry: Map<TokenType, ProviderType>, path: Set<unknown>): unknown {
    const binding = registry.get(token);
    if (binding) return resolveBinding(token, binding, registry, path);
    if (typeof token === 'function') return injectInternal(token as ConstructorType, [], path);

    throw new Error(`No provider for ${ tokenName(token) }`);
}

/**
 * Resolves a provider binding to its value.
 *
 * @param token - The token the binding is registered against, used for factory cycle detection.
 * @param binding - The provider binding to resolve.
 * @param registry - The token lookup map used to resolve the binding's own dependencies.
 * @param path - The active resolution path, threaded into nested resolutions for cycle detection.
 * @returns The constructed instance, factory result, or literal value.
 *
 * @throws Error - When a dependency cycle is detected through a factory's `deps`.
 * @throws Error - When the binding matches none of the supported shapes.
 *
 * @see resolveToken
 * @since 1.0.0
 */

function resolveBinding(token: TokenType, binding: ProviderType, registry: Map<TokenType, ProviderType>, path: Set<unknown>): unknown {
    if (typeof binding === 'function') return injectInternal(binding, [], path);
    if (isProviderUseValue(binding)) return binding.useValue;
    if (isProviderUseClass(binding)) return injectInternal(binding.useClass, [], path);

    if (isProviderUseFactory(binding)) {
        if (path.has(token)) {
            const chain = [ ...path, token ].map(tokenName).join(' -> ');

            throw new Error(`Circular dependency detected: ${ chain }`);
        }

        const branch = new Set(path).add(token);

        return binding.useFactory(...(binding.deps ?? []).map(dep => resolveToken(dep, registry, branch)));
    }

    throw new Error(`Unknown provider type: ${ typeof binding }`);
}

/**
 * Builds the ordered constructor arguments for a class from explicit args and `@Inject` tokens.
 *
 * @param injectParams - Per-parameter tokens recorded by `@Inject`, keyed by parameter index.
 * @param registry - The class's token lookup map, used to resolve each `@Inject` token.
 * @param args - Explicit arguments passed to `inject`; each wins over the `@Inject` token at its index.
 * @param path - The active resolution path, threaded into nested resolutions for cycle detection.
 * @returns The fully resolved argument list, in constructor-parameter order.
 *
 * @remarks
 * For each position the precedence is: explicit `args`, then the `@Inject` token.
 * Positions with neither resolve to `undefined`, matching a plain `new` call with missing arguments.
 *
 * @see Inject
 * @see resolveToken
 *
 * @since 1.0.0
 */

function resolveConstructorArgs(
    injectParams: Record<number, TokenType> | undefined,
    registry: Map<TokenType, ProviderType>,
    args: Array<unknown>,
    path: Set<unknown>
): Array<unknown> {
    const injectIndexes = injectParams ? Object.keys(injectParams).map(Number) : [];
    const length = Math.max(args.length, injectIndexes.length ? Math.max(...injectIndexes) + 1 : 0);

    const resolved: Array<unknown> = [];
    for (let i = 0; i < length; i++) {
        if (i < args.length) resolved.push(args[i]);
        else if (injectParams && i in injectParams) resolved.push(resolveToken(injectParams[i], registry, path));
        else resolved.push(undefined);
    }

    return resolved;
}

/**
 * Resolves and instantiates a class with its dependencies.
 *
 * @param token - The constructor function or class to instantiate.
 * @param args - Optional arguments passed to the constructor, filling undecorated parameters and overriding
 *               the `@Inject` token at each position.
 * @returns An instance of the class with all dependencies injected.
 *
 * @throws Error - When the class was not registered with `@Injectable`.
 * @throws Error - When a requested token has no provider, or a dependency cycle is detected.
 *
 * @example
 * ```ts
 * @Injectable({ scope: 'singleton' })
 * class MyService {}
 *
 * const instance = inject(MyService);
 * ```
 *
 * @see Injectable
 * @see Inject
 *
 * @since 1.0.0
 */

export function inject<T, Args extends Array<unknown>>(token: ConstructorLikeType<T, Args>, ...args: Partial<Args>): T {
    return injectInternal<T>(token as unknown as ConstructorType, args as Array<unknown>, new Set());
}

/**
 * Resolves and constructs a class, threading the active resolution path for cycle detection.
 *
 * @param token - The constructor function or class to instantiate.
 * @param args - Explicit constructor arguments; each one wins over the `@Inject` token for its position.
 * @param path - The set of tokens already being resolved on the current branch, used to detect cycles.
 * @returns The constructed, or cached singleton, instance.
 *
 * @throws Error - When the class was not registered with `@Injectable`.
 * @throws Error - When a dependency cycle is detected during resolution.
 *
 * @remarks
 * Carries no module-level state:
 * the resolution path is passed down the call chain and copied at each hop,
 * so sibling branches and nested resolutions never share mutable state.
 *
 * @see inject
 * @since 1.0.0
 */

function injectInternal<T>(token: ConstructorType, args: Array<unknown>, path: Set<unknown>): T {
    const carrier = token as unknown as MetadataCarrierInterface;
    if (Object.hasOwn(carrier, SINGLETON)) return carrier[SINGLETON] as T;

    const metadata = getInjectableOptions(token);
    if (!metadata) throw new Error(`Cannot inject ${ tokenName(token) } - not marked @Injectable`);

    if (path.has(token)) {
        const chain = [ ...path, token ].map(tokenName).join(' -> ');

        throw new Error(`Circular dependency detected: ${ chain }`);
    }

    const branch = new Set(path).add(token);
    const registry = buildRegistry(metadata.providers);
    const resolvedArgs = resolveConstructorArgs(carrier[INJECT], registry, args, branch);
    const instance: T = metadata.factory
        ? metadata.factory(...resolvedArgs) as T
        : new token(...resolvedArgs) as T;

    if (metadata.scope === 'singleton') carrier[SINGLETON] = instance;

    return instance;
}

/**
 * Forces instantiation of a class, bypassing any existing singleton instance.
 *
 * @param token - The constructor function or class to instantiate.
 * @param args - Optional arguments passed to the constructor, filling undecorated parameters and overriding
 *               the `@Inject` token at each position.
 * @returns A new instance of the class, even if a singleton instance already exists.
 *
 * @remarks
 * Drops any cached singleton for the class, then delegates to `inject`, so a fresh instance is always built.
 *
 * @example
 * ```ts
 * @Injectable({ scope: 'singleton' })
 * class MyService {}
 *
 * const freshInstance = forceInject(MyService);
 * ```
 *
 * @see inject
 * @since 1.0.0
 */

export function forceInject<T, Args extends Array<unknown>>(token: ConstructorLikeType<T, Args>, ...args: Partial<Args>): T {
    delete (token as unknown as MetadataCarrierInterface)[SINGLETON];

    return inject<T, Args>(token, ...args);
}

/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { InjectionToken } from '@services/injection-token.service';
import type { INJECT, METADATA, SINGLETON } from '@services/symlinks.service';
import type { FunctionType, ConstructorType, FunctionLikeType, AbstractConstructorType } from '@interfaces/types.interface';

/**
 * A key a provider can be registered against and requested with `@Inject`: a class, an `abstract class`, or an
 * {@link InjectionToken}.
 *
 * @typeParam T - The type the token resolves to.
 *
 * @remarks
 * A concrete class is its own token (it self-provides).
 * An `abstract class` serves as a token for an interface it also types, with no runtime allocation.
 * An {@link InjectionToken} covers primitives and config objects, carrying their value type.
 * A `string` or `symbol` is the lightest key - a string literal allocates nothing at all - but it carries no value type.
 * Name such a key uniquely; keys are scoped to a single class's `providers`, which keeps collisions local.
 *
 * @see InjectionToken
 * @since 1.0.0
 */

export type TokenType<T = unknown> = ConstructorType | AbstractConstructorType | InjectionToken<T> | string | symbol;

/**
 * Provider that binds a token to a fixed, pre-built value.
 *
 * @typeParam T - The type of the provided value.
 *
 * @remarks
 * Use this for a value that already exists - a config object, constant, or ready-made instance.
 * It is provided as-is, with no instantiation or dependency resolution.
 *
 * @example
 * ```ts
 * { provide: API_URL, useValue: 'https://api.example.com' }
 * ```
 *
 * @see ProvidersType
 * @since 1.0.0
 */

export interface ProviderUseValueInterface<T = unknown> {
    /**
     * The token this binding resolves.
     *
     * @since 1.0.0
     */

    provide: TokenType<T>;

    /**
     * The literal value provided when the token is resolved.
     *
     * @since 1.0.0
     */

    useValue: T;
}

/**
 * Provider that binds a token to a class, instantiating it on resolution.
 *
 * @typeParam T - The type the token resolves to.
 *
 * @remarks
 * Use this to swap or redirect an implementation - the token resolves to `useClass` instead of itself.
 * The class is resolved through `inject`, so it carries its own `@Injectable` metadata and dependencies.
 *
 * @example
 * ```ts
 * { provide: Logger, useClass: FileLogger }
 * ```
 *
 * @see ProvidersType
 * @since 1.0.0
 */

export interface ProviderUseClassInterface<T = unknown> {
    /**
     * The token this binding resolves.
     *
     * @since 1.0.0
     */

    provide: TokenType<T>;

    /**
     * The class constructor used to create the instance.
     *
     * @since 1.0.0
     */

    useClass: ConstructorType;
}

/**
 * Provider that binds a token to the return value of a factory function.
 *
 * @typeParam T - The type the token resolves to.
 *
 * @remarks
 * Use this when the value needs creation logic rather than a plain `new`.
 * The factory runs and its return value becomes the provided value;
 * declared `deps` are resolved and passed to it as arguments, in order.
 *
 * @example
 * ```ts
 * {
 *   provide: EMAIL_SERVICE,
 *   useFactory: (logger, config) => new EmailService(logger, config),
 *   deps: [ LoggerService, APP_CONFIG ]
 * }
 * ```
 *
 * @see ProvidersType
 * @since 1.0.0
 */

export interface ProviderUseFactoryInterface<T = unknown> {
    /**
     * The token this binding resolves.
     *
     * @since 1.0.0
     */

    provide: TokenType<T>;

    /**
     * The factory function called to produce the provided value.
     *
     * @remarks
     * Receives the resolved `deps` as arguments, in declaration order.
     *
     * @since 1.0.0
     */

    useFactory: FunctionType;

    /**
     * Optional tokens resolved and passed to the factory as arguments.
     *
     * @since 1.0.0
     */

    deps?: Array<TokenType>;
}

/**
 * A single provider entry: a bare class constructor (self-provided), or one of the `useValue`,
 * `useClass`, or `useFactory` bindings.
 *
 * @remarks
 * A bare `ConstructorType` is shorthand for `{ provide: TheClass, useClass: TheClass }`.
 *
 * @see ProviderUseValueInterface
 * @see ProviderUseClassInterface
 * @see ProviderUseFactoryInterface
 *
 * @since 1.0.0
 */

export type ProviderType =
    ConstructorType | ProviderUseValueInterface | ProviderUseClassInterface | ProviderUseFactoryInterface;

/**
 * A token registry accepted in an `@Injectable` `providers` array.
 *
 * @remarks
 * Each entry is a {@link ProviderType}, keyed by its token,
 * and resolved on demand when a constructor parameter requests that token via `@Inject`.
 * Order is irrelevant - resolution is by token, not position.
 *
 * @example
 * ```ts
 * const providers: ProvidersType = [
 *   UserService,
 *   { provide: Logger, useClass: FileLogger },
 *   { provide: CACHE, useFactory: createCache, deps: [ REDIS_CONFIG ] },
 *   { provide: ENV, useValue: 'development' as const }
 * ];
 * ```
 *
 * @see ProviderType
 * @since 1.0.0
 */

export type ProvidersType = Array<ProviderType>;

/**
 * Configuration for the `@Injectable` decorator.
 *
 * @remarks
 * Controls how an injectable class is created and how long its instance lives.
 *
 * @example <caption>Standard singleton</caption>
 * ```ts
 * @Injectable({ scope: 'singleton' })
 * class OrderService {}
 * ```
 *
 * @example <caption>Token providers</caption>
 * ```ts
 * @Injectable({ providers: [{ provide: SQL, useValue: 'SELECT * FROM users' }] })
 * class Database {
 *   constructor(@Inject(SQL) sql: string) {}
 * }
 * ```
 *
 * @see ProvidersType
 * @since 1.0.0
 */

export interface InjectableOptionsInterface<T extends ConstructorType = ConstructorType> {
    /**
     * Defines the instance lifetime.
     *
     * @remarks
     * - `singleton`: one shared instance for the entire container
     * - `transient`: a new instance created on every resolution
     *
     * @defaultValue 'transient'
     * @since 1.0.0
     */

    scope?: 'singleton' | 'transient';

    /**
     * Custom factory that replaces default constructor-based instantiation.
     *
     * @remarks
     * Receives the resolved constructor arguments in order.
     *
     * @since 1.0.0
     */

    factory?: FunctionLikeType<InstanceType<T>, ConstructorParameters<T>>;

    /**
     * The token registry available while resolving this specific class.
     *
     * @since 1.0.0
     */

    providers?: ProvidersType;
}

/**
 * The private shape a class takes on once it enters the injection pipeline.
 *
 * @remarks
 * xInject records per-class state on the constructor itself rather than in a shared module-level registry,
 * which keeps the container free of global mutable state and lets each class carry its own registration.
 * This interface types those slots so internal helpers can read and write them safely.
 *
 * Each slot is keyed by a module-private symbol ({@link METADATA}, {@link SINGLETON}, {@link INJECT}),
 * so they never collide with user properties and stay invisible to ordinary enumeration.
 * None is present until the class is decorated or first resolved,
 * so callers must probe with `Object.hasOwn` rather than trusting the optional type.
 *
 * @see METADATA
 * @see SINGLETON
 * @see INJECT
 *
 * @since 1.0.0
 */

export interface MetadataCarrierInterface {
    /**
     * The `@Injectable` options recorded on the class.
     *
     * @remarks
     * Written by the `Injectable` decorator and read by `inject`.
     * Present as an own property only after the class has been decorated.
     *
     * @see InjectableOptionsInterface
     * @since 1.0.0
     */

    [METADATA]?: InjectableOptionsInterface;

    /**
     * The cached singleton instance for the class.
     *
     * @remarks
     * Written by `inject` the first time a `singleton`-scoped class is resolved, and removed by `forceInject`.
     * Present as an own property only while a cached instance exists.
     *
     * @since 1.0.0
     */

    [SINGLETON]?: unknown;

    /**
     * The `@Inject` parameter-token map recorded on the class.
     *
     * @remarks
     * Maps a constructor parameter index to the token resolved at that position.
     * Written by the `Inject` decorator and read by `inject`.
     * Present as an own property only after a parameter has been decorated.
     *
     * @see INJECT
     * @since 1.0.0
     */

    [INJECT]?: Record<number, TokenType>;
}

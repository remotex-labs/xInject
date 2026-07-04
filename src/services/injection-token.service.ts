/**
 * A typed token used to inject a value that is not a class - an interface, primitive, or config object.
 *
 * @typeParam T - The type of the value this token resolves to.
 *
 * @remarks
 * Interfaces and primitives have no runtime identity, so they cannot serve as injection keys on their own.
 * An `InjectionToken` supplies a stable, unique object identity to register a provider against and request with `@Inject`,
 * while carrying the resolved value's type for full type safety.
 *
 * @example
 * ```ts
 * const API_URL = new InjectionToken<string>('API_URL');
 *
 * @Injectable({ providers: [{ provide: API_URL, useValue: 'https://api.example.com' }] })
 * class ApiClient {
 *     constructor(@Inject(API_URL) private url: string) {}
 * }
 * ```
 *
 * @since 1.0.0
 */

export class InjectionToken<T> {
    /**
     * Phantom field carrying the token's value type; never assigned at runtime.
     *
     * @remarks
     * Present only so the compiler retains `T` on the token instance. Reading it is undefined behaviour.
     *
     * @since 1.0.0
     */

    declare readonly type: T;

    /**
     * Creates a uniquely-identified injection token.
     *
     * @param description - Human-readable label used in error messages and {@link toString}.
     *
     * @since 1.0.0
     */

    constructor(public readonly description: string) {}

    /**
     * Returns a readable representation of the token for diagnostics.
     *
     * @returns The token rendered as `InjectionToken(description)`.
     *
     * @since 1.0.0
     */

    toString(): string {
        return `InjectionToken(${ this.description })`;
    }
}

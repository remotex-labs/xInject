/**
 * Checks whether a value is a non-null object that owns (or inherits) a given key.
 *
 * @template K - The property key to probe for.
 *
 * @param value - The value to inspect.
 * @param key - The property key that must be present.
 * @returns `true` when `value` is a non-null object exposing `key`.
 *
 * @remarks
 * Narrows `value` to a record carrying `key`, so provider type guards can branch on the
 * discriminating property (`useClass`, `useFactory`, `useValue`) with full type safety.
 * Functions and primitives are rejected, since providers are always plain objects.
 *
 * @example
 * ```ts
 * hasProviderKey({ useValue: 1 }, 'useValue'); // true
 * hasProviderKey(() => {}, 'useValue');        // false
 * hasProviderKey(null, 'useValue');            // false
 * ```
 *
 * @since 1.0.0
 */

export function hasProviderKey<K extends string>(value: unknown, key: K): value is Record<K, unknown> {
    return typeof value === 'object' && value !== null && key in value;
}

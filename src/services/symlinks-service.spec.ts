/**
 * Imports
 */

import { InjectionToken } from './injection-token.service';
import { isProviderUseClass, isProviderUseValue, isProviderUseFactory } from './symlinks.service';
import { inject, Inject, Injectable, forceInject, getInjectableOptions } from './symlinks.service';

/**
 * Tests
 *
 * @remarks
 * No global teardown is needed: metadata and singletons live on each test's own class, so state never leaks
 * between tests.
 */

describe('symlinks.service', () => {
    describe('InjectionToken', () => {
        test('stringifies with its description', () => {
            expect(String(new InjectionToken<string>('API_URL'))).toBe('InjectionToken(API_URL)');
        });
    });

    describe('provider type guards', () => {
        test('isProviderUseClass returns true only for a useClass binding', () => {
            expect(isProviderUseClass({ provide: class {}, useClass: class {} })).toBe(true);
            expect(isProviderUseClass({ provide: class {}, useValue: 1 })).toBe(false);
            expect(isProviderUseClass(null)).toBe(false);
            expect(isProviderUseClass(() => {})).toBe(false);
        });

        test('isProviderUseValue returns true only for a useValue binding', () => {
            expect(isProviderUseValue({ provide: class {}, useValue: 1 })).toBe(true);
            expect(isProviderUseValue({ provide: class {}, useValue: undefined })).toBe(true);
            expect(isProviderUseValue({ provide: class {}, useClass: class {} })).toBe(false);
            expect(isProviderUseValue(null)).toBe(false);
        });

        test('isProviderUseFactory returns true only for a useFactory binding', () => {
            expect(isProviderUseFactory({ provide: class {}, useFactory: (): number => 1 })).toBe(true);
            expect(isProviderUseFactory({ provide: class {}, useValue: 1 })).toBe(false);
            expect(isProviderUseFactory(null)).toBe(false);
        });
    });

    describe('Injectable', () => {
        test('records its options on the class', () => {
            @Injectable({ scope: 'singleton' })
            class Service {}

            expect(getInjectableOptions(Service)?.scope).toBe('singleton');
        });

        test('records an empty options object when none are given', () => {
            @Injectable()
            class Service {}

            expect(getInjectableOptions(Service)).toEqual({});
        });

        test('leaves an undecorated class without options', () => {
            class Service {}

            expect(getInjectableOptions(Service)).toBeUndefined();
        });
    });

    describe('inject', () => {
        test('throws when the class is not marked @Injectable', () => {
            class NotRegistered {}

            expect(() => inject(NotRegistered)).toThrow('not marked @Injectable');
        });

        test('instantiates a class with no dependencies', () => {
            @Injectable()
            class Service {}

            expect(inject(Service)).toBeInstanceOf(Service);
        });

        test('returns the same instance for a singleton scope', () => {
            @Injectable({ scope: 'singleton' })
            class Service {}

            expect(inject(Service)).toBe(inject(Service));
        });

        test('returns a fresh instance when not a singleton', () => {
            @Injectable()
            class Service {}

            expect(inject(Service)).not.toBe(inject(Service));
        });

        test('uses a custom factory instead of the constructor', () => {
            const made = { tag: 'factory' };
            @Injectable({ factory: () => made as any })
            class Service {}

            expect(inject(Service)).toBe(made);
        });

        test('fills undecorated constructor params from explicit args', () => {
            @Injectable()
            class Api {
                constructor(public url: string) {}
            }

            expect(inject(Api, 'https://example.com').url).toBe('https://example.com');
        });

        test('shares one singleton instance across every dependent', () => {
            @Injectable({ scope: 'singleton' })
            class Config {}
            @Injectable()
            class A {
                constructor(@Inject(Config) public config: Config) {}
            }
            @Injectable()
            class B {
                constructor(@Inject(Config) public config: Config) {}
            }

            expect(inject(A).config).toBe(inject(B).config);
        });

        test('passes the resolved arguments to a custom factory', () => {
            const NAME = new InjectionToken<string>('NAME');
            @Injectable({
                factory: (name: string) => ({ greeting: `hi ${ name }` }) as any,
                providers: [{ provide: NAME, useValue: 'sam' }]
            })
            class Greeter {
                constructor(@Inject(NAME) public name: string) {}
            }

            expect((inject(Greeter) as any).greeting).toBe('hi sam');
        });
    });

    describe('@Inject', () => {
        test('injects a class dependency without an explicit provider', () => {
            @Injectable()
            class Database {}
            @Injectable()
            class UserService {
                constructor(@Inject(Database) public db: Database) {}
            }

            expect(inject(UserService).db).toBeInstanceOf(Database);
        });

        test('injects an InjectionToken value from providers', () => {
            const SQL = new InjectionToken<string>('SQL');
            @Injectable({ providers: [{ provide: SQL, useValue: 'SELECT 1' }] })
            class Database {
                constructor(@Inject(SQL) public sql: string) {}
            }

            expect(inject(Database).sql).toBe('SELECT 1');
        });

        test('mixes class and token injection in any order', () => {
            const SQL = new InjectionToken<string>('SQL');
            @Injectable()
            class Logger {}
            @Injectable({ providers: [{ provide: SQL, useValue: 'SELECT * FROM users' }] })
            class Database {
                constructor(@Inject(Logger) public logger: Logger, @Inject(SQL) public sql: string) {}
            }

            const db = inject(Database);

            expect(db.logger).toBeInstanceOf(Logger);
            expect(db.sql).toBe('SELECT * FROM users');
        });

        test('swaps an implementation via provide/useClass', () => {
            @Injectable()
            class Logger {
                name = 'real';
            }
            @Injectable()
            class MockLogger {
                name = 'mock';
            }
            @Injectable({ providers: [{ provide: Logger, useClass: MockLogger }] })
            class Service {
                constructor(@Inject(Logger) public logger: Logger) {}
            }

            expect((inject(Service).logger as MockLogger).name).toBe('mock');
        });

        test('resolves a useFactory with its deps', () => {
            const CONFIG = new InjectionToken<{ n: number }>('CONFIG');
            const RESULT = new InjectionToken<number>('RESULT');
            @Injectable({
                providers: [
                    { provide: CONFIG, useValue: { n: 41 } },
                    { provide: RESULT, useFactory: (config: { n: number }): number => config.n + 1, deps: [ CONFIG ] }
                ]
            })
            class Service {
                constructor(@Inject(RESULT) public result: number) {}
            }

            expect(inject(Service).result).toBe(42);
        });

        test('throws when a requested token has no provider', () => {
            const MISSING = new InjectionToken<string>('MISSING');
            @Injectable()
            class Service {
                constructor(@Inject(MISSING) public value: string) {}
            }

            expect(() => inject(Service)).toThrow('No provider for InjectionToken(MISSING)');
        });

        test('injects a string-token value from providers', () => {
            @Injectable({ providers: [{ provide: 'API_URL', useValue: 'https://example.com' }] })
            class ApiClient {
                constructor(@Inject('API_URL') public url: string) {}
            }

            expect(inject(ApiClient).url).toBe('https://example.com');
        });

        test('throws when a string token has no provider', () => {
            @Injectable()
            class Service {
                constructor(@Inject('MISSING') public value: string) {}
            }

            expect(() => inject(Service)).toThrow('No provider for MISSING');
        });

        test('injects an abstract-class token with no runtime token allocation', () => {
            abstract class Clock {
                abstract now(): number;
            }
            @Injectable()
            class SystemClock extends Clock {
                now(): number {
                    return 42;
                }
            }
            @Injectable({ providers: [{ provide: Clock, useClass: SystemClock }] })
            class Scheduler {
                constructor(@Inject(Clock) public clock: Clock) {}
            }

            expect(inject(Scheduler).clock.now()).toBe(42);
        });

        test('injects a symbol-token value from providers', () => {
            const SQL = Symbol('SQL');
            @Injectable({ providers: [{ provide: SQL, useValue: 'SELECT 1' }] })
            class Database {
                constructor(@Inject(SQL) public sql: string) {}
            }

            expect(inject(Database).sql).toBe('SELECT 1');
        });

        test('resolves a bare class provider (self-provided shorthand)', () => {
            @Injectable()
            class Database {}
            @Injectable({ providers: [ Database ] })
            class UserService {
                constructor(@Inject(Database) public db: Database) {}
            }

            expect(inject(UserService).db).toBeInstanceOf(Database);
        });

        test('resolves a useFactory that declares no deps', () => {
            const NOW = new InjectionToken<number>('NOW');
            @Injectable({ providers: [{ provide: NOW, useFactory: (): number => 7 }] })
            class Service {
                constructor(@Inject(NOW) public now: number) {}
            }

            expect(inject(Service).now).toBe(7);
        });

        test('resolves a useClass target together with its own dependencies', () => {
            const LOGGER = new InjectionToken<FileLogger>('LOGGER');
            @Injectable()
            class Transport {}
            @Injectable()
            class FileLogger {
                constructor(@Inject(Transport) public transport: Transport) {}
            }
            @Injectable({ providers: [{ provide: LOGGER, useClass: FileLogger }] })
            class Service {
                constructor(@Inject(LOGGER) public logger: FileLogger) {}
            }

            const service = inject(Service);

            expect(service.logger).toBeInstanceOf(FileLogger);
            expect(service.logger.transport).toBeInstanceOf(Transport);
        });

        test('throws on a provider that matches no known shape', () => {
            const TOKEN = new InjectionToken<unknown>('TOKEN');
            @Injectable({ providers: [ { provide: TOKEN } as any ] })
            class Service {
                constructor(@Inject(TOKEN) public value: unknown) {}
            }

            expect(() => inject(Service)).toThrow('Unknown provider type');
        });

        test('an explicit argument still overrides the @Inject token', () => {
            @Injectable()
            class Logger {}
            @Injectable()
            class Service {
                constructor(@Inject(Logger) public logger: Logger) {}
            }

            const custom = new Logger();

            expect(inject(Service, custom).logger).toBe(custom);
        });

        test('overrides one @Inject position by argument while others still resolve', () => {
            const SQL = new InjectionToken<string>('SQL');
            @Injectable()
            class Logger {}
            @Injectable({ providers: [{ provide: SQL, useValue: 'default' }] })
            class Database {
                constructor(@Inject(Logger) public logger: Logger, @Inject(SQL) public sql: string) {}
            }

            const stub = new Logger();
            const db = inject(Database, stub);

            expect(db.logger).toBe(stub);
            expect(db.sql).toBe('default');
        });
    });

    describe('circular dependencies', () => {
        test('throws with the dependency path for a factory cycle', () => {
            const A = new InjectionToken<unknown>('A');
            const B = new InjectionToken<unknown>('B');
            @Injectable({
                providers: [
                    { provide: A, useFactory: (b: unknown): unknown => b, deps: [ B ] },
                    { provide: B, useFactory: (a: unknown): unknown => a, deps: [ A ] }
                ]
            })
            class Service {
                constructor(@Inject(A) public value: unknown) {}
            }

            expect(() => inject(Service)).toThrow('Circular dependency detected');
        });

        test('allows the same dependency on separate branches (diamond)', () => {
            @Injectable()
            class Leaf {}
            @Injectable()
            class Left {
                constructor(@Inject(Leaf) public leaf: Leaf) {}
            }
            @Injectable()
            class Right {
                constructor(@Inject(Leaf) public leaf: Leaf) {}
            }
            @Injectable()
            class Root {
                constructor(@Inject(Left) public left: Left, @Inject(Right) public right: Right) {}
            }

            const root = inject(Root);

            expect(root.left.leaf).toBeInstanceOf(Leaf);
            expect(root.right.leaf).toBeInstanceOf(Leaf);
        });
    });

    describe('forceInject', () => {
        test('bypasses an existing singleton and creates a fresh instance', () => {
            @Injectable({ scope: 'singleton' })
            class Service {}

            const first = inject(Service);
            const forced = forceInject(Service);

            expect(forced).not.toBe(first);
            expect(forced).toBeInstanceOf(Service);
            expect(inject(Service)).toBe(forced);
        });

        test('builds a fresh instance for a transient class', () => {
            @Injectable()
            class Service {}

            const forced = forceInject(Service);

            expect(forced).toBeInstanceOf(Service);
            expect(forceInject(Service)).not.toBe(forced);
        });
    });
});

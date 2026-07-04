/**
 * Exports Types
 */

export type * from '@interfaces/types.interface';
export type { InjectableOptionsInterface } from '@services/interfaces/symlinks-service.interface';
export type { ProviderUseFactoryInterface } from '@services/interfaces/symlinks-service.interface';
export type { TokenType, ProviderType, ProvidersType } from '@services/interfaces/symlinks-service.interface';
export type { ProviderUseClassInterface, ProviderUseValueInterface } from '@services/interfaces/symlinks-service.interface';

/**
 * Exports
 */

export { InjectionToken } from '@services/injection-token.service';
export { isProviderUseClass, isProviderUseValue, isProviderUseFactory } from '@services/symlinks.service';
export { Inject, Injectable, inject, forceInject, getInjectableOptions } from '@services/symlinks.service';

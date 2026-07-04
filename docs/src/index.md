---
layout: home
title: 'xInject'
titleTemplate: 'A tiny dependency-injection container for TypeScript'
hero:
    name: 'xInject'
    text: 'Dependency injection for TypeScript'
    tagline: Decorate a class, declare its providers, and resolve it with full type safety - no global container.
    actions:
        - theme: brand
          text: Get Started
          link: ./guide
        - theme: alt
          text: View on GitHub
          link: https://github.com/remotex-labs/xInject
    image:
        src: /logo.png
        alt: 'xInject logo'
features:
    - icon: 💉
      title: Decorator-driven
      details: Mark a class with @Injectable, declare each dependency with @Inject, and resolve it with inject.
    - icon: 🧩
      title: Flexible providers
      details: Bind any token to a class, useClass, useFactory, or useValue - resolved by token, not by position.
    - icon: 🏷️
      title: Typed tokens
      details: Inject interfaces, primitives, and config through a typed InjectionToken - no reflect-metadata needed.
    - icon: ♻️
      title: Scopes
      details: Choose singleton for one shared instance or transient for a fresh instance on every resolution.
    - icon: 🌱
      title: No global state
      details: Metadata and singletons live on the class itself, so there is no shared module-level container to reset.
    - icon: 🏭
      title: Custom factories
      details: Replace constructor instantiation with a factory that receives the resolved dependencies in order.
    - icon: 🪶
      title: Zero dependencies
      details: A tiny runtime with no external packages, shipped as both ESM and CommonJS.
---

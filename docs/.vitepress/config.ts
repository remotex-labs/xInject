/**
 * Imports
 */

import { defineVersionedConfig } from '@viteplus/versions';

/**
 * Doc config
 */

export default defineVersionedConfig({
    title: 'xInject',
    base: '/xInject/',
    description: 'A tiny dependency-injection container for TypeScript',
    head: [
        [ 'link', { rel: 'icon', type: 'image/png', href: '/xInject/logo.png' }],
        [ 'meta', { name: 'theme-color', content: '#646cff' }]
    ],
    versionsConfig: {
        current: 'v1.0.x',
        versionSwitcher: {
            text: 'Version',
            includeCurrentVersion: true
        }
    },
    themeConfig: {
        logo: '/logo.png',

        search: {
            provider: 'local'
        },

        nav: [
            { text: 'Home', link: '/' },
            { text: 'Guide', link: '/guide' },
            {
                text: 'Core',
                items: [
                    { text: 'Injectable', link: '/core/injectable' },
                    { text: 'Inject', link: '/core/inject-decorator' },
                    { text: 'inject & forceInject', link: '/core/inject' }
                ]
            },
            {
                text: 'Providers',
                items: [
                    { text: 'Overview', link: '/providers/overview' },
                    { text: 'InjectionToken', link: '/providers/injection-token' }
                ]
            },
            { component: 'VersionSwitcher' }
        ],

        sidebar: {
            root: [
                { text: 'Getting Started', link: '/guide' },
                { text: 'Release Notes', link: '/release' },
                {
                    text: 'Core',
                    collapsed: false,
                    items: [
                        { text: 'Injectable', link: '/core/injectable' },
                        { text: 'Inject', link: '/core/inject-decorator' },
                        { text: 'inject & forceInject', link: '/core/inject' }
                    ]
                },
                {
                    text: 'Providers',
                    collapsed: false,
                    items: [
                        { text: 'Overview', link: '/providers/overview' },
                        { text: 'InjectionToken', link: '/providers/injection-token' }
                    ]
                },
                {
                    text: 'Guides',
                    collapsed: false,
                    items: [{ text: 'Scopes & Lifetime', link: '/guides/scopes' }]
                }
            ]
        },

        socialLinks: [
            { icon: 'github', link: 'https://github.com/remotex-labs/xInject' },
            { icon: 'npm', link: 'https://www.npmjs.com/package/@remotex-labs/xinject' }
        ],

        docFooter: {
            prev: true,
            next: true
        },
        footer: {
            message: 'Released under the Mozilla Public License 2.0',
            copyright: `Copyright © ${ new Date().getFullYear() } @remotex-labs/xInject Contributors`
        }
    }
});

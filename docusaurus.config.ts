import { themes as prismThemes } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";
import { shopUrl } from "./src/data/products";

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const accessibleLightCodeTheme = {
  ...prismThemes.github,
  styles: prismThemes.github.styles.map((rule) => {
    const tokenColors: Record<string, string> = {
      comment: "#6a737d",
      prolog: "#6a737d",
      doctype: "#6a737d",
      cdata: "#6a737d",
      string: "#8a1c55",
      "attr-value": "#8a1c55",
      entity: "#006d77",
      url: "#006d77",
      symbol: "#006d77",
      number: "#006d77",
      boolean: "#006d77",
      variable: "#006d77",
      constant: "#006d77",
      property: "#006d77",
      regex: "#006d77",
      inserted: "#146c2e",
      atrule: "#0b69a3",
      "attr-name": "#0b69a3",
      selector: "#004f9e",
      keyword: "#00009f",
      function: "#b31d28",
      deleted: "#b31d28",
      tag: "#b31d28",
    };
    const color = rule.types.map((type) => tokenColors[type]).find(Boolean);
    return color ? { ...rule, style: { ...rule.style, color } } : rule;
  }),
};

const config: Config = {
  title: "Zaparoo",
  tagline: "Make your digital game library physical.",
  favicon: "img/favicon.ico",

  url: "https://zaparoo.org",
  baseUrl: "/",

  organizationName: "ZaparooProject",
  projectName: "zaparoo.org",
  trailingSlash: true,

  clientModules: ["./src/clientModules/sidebarScroll.ts"],

  onBrokenLinks: "throw",

  themes: ["@docusaurus/theme-mermaid"],

  markdown: {
    hooks: {
      onBrokenMarkdownLinks: "throw",
    },
    mermaid: true,
  },

  future: {
    faster: {
      swcJsLoader: true, // Use SWC for JS transpilation
      swcJsMinimizer: true, // Use SWC for JS minification
      swcHtmlMinimizer: true, // Use SWC for HTML minification
      lightningCssMinimizer: true, // Use Lightning CSS for CSS minification
      // rspackBundler: true,      // Disabled due to React 19 compatibility issues
      mdxCrossCompilerCache: true, // Compile MDX once for both environments
    },
  },

  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },

  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          async sidebarItemsGenerator({
            defaultSidebarItemsGenerator,
            ...args
          }) {
            const items = await defaultSidebarItemsGenerator(args);
            if (args.item.dirName === ".") {
              return items;
            }
            const indexId = `${args.item.dirName}/index`;
            return items.filter(
              (item) => !(item.type === "doc" && item.id === indexId),
            );
          },
          remarkPlugins: [require("./plugins/reader-support-table")],
          lastVersion: "2.25.0",
          includeCurrentVersion: true,
          versions: {
            current: {
              label: "Next",
              path: "next",
              banner: "unreleased",
              badge: true,
              noIndex: true,
            },
            "2.25.0": {
              label: "Stable",
              path: "/",
              banner: "none",
            },
          },
        },
        blog: {
          showReadingTime: true,
          feedOptions: {
            type: ["rss", "atom"],
            xslt: true,
          },
          editUrl: "https://github.com/ZaparooProject/zaparoo.org/tree/main/",
          // Useful options to enforce blogging best practices
          onInlineTags: "warn",
          onInlineAuthors: "warn",
          onUntruncatedBlogPosts: "warn",
          blogSidebarCount: 10,
        },
        theme: {
          customCss: "./src/css/custom.css",
        },
        sitemap: {
          lastmod: "date",
          changefreq: "weekly",
          ignorePatterns: [
            "/blog/tags/**",
            "/blog/authors/**",
            "/blog/archive/**",
            "/docs/next/**",
            "/search/**",
          ],
          filename: "sitemap.xml",
          createSitemapItems: async (params) => {
            const { defaultCreateSitemapItems, ...rest } = params;
            const items = await defaultCreateSitemapItems(rest);
            const base = "https://zaparoo.org";
            return items
              .filter((item) => !item.url.includes("/page/"))
              .map((item) => {
                const path = item.url.replace(base, "");
                if (path === "/" || path === "")
                  return { ...item, priority: 1.0 };
                if (/^\/(start|downloads)\//.test(path))
                  return { ...item, priority: 0.9 };
                if (
                  path === "/docs/" ||
                  /^\/docs\/(how-it-works|readers|tokens|platforms|play|library|automation|zapscript|app|core)\/?$/.test(
                    path,
                  )
                )
                  return { ...item, priority: 0.8 };
                if (
                  /^\/(privacy|terms|conduct|app-privacy|tokens)\/?$/.test(path)
                )
                  return { ...item, priority: 0.3 };
                if (path.startsWith("/blog/"))
                  return { ...item, priority: 0.6 };
                if (path.startsWith("/docs/"))
                  return { ...item, priority: 0.7 };
                return { ...item, priority: 0.5 };
              });
          },
        },
      } satisfies Preset.Options,
    ],
  ],

  headTags: [
    {
      tagName: "script",
      attributes: { type: "application/ld+json" },
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": "https://zaparoo.org/#organization",
        name: "Zaparoo Project",
        url: "https://zaparoo.org",
        logo: "https://zaparoo.org/img/logo_sm.webp",
        sameAs: [
          "https://github.com/ZaparooProject",
          "https://discord.com/servers/zaparoo-1136235625486487622",
          "https://reddit.com/r/Zaparoo",
          "https://www.youtube.com/@HeyZaparoo",
        ],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "community support",
          url: "https://zaparoo.org/discord",
        },
      }),
    },
  ],

  themeConfig: {
    docs: {
      sidebar: {
        hideable: true,
        autoCollapseCategories: true,
      },
    },
    colorMode: {
      respectPrefersColorScheme: true,
    },
    image: "img/social-card.webp",
    metadata: [
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@HeyZaparoo" },
      { property: "og:site_name", content: "Zaparoo" },
      { name: "theme-color", content: "#632aa3" },
    ],
    navbar: {
      logo: {
        alt: "Zaparoo",
        src: "img/logo_lockup_horizontal.webp",
        srcDark: "img/logo_lockup_horizontal_dark.webp",
      },
      items: [
        {
          to: "/start/",
          label: "Start",
          position: "left",
          "data-umami-event": "navbar-start",
        },
        {
          to: "/docs/",
          label: "Docs",
          position: "left",
          "data-umami-event": "navbar-docs",
        },
        {
          to: "/downloads/",
          label: "Downloads",
          position: "left",
          "data-umami-event": "navbar-downloads",
        },
        {
          href: shopUrl("navbar"),
          label: "Shop",
          position: "left",
          "data-umami-event": "navbar-shop",
          className: "navbar__item--no-icon",
        },
        {
          to: "/blog/",
          label: "Blog",
          position: "left",
          "data-umami-event": "navbar-blog",
        },
        {
          to: "/support/",
          label: "Help",
          position: "left",
          "data-umami-event": "navbar-support",
        },
        {
          type: "docsVersionDropdown",
          position: "right",
          dropdownActiveClassDisabled: true,
          className: "navbar-version-dropdown",
          "data-umami-event": "navbar-version-dropdown",
        },
        {
          type: "html",
          position: "right",
          value:
            '<div style="display: flex; flex-direction: row; align-items: center; gap: 0.15rem; line-height: 1;"><a href="https://zaparoo.org/discord" data-umami-event="social-discord" aria-label="Zaparoo Discord" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; padding: 6px; border-radius: 6px; color: var(--ifm-navbar-link-color)"><svg aria-hidden="true" style="width: 22px; height: 22px; fill: currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 512"><!--!Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc.--><path d="M524.5 69.8a1.5 1.5 0 0 0 -.8-.7A485.1 485.1 0 0 0 404.1 32a1.8 1.8 0 0 0 -1.9 .9 337.5 337.5 0 0 0 -14.9 30.6 447.8 447.8 0 0 0 -134.4 0 309.5 309.5 0 0 0 -15.1-30.6 1.9 1.9 0 0 0 -1.9-.9A483.7 483.7 0 0 0 116.1 69.1a1.7 1.7 0 0 0 -.8 .7C39.1 183.7 18.2 294.7 28.4 404.4a2 2 0 0 0 .8 1.4A487.7 487.7 0 0 0 176 479.9a1.9 1.9 0 0 0 2.1-.7A348.2 348.2 0 0 0 208.1 430.4a1.9 1.9 0 0 0 -1-2.6 321.2 321.2 0 0 1 -45.9-21.9 1.9 1.9 0 0 1 -.2-3.1c3.1-2.3 6.2-4.7 9.1-7.1a1.8 1.8 0 0 1 1.9-.3c96.2 43.9 200.4 43.9 295.5 0a1.8 1.8 0 0 1 1.9 .2c2.9 2.4 6 4.9 9.1 7.2a1.9 1.9 0 0 1 -.2 3.1 301.4 301.4 0 0 1 -45.9 21.8 1.9 1.9 0 0 0 -1 2.6 391.1 391.1 0 0 0 30 48.8 1.9 1.9 0 0 0 2.1 .7A486 486 0 0 0 610.7 405.7a1.9 1.9 0 0 0 .8-1.4C623.7 277.6 590.9 167.5 524.5 69.8zM222.5 337.6c-29 0-52.8-26.6-52.8-59.2S193.1 219.1 222.5 219.1c29.7 0 53.3 26.8 52.8 59.2C275.3 311 251.9 337.6 222.5 337.6zm195.4 0c-29 0-52.8-26.6-52.8-59.2S388.4 219.1 417.9 219.1c29.7 0 53.3 26.8 52.8 59.2C470.7 311 447.5 337.6 417.9 337.6z"/></svg></a><a href="https://reddit.com/r/Zaparoo" data-umami-event="social-reddit" aria-label="Zaparoo Subreddit" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; padding: 6px; border-radius: 6px; color: var(--ifm-navbar-link-color)"><svg aria-hidden="true" style="width: 22px; height: 22px; fill: currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc.--><path d="M373 138.6c-25.2 0-46.3-17.5-51.9-41l0 0c-30.6 4.3-54.2 30.7-54.2 62.4l0 .2c47.4 1.8 90.6 15.1 124.9 36.3c12.6-9.7 28.4-15.5 45.5-15.5c41.3 0 74.7 33.4 74.7 74.7c0 29.8-17.4 55.5-42.7 67.5c-2.4 86.8-97 156.6-213.2 156.6S45.5 410.1 43 323.4C17.6 311.5 0 285.7 0 255.7c0-41.3 33.4-74.7 74.7-74.7c17.2 0 33 5.8 45.7 15.6c34-21.1 76.8-34.4 123.7-36.4l0-.3c0-44.3 33.7-80.9 76.8-85.5C325.8 50.2 347.2 32 373 32c29.4 0 53.3 23.9 53.3 53.3s-23.9 53.3-53.3 53.3zM157.5 255.3c-20.9 0-38.9 20.8-40.2 47.9s17.1 38.1 38 38.1s36.6-9.8 37.8-36.9s-14.7-49.1-35.7-49.1zM395 303.1c-1.2-27.1-19.2-47.9-40.2-47.9s-36.9 22-35.7 49.1c1.2 27.1 16.9 36.9 37.8 36.9s39.3-11 38-38.1zm-60.1 70.8c1.5-3.6-1-7.7-4.9-8.1c-23-2.3-47.9-3.6-73.8-3.6s-50.8 1.3-73.8 3.6c-3.9 .4-6.4 4.5-4.9 8.1c12.9 30.8 43.3 52.4 78.7 52.4s65.8-21.6 78.7-52.4z"/></svg></a><a href="https://www.youtube.com/@HeyZaparoo" data-umami-event="social-youtube" aria-label="Zaparoo YouTube" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; padding: 6px; border-radius: 6px; color: var(--ifm-navbar-link-color)"><svg aria-hidden="true" style="width: 22px; height: 22px; fill: currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc.--><path d="M549.7 124.1c-6.3-23.7-24.8-42.3-48.3-48.6C458.8 64 288 64 288 64S117.2 64 74.6 75.5c-23.5 6.3-42 24.9-48.3 48.6-11.4 42.9-11.4 132.3-11.4 132.3s0 89.4 11.4 132.3c6.3 23.7 24.8 41.5 48.3 47.8C117.2 448 288 448 288 448s170.8 0 213.4-11.5c23.5-6.3 42-24.2 48.3-47.8 11.4-42.9 11.4-132.3 11.4-132.3s0-89.4-11.4-132.3zm-317.5 213.5V175.2l142.7 81.2-142.7 81.2z"/></svg></a><a href="https://github.com/ZaparooProject" data-umami-event="social-github" aria-label="Zaparoo GitHub" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; padding: 6px; border-radius: 6px; color: var(--ifm-navbar-link-color)"><svg aria-hidden="true" style="width: 22px; height: 22px; fill: currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 496 512"><!--!Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc.--><path d="M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3 .3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5 .3-6.2 2.3zm44.2-1.7c-2.9 .7-4.9 2.6-4.6 4.9 .3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3 .7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3 .3 2.9 2.3 3.9 1.6 1 3.6 .7 4.3-.7 .7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3 .7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3 .7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z"/></svg></a></div>',
        },
      ],
    },
    footer: {
      style: "dark",
      links: [
        {
          title: "Shop and services",
          items: [
            {
              label: "Zaparoo Shop",
              href: shopUrl("footer"),
              "data-umami-event": "footer-shop",
            },
            {
              label: "Warp cloud backup",
              href: "https://zaparoo.com/pricing?utm_source=zaparoo.org&utm_medium=referral&utm_campaign=warp&utm_content=footer",
              "data-umami-event": "footer-warp",
            },
            {
              label: "Zaparoo Online",
              href: "https://online.zaparoo.com",
              "data-umami-event": "footer-online",
            },
            {
              label: "Partner with Zaparoo",
              href: "https://zaparoo.com/integrate?utm_source=zaparoo.org&utm_medium=referral&utm_campaign=partners",
              "data-umami-event": "footer-partner",
            },
            {
              label: "Billing and account support",
              href: "https://zaparoo.com/support",
              "data-umami-event": "footer-zaparoo-com-support",
            },
            {
              label: "Commercial use",
              to: "/contact/#commercial-and-trademark-use",
              "data-umami-event": "footer-nav-commercial-use",
            },
          ],
        },
        {
          title: "Learn",
          items: [
            {
              label: "Setup guide",
              href: "/start/",
              "data-umami-event": "footer-nav-getting-started",
            },
            {
              label: "Downloads",
              href: "/downloads/",
              "data-umami-event": "footer-nav-downloads",
            },
            {
              label: "Docs",
              href: "/docs/",
              "data-umami-event": "footer-nav-docs",
            },
            {
              label: "ZapScript",
              href: "/docs/zapscript/",
              "data-umami-event": "footer-nav-zapscript",
            },
            {
              label: "Core API",
              href: "/docs/core/api/",
              "data-umami-event": "footer-nav-core-api",
            },
            {
              label: "Developer Guide",
              href: "/docs/core/contributing/",
              "data-umami-event": "footer-nav-dev-guide",
            },
          ],
        },
        {
          title: "Projects",
          items: [
            {
              label: "GitHub Organization",
              href: "https://github.com/ZaparooProject/",
              "data-umami-event": "footer-github-org",
            },
            {
              label: "Official Projects",
              to: "/projects/",
              "data-umami-event": "footer-nav-projects",
            },
            {
              label: "Community Projects",
              href: "/docs/community-projects/",
              "data-umami-event": "footer-nav-community-projects",
            },
            {
              label: "Designer",
              href: "https://design.zaparoo.org/",
              "data-umami-event": "footer-designer",
            },
            {
              label: "ZapESP32",
              href: "/docs/zapesp32/",
              "data-umami-event": "footer-zapesp32",
            },
            {
              label: "Contributors",
              href: "/docs/community-hub/contributors/",
              "data-umami-event": "footer-nav-contributors",
            },
          ],
        },
        {
          title: "Community",
          items: [
            {
              label: "Help",
              to: "/support/",
              "data-umami-event": "footer-nav-support",
            },
            {
              label: "Discord",
              href: "https://zaparoo.org/discord",
              "data-umami-event": "footer-discord",
            },
            {
              label: "Reddit",
              href: "https://reddit.com/r/Zaparoo",
              "data-umami-event": "footer-reddit",
            },
            {
              label: "Lemmy",
              href: "https://lemmy.world/c/zaparoo",
              "data-umami-event": "footer-lemmy",
            },
            {
              label: "YouTube",
              href: "https://www.youtube.com/@HeyZaparoo",
              "data-umami-event": "footer-youtube",
            },
            {
              label: "Showcase",
              href: "/showcase/",
              "data-umami-event": "footer-nav-showcase",
            },
          ],
        },
        {
          title: "About",
          items: [
            {
              label: "Blog",
              to: "/blog/",
              "data-umami-event": "footer-nav-blog",
            },
            {
              label: "Sponsor",
              to: "/sponsor/",
              "data-umami-event": "footer-nav-sponsor",
            },
            {
              label: "Contact",
              to: "/contact/",
              "data-umami-event": "footer-nav-contact",
            },
            {
              label: "Code of Conduct",
              to: "/conduct/",
              "data-umami-event": "footer-nav-conduct",
            },
            {
              label: "Privacy Policy",
              to: "/privacy/",
              "data-umami-event": "footer-nav-privacy",
            },
            {
              label: "Terms of Use",
              to: "/terms/",
              "data-umami-event": "footer-nav-terms",
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Contributors to the Zaparoo project. The Zaparoo name and logos are trademarks of <a href="https://wizzo.au/">Wizzo Pty Ltd</a>. Branding by <a href="https://timwilsie.com/">Tim Wilsie</a>.`,
    },
    prism: {
      theme: accessibleLightCodeTheme,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ["powershell", "toml"],
    },
    algolia: {
      appId: "77TW8QV8RJ",
      apiKey: "1a1a6d112273bca53b36497779516e42",
      indexName: "zaparoo",
      // DocSearch crawls lag releases, so version-tag filters returned no
      // results between a release and the next weekly crawl.
      contextualSearch: false,
      searchPagePath: "search",
      insights: true,
    },
    // zoom: {
    //   selector: ".markdown img:not(a img)",
    //   background: {
    //     light: "rgb(255, 255, 255)",
    //     dark: "rgb(50, 50, 50)",
    //   },
    // },
  } satisfies Preset.ThemeConfig,

  plugins: [
    // "docusaurus-plugin-image-zoom",
    () => ({
      name: "umami-tracking",
      injectHtmlTags() {
        return {
          headTags: [
            {
              tagName: "script",
              attributes: {
                src: "https://cloud.umami.is/script.js",
                defer: true,
                "data-website-id": "43f9c3f2-720d-4c28-b4bc-b44808c9a7d1",
              },
            },
          ],
        };
      },
    }),
    [
      "docusaurus-plugin-remote-content",
      {
        name: "core-developer-docs",
        sourceBaseUrl:
          "https://raw.githubusercontent.com/ZaparooProject/zaparoo-core/refs/heads/main/docs/",
        outDir: "docs/core/contributing",
        documents: [
          "index.md",
          "scan-behavior.md",
          "media-titles.md",
          "scraper.md",
        ],
        modifyContent(filename: string, content: string) {
          // Upstream lives in docs/ beside docs/api/, but here api/ is a
          // sibling of contributing/, so relative API links need one more hop.
          let modified = content.replace(/\]\(\.\/api\//g, "](../api/");
          if (filename === "index.md") {
            modified = modified.replace(/\n## Releasing updates\n[\s\S]*$/, "");
          }
          return modified === content ? undefined : { content: modified };
        },
      },
    ],
    [
      "docusaurus-plugin-remote-content",
      {
        name: "core-api-docs",
        sourceBaseUrl:
          "https://raw.githubusercontent.com/ZaparooProject/zaparoo-core/refs/heads/main/docs/api/",
        outDir: "docs/core/api",
        documents: [
          "index.md",
          "methods.md",
          "notifications.md",
          "encryption.md",
        ],
        modifyContent(filename: string, content: string) {
          // Upstream links the config reference as one page; here it is a
          // directory, so point plain links at its index page.
          let modified = content.replace(
            /\]\(\.\.\/\.\.\/core\/config\.md\)/g,
            "](../config/index.md)",
          );
          // Upstream links the API index as "./#anchor", which resolves to
          // the linking page here.
          modified = modified.replace(/\]\(\.\/#/g, "](./index.md#");
          // Upstream docs/api/ links sibling docs/*.md with "../", which live
          // under ../contributing/ here.
          modified = modified.replace(
            /\]\(\.\.\/(scan-behavior|media-titles|scraper)\.md/g,
            "](../contributing/$1.md",
          );
          if (filename === "methods.md") {
            modified = modified.replace(
              /\]\(\.\/encryption\/?\)/g,
              "](./encryption.md)",
            );
            // Upstream prose has bare {placeholders}, which MDX reads as
            // expressions. Escape braces outside code blocks and code spans.
            let inFence = false;
            modified = modified
              .split("\n")
              .map((line) => {
                if (/^\s*```/.test(line)) {
                  inFence = !inFence;
                  return line;
                }
                if (inFence) return line;
                return line
                  .split(/(`[^`]*`)/)
                  .map((part) =>
                    part.startsWith("`")
                      ? part
                      : part.replace(/(?<!\\)([{}])/g, "\\$1"),
                  )
                  .join("");
              })
              .join("\n");
          }
          return modified === content ? undefined : { content: modified };
        },
      },
    ],
    [
      "docusaurus-plugin-remote-content",
      {
        name: "zapesp32-wiki",
        sourceBaseUrl:
          "https://raw.githubusercontent.com/wiki/ZaparooProject/zaparoo-esp32/",
        outDir: "docs/zapesp32",
        documents: [
          "Home.md",
          "Arduino-Studio-Setup.md",
          "Build-Info.md",
          "Connecting-to-Zaparoo.md",
          "Creating-RFID-Cards-Tags-&-Mappings.md",
          "ESP32-Default-GPIO-Pins.md",
          "ESP32‐S2-Mini-Default-GPIO-Pins.md",
          "ESP32‐S3-Default-GPIO-Pins.md",
          "File-Manager.md",
          "Flashing-the-ESP32.md",
          "Tips-On-Audio-Files.md",
          "UID-Audio-Control.md",
          "Web-Development-Setup.md",
          "WiFi-Setup.md",
          "ZapEsp32-Configuration.md",
          "ZapEsp32-Defaults.md",
        ],
        modifyContent(filename: string, content: string) {
          // Fix image URLs: convert github.com blob URLs to raw.githubusercontent.com
          let modifiedContent = content.replace(
            /https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\//g,
            "https://raw.githubusercontent.com/$1/$2/$3/",
          );

          // Convert internal wiki links to relative links
          // Use ../ because trailingSlash: true means pages are /Page-Name/
          modifiedContent = modifiedContent.replace(
            /https:\/\/github\.com\/ZaparooProject\/zaparoo-esp32\/wiki\/([^\s)]+)/g,
            "../$1",
          );

          // Fix broken ESP32-S2-Mini link (missing -Default-GPIO-Pins suffix)
          modifiedContent = modifiedContent.replace(
            /\.\.\/ESP32%E2%80%90S2-Mini\)/g,
            "../ESP32%E2%80%90S2-Mini-Default-GPIO-Pins)",
          );

          // Generate title from filename (replace hyphens with spaces, remove .md)
          const baseName = filename.replace(/\.md$/, "");
          // Replace hyphens (both regular and unicode) with spaces
          // Special case: Home.md becomes ZapESP32
          const title =
            baseName === "Home" ? "ZapESP32" : baseName.replace(/[-‐]/g, " ");

          // Add frontmatter with title, plus description and keywords for the landing page
          const frontmatter =
            filename === "Home.md"
              ? `---\ntitle: "${title}"\ndescription: "Build and configure ZapESP32, open-source firmware that turns an ESP32 board into a wireless NFC reader for Zaparoo."\nkeywords: [zapesp32, esp32 nfc reader, diy zaparoo reader, wireless nfc reader, zaparoo esp32]\n---\n\n`
              : `---\ntitle: "${title}"\n---\n\n`;
          modifiedContent = frontmatter + modifiedContent;

          if (filename === "Home.md") {
            return { filename: "index.md", content: modifiedContent };
          }
          return { content: modifiedContent };
        },
      },
    ],
    [
      "@docusaurus/plugin-client-redirects",
      {
        redirects: [
          // Pages merged or moved in the 2.18.0 docs cycle.
          {
            to: "/docs/platforms/linux/#manual-install",
            from: "/docs/platforms/linux/install/",
          },
          {
            to: "/docs/platforms/batocera/#manual-install",
            from: "/docs/platforms/batocera/install/",
          },
          {
            to: "/docs/tokens/nfc/",
            from: "/docs/tokens/nfc/ntag/",
          },
          {
            to: "/docs/readers/barcode/#hardware-scanners",
            from: "/docs/readers/barcode/rs232/",
          },
          {
            to: "/docs/tokens/storage/#cassette-cases",
            from: "/docs/tokens/storage/cassette-cases/",
          },
          {
            to: "/start/",
            from: "/docs/getting-started/",
          },
          {
            to: "/docs/readers/drivers/",
            from: "/docs/core/reader-modules/",
          },
          {
            to: "/docs/readers/drivers/",
            from: "/docs/core/drivers/",
          },
          {
            to: "/docs/frontend/",
            from: "/docs/launcher/",
          },
          // old site news redirects
          {
            to: "/blog/",
            from: "/news",
          },
          {
            to: "/blog/core-v2.0.0/",
            from: "/news/core-v2.0.0",
          },
          {
            to: "/blog/core-v2.0.1/",
            from: "/news/core-v2.0.1",
          },
          {
            to: "/blog/tapto-to-zaparoo/",
            from: "/news/tapto-to-zaparoo",
          },
          {
            to: "/blog/zap-pad-case/",
            from: "/news/zap-pad-case",
          },
          {
            to: "/blog/v1605-repos/",
            from: "/news/v1605-repos",
          },
          {
            to: "/blog/open-zaparoo-app/",
            from: "/news/open-zaparoo-app",
          },
          {
            to: "/blog/designer-url-change/",
            from: "/news/designer-url-change",
          },
          {
            to: "/blog/steamos-beta-release/",
            from: "/news/steamos-beta-release",
          },
          {
            to: "/blog/pcns-choice/",
            from: "/news/pcns-choice",
          },
          {
            to: "/blog/core-and-app-updates/",
            from: "/news/core-and-app-updates",
          },
          {
            to: "/blog/code-of-conduct/",
            from: "/news/code-of-conduct",
          },
          {
            to: "/blog/new-designer-templates/",
            from: "/news/new-designer-templates",
          },
          {
            to: "/blog/new-esp32-ui-overhaul/",
            from: "/news/new-esp32-ui-overhaul",
          },
          {
            to: "/blog/app-v1.5.0/",
            from: "/news/app-v1.5.0",
          },
          {
            to: "/docs/tokens/nfc/",
            from: "/docs/core/api/tokens",
          },
          {
            to: "/docs/tokens/nfc/",
            from: "/docs/core/tokens/",
          },
          // Labels documentation redirects
          {
            to: "/docs/labels/#template-specifications",
            from: "/docs/labels/templates",
          },
          {
            to: "/docs/labels/#upgrade-stickers",
            from: "/docs/labels/upgrade-stickers",
          },
          // IA restructure redirects
          // Barcode reader reorganization
          // TODO: uncomment for next release when barcodes page is in versioned docs
          // {
          //   to: "/docs/tokens/barcodes/",
          //   from: "/docs/readers/barcode-scanner/",
          // },
          // {
          //   to: "/docs/tokens/barcodes/",
          //   from: "/docs/readers/barcode/app/",
          // },
          // Features IA restructure (play/, library/, automation/)
          { to: "/docs/play/", from: "/docs/features/" },
          { to: "/docs/play/backups/", from: "/docs/features/backups/" },
          { to: "/docs/play/playlists/", from: "/docs/features/playlists/" },
          { to: "/docs/play/audio/", from: "/docs/features/audio/" },
          { to: "/docs/play/play-controls/", from: "/docs/features/play-controls/" },
          { to: "/docs/play/profiles/", from: "/docs/features/profiles/" },
          { to: "/docs/library/scraping/", from: "/docs/features/scraping/" },
          { to: "/docs/library/mappings/", from: "/docs/features/mappings/" },
          { to: "/docs/library/tags/", from: "/docs/features/tags/" },
          { to: "/docs/library/launchers/", from: "/docs/features/launchers/" },
          { to: "/docs/library/custom-launchers/", from: "/docs/features/custom-launchers/" },
          { to: "/docs/library/media-servers/", from: "/docs/features/media-servers/" },
          { to: "/docs/library/systems/", from: "/docs/features/systems/" },
          { to: "/docs/automation/hooks/", from: "/docs/features/hooks/" },
          { to: "/docs/automation/publishers/", from: "/docs/features/publishers/" },
          {
            to: "/docs/community-hub/",
            from: "/docs/community",
          },
          {
            to: "/docs/community-hub/contributors/",
            from: "/docs/community/contributors",
          },
          // NFC toy pages merged into one page (2026-08)
          {
            to: "/docs/tokens/nfc-toys/#amiibo",
            from: "/docs/tokens/nfc-toys/amiibo/",
          },
          {
            to: "/docs/tokens/nfc-toys/#skylanders",
            from: "/docs/tokens/nfc-toys/skylanders/",
          },
          {
            to: "/docs/tokens/nfc-toys/#disney-infinity",
            from: "/docs/tokens/nfc-toys/disney-infinity/",
          },
          {
            to: "/docs/tokens/nfc-toys/#lego-dimensions",
            from: "/docs/tokens/nfc-toys/lego-dimensions/",
          },
          // Systems page moved to library/
          {
            to: "/docs/library/systems/",
            from: "/docs/core/systems/",
          },
          {
            to: "/docs/library/systems/",
            from: "/docs/systems/",
          },
          {
            to: "/docs/community-hub/media/",
            from: "/docs/community/media",
          },
          {
            to: "/docs/community-hub/tapto/",
            from: "/docs/community/tapto",
          },
          {
            to: "/docs/community-hub/vendors/",
            from: "/docs/community/vendors",
          },
          {
            to: "/docs/community-projects/",
            from: "/docs/community/projects",
          },
          {
            to: "/docs/community-projects/diy-reader/",
            from: "/docs/community/projects/diy-reader",
          },
          {
            to: "/docs/community-projects/super-zap-boy/",
            from: "/docs/community/projects/super-zap-boy",
          },
          // IA restructure: play/, library/, automation/
          {
            to: "/docs/play/play-controls/",
            from: [
              "/docs/core/playtime/",
              "/docs/features/playtime/",
              "/docs/features/launch-guard/",
            ],
          },
          {
            to: "/docs/library/launchers/#launcher-controls",
            from: "/docs/features/launcher-controls/",
          },
          {
            to: "/docs/library/mappings/",
            from: "/docs/core/mappings/",
          },
          {
            to: "/docs/library/tags/",
            from: "/docs/core/tags/",
          },
          {
            to: "/docs/library/launchers/",
            from: "/docs/core/launchers/",
          },
          // IA restructure: drivers moved to readers/
          // IA restructure: web-ui moved to app/
          {
            to: "/docs/app/web/",
            from: "/docs/core/web-ui/",
          },
          // IA restructure: core/dev moved to core/contributing/
          {
            to: "/docs/core/contributing/",
            from: ["/docs/core/dev/", "/docs/contributing/"],
          },
          {
            to: "/docs/core/contributing/scan-behavior/",
            from: [
              "/docs/core/dev/scan-behavior/",
              "/docs/contributing/scan-behavior/",
            ],
          },
          {
            to: "/docs/core/contributing/media-titles/",
            from: [
              "/docs/core/dev/media-titles/",
              "/docs/contributing/media-titles/",
            ],
          },
        ],
      },
    ],
    [
      "docusaurus-plugin-llms",
      {
        generateLLMsTxt: false,
        generateLLMsFullTxt: true,
        docsDir: "versioned_docs/version-2.25.0",
        includeBlog: false,
        excludeImports: true,
        removeDuplicateHeadings: true,
        title: "Zaparoo Documentation",
        description:
          "Free, open-source software for launching games with NFC cards, QR codes, discs, and more across MiSTer FPGA, SteamOS, Batocera, Windows, and Linux.",
      },
    ],
    // Custom image optimization plugin (disabled - breaks MDX image imports)
    // ["./plugins/image-optimization", {}],
    // Performance optimization plugin
    ["./plugins/performance-optimization", {}],
    // Newest blog posts as global data for the homepage
    ["./plugins/recent-posts", { count: 3 }],
  ],
};

export default config;

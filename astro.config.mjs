import { napiImageService } from "@astrojs/image-napi";
import { satteri, satteriHeadingIdsPlugin } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import solidJs from "@astrojs/solid-js";
import tailwindcss from "@tailwindcss/vite";
import icon from "astro-icon";
import matomo from "astro-matomo";
import astroMetaTags from "astro-meta-tags";
import robotsTxt from "astro-robots-txt";
import { defineConfig, envField, fontProviders } from "astro/config";
import { loadEnv } from "vite";
import { autolinkHeadings } from "./src/plugins/autolink-headings";
import { externalLink } from "./src/plugins/external-link";
import { calculateReadingTime } from "./src/plugins/reading-time";
import { isBlacklisted } from "./src/utils/sitemap-blacklist";

const env = loadEnv(process.env.NODE_ENV ?? "", process.cwd(), "");

// https://astro.build/config
export default defineConfig({
  site:
    process.env.VERCEL_ENV === "preview"
      ? "https://dev.blog.pawcode.de"
      : "https://blog.pawcode.de",
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Source Sans 3",
      cssVariable: "--font-source-sans-3",
      weights: [400, 500, 600, 700],
      styles: ["normal", "italic"],
      formats: ["woff2", "ttf"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Source Serif 4",
      cssVariable: "--font-source-serif-4",
      weights: [400, 500, 600, 700],
      styles: ["normal", "italic"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Source Code Pro",
      cssVariable: "--font-source-code-pro",
      weights: [400, 700],
      styles: ["normal", "italic"],
    },
  ],
  markdown: {
    processor: satteri({
      mdastPlugins: [calculateReadingTime()],
      hastPlugins: [
        satteriHeadingIdsPlugin(),
        autolinkHeadings(),
        externalLink({ domain: "blog.pawcode.de" }),
      ],
      features: {
        gfm: {
          footnotes: {
            label: "Footnotes",
            backContent: "Back to the content",
          },
        },
      },
    }),
    shikiConfig: {
      themes: {
        light: "github-light-default",
        dark: "github-dark-dimmed",
      },
    },
  },
  image: {
    service: napiImageService(),
  },
  trailingSlash: "never",
  env: {
    schema: {
      MATOMO_URL: envField.string({ context: "client", access: "public" }),
      MATOMO_SITE_ID: envField.number({ context: "client", access: "public" }),
    },
  },
  integrations: [
    mdx(),
    matomo({
      enabled: import.meta.env.PROD,
      host: env.MATOMO_URL,
      siteId: parseInt(env.MATOMO_SITE_ID),
      disableCookies: true,
      heartBeatTimer: 15,
      preconnect: true,
      viewTransition: {
        contentElement: "main",
      },
    }),
    sitemap({
      changefreq: "monthly",
      priority: 0.7,
      lastmod: new Date(),
      filter: (page) => !isBlacklisted(page),
      namespaces: {
        image: false,
        video: false,
        news: false,
      },
    }),
    icon(),
    astroMetaTags(),
    robotsTxt({
      sitemapBaseFileName: "sitemap-index",
    }),
    solidJs(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  redirects: {
    "/posts": "/",
  },
  experimental: {
    incrementalBuild: env.VERCEL !== "1",
  },
});

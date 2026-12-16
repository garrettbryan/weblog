import { HtmlBasePlugin } from "@11ty/eleventy";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import site from "./src/_data/site.json" with { type: "json" };

export default function (eleventyConfig) {
  // Static assets copied as-is.
  eleventyConfig.addPassthroughCopy("src/css");
  // Each game's code lives in src/games/<slug>/game/ and is copied untouched.
  // Site templates are only .njk and .md (see templateFormats below), so a
  // game's .html files are never run through the template engine.
  eleventyConfig.addPassthroughCopy("src/games/*/game");

  // Rewrites absolute URLs ("/blog/...") when the site is served from a
  // sub-path, e.g. https://<user>.github.io/<repo>/ on GitHub Pages.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Drafts (draft: true) are viewable with `npm start` but skipped entirely by
  // `npm run build`, so they can't be deployed by accident.
  eleventyConfig.addPreprocessor("drafts", "*", (data) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === "build") return false;
  });

  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/blog/*.md").filter((p) => !p.data.draft).reverse()
  );
  eleventyConfig.addCollection("games", (api) =>
    api.getFilteredByGlob("src/games/*/index.md").filter((g) => !g.data.draft).reverse()
  );

  eleventyConfig.addFilter("readableDate", (date) =>
    new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(date)
  );
  eleventyConfig.addFilter("head", (arr, n) => arr.slice(0, n));
  eleventyConfig.addFilter("isoDate", (date) => date.toISOString().slice(0, 10));

  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "posts", limit: 20 },
    metadata: {
      language: "en",
      title: site.title,
      subtitle: site.description,
      // Domain only: Eleventy adds the path prefix (e.g. /weblog/) itself.
      base: new URL(site.url).origin + "/",
      author: { name: site.author },
    },
  });

  return {
    dir: { input: "src", output: "_site" },
    templateFormats: ["njk", "md"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    pathPrefix: process.env.PATH_PREFIX || "/",
  };
}

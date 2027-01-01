import { describe, expect, it } from "vitest";
import { guideFiles } from "@/guide/renderGuide";
import { enhancedFallacies } from "@/data/enhancedData";
import { guideUrl } from "@/lib/slug";

const files = guideFiles();

describe("field guide", () => {
  it("writes an index, one page per fallacy, and a sitemap that lists them all", () => {
    expect(Object.keys(files)).toHaveLength(enhancedFallacies.length + 2);
    for (const { name } of enhancedFallacies) {
      expect(files[`${guideUrl(name).slice(1)}index.html`], name).toContain(`<h1>${name}</h1>`);
      expect(files["sitemap.xml"]).toContain(`https://spotthefallacy.com${guideUrl(name)}<`);
    }
  });

  it("has no broken internal links and no scripts", () => {
    for (const [path, html] of Object.entries(files)) {
      expect(html, path).not.toContain("<script");
      for (const [, slugPath] of html.matchAll(/href="\/(fallacies\/[^"]*)"/g)) {
        expect(files[`${slugPath}index.html`], `${path} -> ${slugPath}`).toBeDefined();
      }
    }
  });
});

import type { MarkdownInstance } from "astro";
import type { MarkdownFrontmatter } from "../utils/prepare-story-data";

type BlogPost = MarkdownInstance<MarkdownFrontmatter>;

// These Markdown entries are the posts mirrored under /de/blog by getStaticPaths.
export const mirroredBlogPosts = import.meta.glob<BlogPost>("../pages/blog/**/index.md");

export const mirroredBlogPaths = new Set(
  Object.keys(mirroredBlogPosts).map(file => file.replace("../pages", "").replace(/\/index\.md$/, "")),
);

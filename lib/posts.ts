import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const POSTS_DIR = path.join(process.cwd(), "content", "writing");

export type PostMeta = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  tag?: string;
  draft: boolean;
};

export type Post = PostMeta & { html: string };

function readPostFile(file: string): Post {
  const slug = file.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
  const { data, content } = matter(raw);
  return {
    slug,
    title: String(data.title ?? slug),
    date: data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date ?? ""),
    tag: data.tag ? String(data.tag) : undefined,
    draft: Boolean(data.draft),
    html: marked.parse(content, { async: false }) as string,
  };
}

function allFiles(): string[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".md"));
}

/** Every post, drafts included (each still gets a page, but drafts aren't listed). */
export function getAllPosts(): Post[] {
  return allFiles()
    .map(readPostFile)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** Published posts, newest first: what the home page lists. */
export function getPublishedPosts(): PostMeta[] {
  return getAllPosts()
    .filter((p) => !p.draft)
    .map(({ html: _html, ...meta }) => meta);
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

export function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

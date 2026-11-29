import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import { formatDate, getAllPosts, getPost } from "@/lib/posts";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    robots: post.draft ? { index: false, follow: false } : undefined,
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <>
      <SiteHeader />
      <article className="post">
        <Link className="post-back" href="/#writing">← All writing</Link>
        <h1>{post.title}</h1>
        <p className="meta">
          {formatDate(post.date)}
          {post.tag ? ` · ${post.tag}` : ""}
        </p>
        <div className="post-content" dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
    </>
  );
}

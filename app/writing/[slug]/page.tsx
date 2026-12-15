import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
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
    <main>
      <Breadcrumb section={post.draft ? undefined : { href: "/#writing", label: "Writing" }} />
      <h1>{post.title}</h1>
      <p className="note">
        {formatDate(post.date)}
        {post.tag ? `, ${post.tag}` : ""}
      </p>
      <article className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
    </main>
  );
}

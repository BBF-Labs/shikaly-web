import type { Metadata } from "next";

import { ChapterHero } from "@/components/landing/home/chapter-hero";
import { PostCard } from "@/components/blog/post-card";
import { PublicPageShell } from "@/components/layout";
import { BLOG_POSTS } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Practical notes on stock, payments and selling, from the team building Shikaly.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndexPage() {
  const [featured, ...rest] = BLOG_POSTS;

  return (
    <PublicPageShell>
      <main>
        <ChapterHero
          tone="mint"
          scene="blog"
          title="Notes from the till."
          intro="Practical ideas on stock, payments and selling, written for shops that keep Ghana running."
        />
        <div className="grid grid-cols-1 gap-2 p-2 sm:grid-cols-2 lg:grid-cols-3">
          {featured && <PostCard post={featured} featured />}
          {rest.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </main>
    </PublicPageShell>
  );
}

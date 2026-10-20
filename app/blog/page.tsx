import type { Metadata } from "next";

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
      <main className="bg-[#FAF7F2] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="mb-14 max-w-3xl">
            <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#EA580C] sm:text-[13px]">
              ✦ Blog
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-[#141514] sm:text-5xl lg:text-6xl">
              Notes from the till.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#555655] sm:text-lg">
              Practical ideas on stock, payments and selling, written for shops
              that keep Ghana running.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured && <PostCard post={featured} featured />}
            {rest.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </div>
      </main>
    </PublicPageShell>
  );
}

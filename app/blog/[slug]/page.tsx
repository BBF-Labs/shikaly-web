import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PostCard, PostMeta } from "@/components/blog/post-card";
import { PublicPageShell } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { BLOG_POSTS, getBlogPost } from "@/lib/blog";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) return { title: "Post not found" };

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      authors: [post.author],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) notFound();

  const more = BLOG_POSTS.filter((other) => other.slug !== post.slug).slice(
    0,
    3,
  );

  return (
    <PublicPageShell>
      <main className="bg-[#FAF7F2] py-16 sm:py-24">
        <article className="mx-auto max-w-3xl px-6">
          <Link
            href="/blog"
            className="text-sm font-bold text-[#EA580C] transition-colors hover:underline"
          >
            ← All posts
          </Link>

          <p className="mt-8 text-xs font-extrabold uppercase tracking-wider text-[#EA580C]">
            {post.category}
          </p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.1] tracking-tight text-[#0B3E26] sm:text-5xl">
            {post.title}
          </h1>
          <PostMeta post={post} className="mt-4" />

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/${post.image}`}
            alt=""
            className="mt-10 aspect-[16/9] w-full rounded-3xl border-[1.5px] border-[#E5DFD3] object-cover"
          />

          <div className="mt-10 flex flex-col gap-8">
            {post.sections.map((section, index) => (
              <section key={section.heading ?? index}>
                {section.heading && (
                  <h2 className="mb-3 text-2xl font-extrabold tracking-tight text-[#141514]">
                    {section.heading}
                  </h2>
                )}
                <div className="flex flex-col gap-4">
                  {section.paragraphs.map((text) => (
                    <p
                      key={text}
                      className="text-lg leading-relaxed text-[#2f332f]"
                    >
                      {text}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-start gap-4 rounded-3xl border-[1.5px] border-[#0B3E26] bg-[#0B3E26] p-8 text-white shadow-[3px_3px_0_#F4511E] sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xl font-extrabold tracking-tight">
                Ready to run your shop on Shikaly?
              </p>
              <p className="mt-1 text-sm text-[#B9D3C6]">
                Point of sale, stock and mobile money in one place.
              </p>
            </div>
            <Link href="/signup" className="shrink-0">
              <Button variant="accent" size="lg">
                Get started
              </Button>
            </Link>
          </div>
        </article>

        {more.length > 0 && (
          <section className="mx-auto mt-20 max-w-7xl px-6 lg:px-12">
            <h2 className="mb-6 text-2xl font-extrabold tracking-tight text-[#141514]">
              Keep reading
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((other) => (
                <PostCard key={other.slug} post={other} />
              ))}
            </div>
          </section>
        )}
      </main>
    </PublicPageShell>
  );
}

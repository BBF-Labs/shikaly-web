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
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <Link
            href="/blog"
            className="text-sm font-bold text-[#EA580C] transition-colors hover:underline"
          >
            ← All posts
          </Link>

          <header className="mt-8 max-w-4xl">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#EA580C]">
              {post.category}
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.1] tracking-tight text-[#0B3E26] sm:text-5xl lg:text-6xl">
              {post.title}
            </h1>
            <PostMeta post={post} className="mt-4" />
          </header>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/${post.image}`}
            alt=""
            className="mt-10 aspect-[21/9] w-full rounded-3xl border-[1.5px] border-[#E5DFD3] object-cover"
          />

          <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <article className="flex flex-col gap-8 lg:col-span-8">
              {post.sections.map((section, index) => (
                <section key={section.heading ?? index}>
                  {section.heading && (
                    <h2 className="mb-3 text-2xl font-extrabold tracking-tight text-[#141514] sm:text-3xl">
                      {section.heading}
                    </h2>
                  )}
                  <div className="flex flex-col gap-4">
                    {section.paragraphs.map((text) => (
                      <p
                        key={text}
                        className="text-lg leading-relaxed text-[#2f332f] sm:text-xl"
                      >
                        {text}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </article>

            <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:col-span-4 lg:h-fit">
              <div className="rounded-3xl border-[1.5px] border-[#E5DFD3] bg-white p-6">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#555655]">
                  Written by
                </p>
                <p className="mt-2 text-lg font-extrabold tracking-tight text-[#141514]">
                  {post.author}
                </p>
                <p className="text-sm text-[#555655]">{post.authorRole}</p>
              </div>
              <div className="flex flex-col items-start gap-4 rounded-3xl border-[1.5px] border-[#0B3E26] bg-[#0B3E26] p-6 text-white shadow-[3px_3px_0_#F4511E]">
                <div>
                  <p className="text-xl font-extrabold tracking-tight">
                    Ready to run your shop on Shikaly?
                  </p>
                  <p className="mt-1 text-sm text-[#B9D3C6]">
                    Point of sale, stock and mobile money in one place.
                  </p>
                </div>
                <Link href="/signup">
                  <Button variant="accent" size="lg">
                    Get started
                  </Button>
                </Link>
              </div>
            </aside>
          </div>

          {more.length > 0 && (
            <section className="mt-20">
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
        </div>
      </main>
    </PublicPageShell>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PostCard, PostMeta } from "@/components/blog/post-card";
import { PublicPageShell } from "@/components/layout";
import { LP_BUTTON_LIGHT } from "@/components/landing/home/button-styles";
import { ChapterHero } from "@/components/landing/home/chapter-hero";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { ButtonLink } from "@/components/ui/button";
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
      <main>
        <ReadingProgress />
        <ChapterHero tone="ember" size="md" scene="blog" title={post.title} intro={post.excerpt}>
          <Link
            href="/blog"
            className="inline-flex min-h-11 items-center font-medium underline decoration-2 underline-offset-4"
          >
            ← All posts
          </Link>
          <PostMeta post={post} className="mt-2" />
        </ChapterHero>

        <section className="p-2 pt-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-reveal="0"
            src={`/${post.image}`}
            alt=""
            className="aspect-[21/9] w-full rounded-[1.25rem] object-cover"
          />
        </section>

        <section className="grid gap-8 p-2 py-12 lg:grid-cols-12 lg:py-20">
          <aside className="lg:col-span-3 lg:px-4">
            <nav
              aria-label="In this post"
              className="rounded-[1.25rem] bg-(--lp-surface) p-5 lg:sticky lg:top-24"
            >
              <p className="text-[18px] font-semibold">In this post</p>
              <ul className="mt-2">
                {post.sections.map((section, index) =>
                  section.heading ? (
                    <li key={section.heading}>
                      <a
                        href={`#part-${index}`}
                        className="inline-flex min-h-11 items-center text-[18px] hover:underline"
                      >
                        {section.heading}
                      </a>
                    </li>
                  ) : null,
                )}
              </ul>
            </nav>
          </aside>
          <article className="max-w-[46rem] text-[19px] leading-[1.75] lg:col-span-8 lg:col-start-5">
            {post.sections.map((section, index) => (
              <section
                key={section.heading ?? index}
                id={`part-${index}`}
                className="mt-12 scroll-mt-24 first:mt-0"
              >
                {section.heading && (
                  <h2 className="mb-5 flex items-start gap-3 text-[clamp(1.75rem,2.8vw,2.5rem)] leading-tight font-semibold tracking-[-0.03em]">
                    <span
                      aria-hidden="true"
                      className="mt-[0.45em] h-3 w-6 shrink-0 rounded-full bg-(--lp-ember)"
                    />
                    {section.heading}
                  </h2>
                )}
                {section.paragraphs.map((text, i) => (
                  <p
                    key={text}
                    className={`mt-5 ${
                      index === 0 && i === 0
                        ? "text-[clamp(1.4rem,2vw,1.75rem)] leading-snug font-medium"
                        : ""
                    }`}
                  >
                    {text}
                  </p>
                ))}
              </section>
            ))}
          </article>
        </section>

        <section className="grid gap-2 p-2 pt-0 lg:grid-cols-12">
          <div
            data-reveal="0"
            className="rounded-[1.25rem] bg-(--lp-surface) p-6 lg:col-span-4 lg:p-8"
          >
            <p className="text-2xl font-semibold">{post.author}</p>
            <p className="text-[18px] text-(--lp-muted)">{post.authorRole}</p>
          </div>
          <div
            data-reveal="1"
            className="flex flex-col items-start justify-between gap-6 rounded-[1.25rem] bg-(--lp-green) p-6 text-(--lp-green-ink) lg:col-span-8 lg:flex-row lg:items-center lg:p-8"
          >
            <div>
              <p className="text-2xl font-semibold">
                Ready to run your shop on Shikaly?
              </p>
              <p className="mt-1 text-[18px]">
                Point of sale, stock and mobile money in one place.
              </p>
            </div>
            <ButtonLink
              href="/signup"
              variant="default"
              className={`${LP_BUTTON_LIGHT} shrink-0`}
            >
              Get started
            </ButtonLink>
          </div>
        </section>

        {more.length > 0 && (
          <section className="p-2 pt-0">
            <div className="rounded-[1.25rem] bg-(--lp-bg) p-4 lg:p-8">
              <h2 data-reveal="0" className="lp-head mb-6">
                Keep reading
              </h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {more.map((other) => (
                  <PostCard key={other.slug} post={other} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </PublicPageShell>
  );
}

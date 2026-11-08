import Link from "next/link";

import { formatBlogDate, type IBlogPost } from "@/lib/blog";
import { cn } from "@/lib/utils";

export function PostMeta({
  post,
  className,
}: {
  post: IBlogPost;
  className?: string;
}) {
  return (
    <p className={cn("text-[15px] opacity-80", className)}>
      {post.author} · {formatBlogDate(post.publishedAt)} · {post.readMinutes}{" "}
      min read
    </p>
  );
}

export function PostCard({
  post,
  featured = false,
}: {
  post: IBlogPost;
  featured?: boolean;
}) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={cn(
        "lp-lift group flex min-h-11 overflow-hidden rounded-[1.25rem] bg-(--lp-surface) text-(--lp-ink)",
        featured ? "flex-col lg:col-span-2 lg:flex-row" : "flex-col",
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/${post.image}`}
        alt=""
        loading="lazy"
        className={cn(
          "w-full object-cover",
          featured ? "h-60 lg:h-auto lg:w-1/2" : "h-48",
        )}
      />
      <div
        className={cn(
          "flex flex-1 flex-col gap-3 p-6",
          featured && "justify-center lg:p-10",
        )}
      >
        <p className="w-fit rounded-full bg-(--lp-ember) px-3 py-0.5 text-[15px] font-medium text-(--lp-ember-ink)">
          {post.category}
        </p>
        <h2
          className={cn(
            "font-semibold leading-tight tracking-[-0.03em]",
            featured ? "text-3xl sm:text-4xl" : "text-2xl",
          )}
        >
          {post.title}
        </h2>
        <p className="text-[18px] leading-relaxed text-(--lp-muted)">
          {post.excerpt}
        </p>
        <PostMeta post={post} className="mt-auto pt-2" />
      </div>
    </Link>
  );
}

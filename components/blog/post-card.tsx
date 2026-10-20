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
    <p className={cn("text-sm text-[#555655]", className)}>
      {post.author} · {formatBlogDate(post.publishedAt)} · {post.readMinutes}{" "}
      min read
    </p>
  );
}

/** A post in the blog index; the featured post spans the grid and reads larger. */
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
        "group flex overflow-hidden rounded-3xl border-[1.5px] border-[#E5DFD3] bg-white transition-all hover:-translate-y-0.5 hover:border-[#0B3E26] hover:shadow-[3px_3px_0_#0B3E26]",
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
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#EA580C]">
          {post.category}
        </p>
        <h2
          className={cn(
            "font-extrabold leading-tight tracking-tight text-[#0B3E26]",
            featured ? "text-3xl sm:text-4xl" : "text-xl",
          )}
        >
          {post.title}
        </h2>
        <p className="text-[15px] leading-relaxed text-[#555655]">
          {post.excerpt}
        </p>
        <PostMeta post={post} className="mt-auto pt-2" />
      </div>
    </Link>
  );
}

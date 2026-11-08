import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";
import { getBlogPost } from "@/lib/blog";

export const runtime = "nodejs";

export const alt = "Shikaly blog";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function BlogOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  return renderOgImage({
    variant: "blog",
    headline: post?.title ?? "Notes from the till",
    eyebrow: `Blog · ${post?.category ?? "Shikaly"}`,
    byline: post ? `${post.author} · ${post.readMinutes} min read` : "Shikaly",
  });
}

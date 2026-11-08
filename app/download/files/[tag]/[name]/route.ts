import { findDesktopFile } from "@/lib";

export const dynamic = "force-dynamic";

interface IRouteContext {
  params: Promise<{ tag: string; name: string }>;
}

/** Hands a desktop build to the visitor from this site, without sending them to where it is stored. */
export async function GET(_request: Request, { params }: IRouteContext): Promise<Response> {
  const { tag, name } = await params;
  const file = await findDesktopFile(decodeURIComponent(tag), decodeURIComponent(name)).catch(() => null);
  if (!file) return new Response("That file isn't available.", { status: 404 });

  const upstream = await fetch(file.sourceUrl);
  if (!upstream.ok || !upstream.body) return new Response("The download isn't available right now. Try again soon.", { status: 502 });

  return new Response(upstream.body, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(file.sizeBytes),
      "Content-Disposition": `attachment; filename="${decodeURIComponent(name).replace(/"/g, "")}"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}

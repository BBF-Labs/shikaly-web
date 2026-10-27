import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { CONFIG } from "@/utils/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Opening link",
  robots: { index: false, follow: false },
};

const CODE_PATTERN = /^[A-Za-z0-9]+$/;

async function resolveDestination(code: string): Promise<string | null> {
  try {
    const res = await fetch(`${CONFIG.API_BASE_URL}/v1/short-links/${code}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: { url?: string } | null };
    return body.data?.url ?? null;
  } catch {
    return null;
  }
}

function pathOf(destination: string): string | null {
  try {
    const url = new URL(destination);
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

export default async function ShortLinkPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!CODE_PATTERN.test(code)) notFound();

  const destination = await resolveDestination(code);
  const path = destination ? pathOf(destination) : null;
  if (!path) notFound();

  redirect(path);
}

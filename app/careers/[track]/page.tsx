import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CareerTrackView } from "@/components/careers/career-track-view";
import { CAREER_TRACKS, getCareerTrack } from "@/lib/careers";

type Props = { params: Promise<{ track: string }> };

export function generateStaticParams() {
  return CAREER_TRACKS.map((track) => ({ track: track.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { track: slug } = await params;
  const track = getCareerTrack(slug);
  if (!track) return { title: "Careers" };
  return {
    title: `${track.title} careers`,
    description: track.short,
    alternates: { canonical: `/careers/${track.slug}` },
  };
}

export default async function CareerTrackPage({ params }: Props) {
  const { track: slug } = await params;
  const track = getCareerTrack(slug);
  if (!track) notFound();
  return <CareerTrackView track={track} />;
}

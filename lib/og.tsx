import fs from "fs";
import path from "path";

import { ImageResponse } from "next/og";

/**
 * Open Graph templates (1200 x 630) from the brand sheet: green for core pages, cream for the blog,
 * photos for industries. Logo top-left, one headline, kente as the accent.
 */
export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = "image/png";

const FOREST = "#0B3E26";
const DEEP = "#072B1A";
const ORANGE = "#F4511E";
const GOLD = "#F2B632";
const CREAM = "#FAF7F2";
const SOFT = "#B9D3C6";

export type OgVariant = "home" | "blog" | "feature" | "industry";

export interface OgProps {
  variant: OgVariant;
  headline: string;
  eyebrow?: string;
  subline?: string;
  /** Blog posts: "Author name · 5 min read". */
  byline?: string;
  /** A file under public/, for the photo or product image. */
  image?: string;
}

function publicFile(...segments: string[]): Buffer {
  return fs.readFileSync(path.join(process.cwd(), "public", ...segments));
}

function dataUri(file: string): string {
  const extension = path.extname(file).slice(1).toLowerCase();
  const mime = extension === "jpg" ? "image/jpeg" : `image/${extension}`;

  return `data:${mime};base64,${publicFile(file).toString("base64")}`;
}

const Logo = ({ light }: { light: boolean }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    alt="shikaly"
    src={dataUri(
      light
        ? "assets/logo/shikaly-landscape-white.png"
        : "assets/logo/shikaly-landscape.png",
    )}
    height={52}
    width={Math.round(52 * (429 / 120))}
  />
);

const KenteBar = () => (
  <div
    style={{
      display: "flex",
      width: "100%",
      height: 14,
      position: "absolute",
      left: 0,
      bottom: 0,
    }}
  >
    <div style={{ display: "flex", flex: 45, background: FOREST }} />
    <div style={{ display: "flex", flex: 32, background: ORANGE }} />
    <div style={{ display: "flex", flex: 23, background: GOLD }} />
  </div>
);

function headlineStyle(color: string, size = 64) {
  return {
    display: "flex",
    fontFamily: "Space Grotesk",
    fontWeight: 700,
    fontSize: size,
    lineHeight: 1.08,
    letterSpacing: -1.5,
    color,
  } as const;
}

function Eyebrow({ text, color }: { text: string; color: string }) {
  return (
    <div
      style={{
        display: "flex",
        fontFamily: "Space Grotesk",
        fontWeight: 500,
        fontSize: 22,
        letterSpacing: 3,
        color,
        textTransform: "uppercase",
      }}
    >
      {text}
    </div>
  );
}

function Template({
  variant,
  headline,
  eyebrow,
  subline,
  byline,
  image,
}: OgProps) {
  if (variant === "blog") {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px 78px",
          background: CREAM,
          position: "relative",
        }}
      >
        <Logo light={false} />
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {eyebrow ? <Eyebrow text={eyebrow} color={ORANGE} /> : null}
          <div style={{ ...headlineStyle(FOREST, 68), maxWidth: 1000 }}>
            {headline}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: "Inter",
            fontSize: 24,
            color: "#5a615d",
          }}
        >
          {byline ?? ""}
        </div>
        <KenteBar />
      </div>
    );
  }

  if (variant === "industry" && image) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: DEEP,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          src={dataUri(image)}
          width={1200}
          height={630}
          style={{
            position: "absolute",
            inset: 0,
            objectFit: "cover",
            width: 1200,
            height: 630,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            background:
              "linear-gradient(90deg, rgba(7,43,26,0.88) 0%, rgba(7,43,26,0.55) 55%, rgba(7,43,26,0.15) 100%)",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 72px",
            width: "100%",
            height: "100%",
          }}
        >
          <Logo light />
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {eyebrow ? <Eyebrow text={eyebrow} color={GOLD} /> : null}
            <div style={{ ...headlineStyle("#FFFFFF", 70), maxWidth: 720 }}>
              {headline}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isHome = variant === "home";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: isHome ? DEEP : FOREST,
        position: "relative",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          width: image ? 700 : 1200,
          height: "100%",
        }}
      >
        <Logo light />
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {eyebrow ? <Eyebrow text={eyebrow} color={GOLD} /> : null}
          <div
            style={{
              ...headlineStyle("#FFFFFF", isHome ? 72 : 62),
              maxWidth: 560,
            }}
          >
            {headline}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: "Inter",
            fontSize: 24,
            lineHeight: 1.4,
            color: SOFT,
            maxWidth: 520,
            minHeight: 34,
          }}
        >
          {subline ?? ""}
        </div>
      </div>
      {image ? (
        isHome ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt=""
            src={dataUri(image)}
            width={500}
            height={630}
            style={{ width: 500, height: 630, objectFit: "cover" }}
          />
        ) : (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 500,
              height: 630,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              src={dataUri(image)}
              width={460}
              height={560}
              style={{ width: 460, height: 560, objectFit: "contain" }}
            />
          </div>
        )
      ) : null}
    </div>
  );
}

export function renderOgImage(props: OgProps): ImageResponse {
  return new ImageResponse(<Template {...props} />, {
    ...OG_SIZE,
    fonts: [
      {
        name: "Space Grotesk",
        data: publicFile("fonts", "spacegrotesk-bold.ttf"),
        weight: 700,
        style: "normal",
      },
      {
        name: "Space Grotesk",
        data: publicFile("fonts", "spacegrotesk-medium.ttf"),
        weight: 500,
        style: "normal",
      },
      {
        name: "Inter",
        data: publicFile("fonts", "inter-regular.ttf"),
        weight: 400,
        style: "normal",
      },
    ],
  });
}

import fs from "fs";
import path from "path";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export const alt = "Shikaly | Modular Business Suite for Ghanaian Retail & SMEs";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  // Load self-hosted brand fonts synchronously in Node runtime
  const bricolagePath = path.join(
    process.cwd(),
    "public",
    "fonts",
    "bricolagegrotesque-opsz-wdth-wght--bold.ttf"
  );
  const dmSansPath = path.join(
    process.cwd(),
    "public",
    "fonts",
    "dmsans-medium.ttf"
  );

  const bricolageFont = fs.readFileSync(bricolagePath);
  const dmSansFont = fs.readFileSync(dmSansPath);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 68px",
          background: "linear-gradient(135deg, #0D281D 0%, #071710 45%, #030B08 100%)",
          color: "#FAF7F2",
          fontFamily: "'DM Sans', sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Subtle Ambient Radial Lighting */}
        <div
          style={{
            position: "absolute",
            top: -120,
            right: -100,
            width: 600,
            height: 600,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(234, 88, 12, 0.32) 0%, rgba(234, 88, 12, 0) 70%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -150,
            left: -100,
            width: 550,
            height: 550,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(147, 226, 187, 0.16) 0%, rgba(147, 226, 187, 0) 70%)",
            display: "flex",
          }}
        />

        {/* Decorative Luxury Inner Frame */}
        <div
          style={{
            position: "absolute",
            top: 24,
            left: 24,
            right: 24,
            bottom: 24,
            borderRadius: 24,
            border: "1px solid rgba(147, 226, 187, 0.18)",
            display: "flex",
          }}
        />

        {/* Top Header: Brand Wordmark + Category Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            zIndex: 10,
          }}
        >
          {/* Brand Lockup */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span
              style={{
                fontFamily: "'Bricolage Grotesque', sans-serif",
                fontSize: 46,
                fontWeight: 700,
                letterSpacing: "-0.03em",
                color: "#FAF7F2",
              }}
            >
              Shikaly
            </span>
            {/* Canonical Ember Diamond Mark */}
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              style={{ display: "flex" }}
            >
              <path
                d="M12 0L15.2 8.8L24 12L15.2 15.2L12 24L8.8 15.2L0 12L8.8 8.8L12 0Z"
                fill="#EA580C"
              />
            </svg>
          </div>

          {/* Business Suite Pill */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 22px",
              borderRadius: 9999,
              background: "rgba(14, 48, 34, 0.75)",
              border: "1px solid rgba(147, 226, 187, 0.35)",
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#10B981",
                display: "flex",
                boxShadow: "0 0 10px #10B981",
              }}
            />
            <span
              style={{
                fontSize: 14,
                fontWeight: 600,
                letterSpacing: "0.08em",
                color: "#93E2BB",
                textTransform: "uppercase",
              }}
            >
              Modular Business Suite
            </span>
          </div>
        </div>

        {/* Center Content: Eyebrow + Main Title + Subtitle */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            zIndex: 10,
            marginTop: 10,
            marginBottom: 10,
          }}
        >
          <span
            style={{
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: "0.14em",
              color: "#EA580C",
              textTransform: "uppercase",
            }}
          >
            Mini-Marts · Boutiques · Electronics · Pharmacies · Campus
          </span>

          <h1
            style={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontSize: 58,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              margin: 0,
              maxWidth: 1040,
            }}
          >
            Sell, Track Stock, Manage Staff &amp; Get Paid.
          </h1>

          <p
            style={{
              fontSize: 22,
              lineHeight: 1.4,
              color: "#D1D5DB",
              margin: 0,
              maxWidth: 960,
            }}
          >
            Modular business suite for Ghanaian retail — offline-capable point of sale, multi-branch inventory, staff roles, and Paystack &amp; MoMo payments.
          </p>
        </div>

        {/* Feature Pillars Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            zIndex: 10,
          }}
        >
          {[
            { icon: "⚡", label: "Offline-Capable POS" },
            { icon: "📦", label: "Stock & Multi-Branch" },
            { icon: "👥", label: "Staff & Shift Roles" },
            { icon: "💳", label: "Paystack & MoMo" },
          ].map((pill) => (
            <div
              key={pill.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 18px",
                borderRadius: 12,
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
              }}
            >
              <span style={{ fontSize: 16 }}>{pill.icon}</span>
              <span
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: "#FAF7F2",
                }}
              >
                {pill.label}
              </span>
            </div>
          ))}
        </div>

        {/* Footer Row: Domain + Brand Tagline */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            zIndex: 10,
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            paddingTop: 18,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "#EA580C",
                letterSpacing: "0.02em",
              }}
            >
              shikaly.app
            </span>
            <span style={{ color: "#6B7280", fontSize: 14 }}>•</span>
            <span style={{ color: "#9CA3AF", fontSize: 14 }}>
              Accra, Ghana
            </span>
          </div>

          <span
            style={{
              fontSize: 15,
              color: "#9CA3AF",
              fontStyle: "italic",
            }}
          >
            Sell more. Worry less. Grow every day.
          </span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Bricolage Grotesque",
          data: bricolageFont,
          style: "normal",
          weight: 700,
        },
        {
          name: "DM Sans",
          data: dmSansFont,
          style: "normal",
          weight: 500,
        },
      ],
    }
  );
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Shikaly | Business Suite",
    short_name: "Shikaly",
    description:
      "Modular business suite for Ghanaian retail and SMEs — offline-capable point of sale, inventory tracking, staff management, and multi-channel payments.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7F2",
    theme_color: "#0E3022",
    categories: ["business", "finance", "productivity"],
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcuts: [
      {
        name: "Point of Sale",
        short_name: "POS",
        description: "Open the Point of Sale register",
        url: "/pos",
        icons: [{ src: "/icon.png", sizes: "512x512" }],
      },
      {
        name: "Dashboard",
        short_name: "Dashboard",
        description: "View sales, stock, and business operations",
        url: "/dashboard",
        icons: [{ src: "/icon.png", sizes: "512x512" }],
      },
      {
        name: "Sign In",
        short_name: "Sign In",
        description: "Sign in to your Shikaly account",
        url: "/login",
        icons: [{ src: "/icon.png", sizes: "512x512" }],
      },
      {
        name: "Create Account",
        short_name: "Sign Up",
        description: "Register a new business account",
        url: "/signup",
        icons: [{ src: "/icon.png", sizes: "512x512" }],
      },
    ],
  };
}

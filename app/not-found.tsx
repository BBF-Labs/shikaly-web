import Link from "next/link";

import { BrandLockup } from "@/components/layout";

const NotFoundPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto flex flex-col items-center space-y-6 text-center max-w-lg">

        {/* Centered & Enlarged Image */}
        <div className="flex justify-center w-full" aria-label="Shikaly home">
          <BrandLockup size="lg" priority />
        </div>

        {/* 404 & Text Stacked & Centered */}
        <div className="flex flex-col items-center space-y-3">
          <p className="text-6xl font-extrabold text-primary tracking-tight">
            404
          </p>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight sm:text-4xl">
            Page not found
          </h1>
          <p className="text-base text-muted-foreground max-w-sm">
            Please check the URL in the address bar and try again.
          </p>
        </div>

        {/* Centered Action Buttons */}
        <div className="flex flex-wrap justify-center gap-3 pt-4">
          <Link
            href="/"
            className="inline-flex items-center px-4 py-2 text-sm font-medium rounded shadow-sm bg-primary text-primary-foreground hover:bg-primary/80 focus:outline-none focus:ring-3 focus:ring-ring/50 focus:ring-offset-2"
          >
            Go back home
          </Link>
          <Link
            href="mailto:hello@shikaly.com"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded bg-secondary text-secondary-foreground hover:bg-secondary/80 focus:outline-none focus:ring-3 focus:ring-ring/50 focus:ring-offset-2"
          >
            Contact support
          </Link>
        </div>

      </div>
    </div>
  );
};

export default NotFoundPage;
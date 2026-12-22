import type { Metadata } from "next";
import { LinkButton } from "@/components/ui/button";
import { PageShell } from "@/components/ui/page-intro";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageShell className="pb-28">
      <div className="flex min-h-[60dvh] flex-col justify-center border-b border-mist pb-14">
        <p className="type-display tabular text-[clamp(5rem,22vw,15rem)] leading-[0.8] text-ultramarine" aria-hidden>
          404
        </p>
        <h1 className="type-display mt-8 text-[clamp(2.4rem,6vw,4.5rem)]">Page not found</h1>
        <p className="mt-4 max-w-xl text-lg text-slate">
          The link may be old, or the page has moved. Everything in the shop is still a click away.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <LinkButton href="/products" size="lg">
            Browse the catalog
          </LinkButton>
          <LinkButton href="/" size="lg" variant="secondary">
            Go to the home page
          </LinkButton>
        </div>
      </div>
    </PageShell>
  );
}

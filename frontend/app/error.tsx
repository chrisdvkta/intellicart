"use client";

import { useEffect } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { PageShell } from "@/components/ui/page-intro";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageShell className="pb-28">
      <div role="alert" className="flex min-h-[55dvh] flex-col justify-center border-b border-mist pb-14">
        <h1 className="type-display text-[clamp(2.4rem,6vw,4.5rem)]">This page didn&apos;t load</h1>
        <p className="mt-4 max-w-xl text-lg text-slate">
          Something went wrong on our side. Try again, and if it keeps happening, come back in a minute.
        </p>
        {error.digest && <p className="type-compact mt-3 text-sm text-slate">Reference {error.digest}</p>}
        <div className="mt-9 flex flex-wrap gap-3">
          <Button size="lg" onClick={reset}>
            Try again
          </Button>
          <LinkButton href="/" size="lg" variant="secondary">
            Go to the home page
          </LinkButton>
        </div>
      </div>
    </PageShell>
  );
}

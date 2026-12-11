"use client";

import * as React from "react";
import { buttonVariants } from "@/components/ui/button";

// Events are sent from the browser, so mail scanners that only fetch the HTML are not counted.
export function Landing({ id, firm, video, cta }: { id: string; firm: string; video?: string; cta?: string }) {
  const sent = React.useRef(0);
  const send = React.useCallback(
    (type: string, pct?: number) =>
      fetch("/api/track", { method: "POST", keepalive: true, body: JSON.stringify({ id, type, pct }) }),
    [id]
  );

  React.useEffect(() => {
    send("click");
  }, [send]);

  function onTime(e: React.SyntheticEvent<HTMLVideoElement>) {
    const { currentTime, duration } = e.currentTarget;
    const quarter = Math.floor((currentTime / duration) * 4) * 25;
    if (quarter > sent.current) {
      sent.current = quarter;
      send("watch", quarter);
    }
  }

  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-4 py-12 text-center">
      <h1 className="text-2xl font-semibold">{firm ? `A short video for ${firm}` : "A short video for your firm"}</h1>
      {video ? (
        <video src={video} controls playsInline onTimeUpdate={onTime} className="w-full rounded-xl border" />
      ) : (
        <p className="w-full rounded-xl border p-12 text-muted-foreground">Video coming soon</p>
      )}
      {cta && (
        <a href={cta} onClick={() => send("action")} className={buttonVariants({ size: "lg" })}>
          Book a call
        </a>
      )}
    </main>
  );
}

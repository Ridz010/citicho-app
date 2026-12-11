"use client";

import { useEffect, useMemo, useState } from "react";
import { PiCopyBold, PiDownloadSimpleBold, PiShareNetworkBold, PiTelegramLogoBold, PiWhatsappLogoBold, PiXLogoBold } from "react-icons/pi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Language } from "@/lib/preferences";
import { formatDayMonth, formatHours } from "../content";
import { periodDays, type Wrapped } from "../domain/wrapped";
import { progressContent, wrappedTrend } from "../progress-content";
import { renderWrappedCard, type WrappedCard } from "./wrapped-image";

type ImageState = { status: "loading" } | { status: "ready"; file: File; url: string } | { status: "failed" };

/**
 * Sharing the recap. The card image is drawn on the device; on phones the
 * system share sheet sends it straight to WhatsApp, Instagram and the rest.
 * Chat apps without file sharing get the short message and a link instead,
 * and the image can always be downloaded for a story or status.
 */
export default function WrappedShare({ wrapped, language, summary }: { wrapped: Wrapped; language: Language; summary: string }) {
  const content = progressContent[language].wrapped;
  const copy = content.share;
  const hours = formatHours(wrapped.totalMinutes, language);
  const periodName = content.periods[wrapped.period];
  const persona = content.persona.names[wrapped.persona].name;
  const total = periodDays[wrapped.period];

  const card = useMemo<WrappedCard>(
    () => ({
      brand: "CitiCho",
      kicker: content.cover.kicker,
      range: content.range(formatDayMonth(wrapped.from, language), formatDayMonth(wrapped.to, language)),
      headline: content.cover.title(periodName),
      hoursLabel: content.hours.kicker,
      hours,
      trend: wrappedTrend(wrapped, language),
      days: wrapped.days.map((day) => day.minutes),
      bestIndex: wrapped.bestDay ? wrapped.days.findIndex((day) => day.date === wrapped.bestDay?.date) : null,
      stats: [
        { value: `${wrapped.activeDays}/${total}`, label: copy.image.activeDays },
        { value: String(wrapped.tasksFinished), label: copy.image.finished },
        { value: String(wrapped.longestStreak), label: copy.image.streak },
      ],
      personaLabel: content.persona.kicker,
      persona,
      footer: copy.image.footer,
    }),
    [wrapped, language, content, copy, hours, periodName, persona, total],
  );

  const [image, setImage] = useState<ImageState>({ status: "loading" });
  const [canShareFile, setCanShareFile] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let url: string | null = null;
    renderWrappedCard(card)
      .then((blob) => {
        if (cancelled) return;
        const file = new File([blob], copy.fileName(wrapped.period), { type: "image/png" });
        url = URL.createObjectURL(blob);
        setImage({ status: "ready", file, url });
        setCanShareFile(typeof navigator.canShare === "function" && navigator.canShare({ files: [file] }));
      })
      .catch((error: unknown) => {
        console.error("[wrapped] share image", error);
        if (!cancelled) setImage({ status: "failed" });
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [card, copy, wrapped.period]);

  const message = copy.message({ period: periodName, hours, active: wrapped.activeDays, total, persona });
  const link = () => window.location.origin;

  function open(url: string) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function shareImage() {
    if (image.status !== "ready") return;
    try {
      await navigator.share({ files: [image.file], title: content.cover.kicker, text: `${message} ${link()}` });
    } catch (error) {
      // Closing the share sheet is not an error worth showing.
      if (!(error instanceof DOMException && error.name === "AbortError")) toast.error(copy.failed);
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(`${summary}\n\n${message} ${link()}`);
      toast.success(content.copied);
    } catch {
      toast.error(content.copyFailed);
    }
  }

  return (
    <section aria-labelledby="wrapped-share-title" className="paper-sheet grid gap-4">
      <div className="grid gap-1">
        <h2 id="wrapped-share-title" className="sheet-title">
          {copy.title}
        </h2>
        <p className="sheet-intro">{copy.intro}</p>
      </div>

      <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-4">
        <div className="aspect-9/16 w-30 overflow-hidden rounded-md border-2 border-foreground bg-(--first-colors-of-spring) shadow-control">
          {image.status === "ready" ? (
            // A blob URL made on the device: next/image cannot optimise it.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image.url} alt={copy.previewAlt} className="size-full object-cover" />
          ) : (
            <p
              className="grid size-full place-items-center p-3 text-center text-xs font-bold text-(--midnight-mirage) motion-safe:animate-pulse"
              role="status"
            >
              {image.status === "loading" ? copy.preparing : copy.failed}
            </p>
          )}
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{copy.instagramHint}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {canShareFile && (
          <Button type="button" variant="secondary" size="lg" className="h-11" onClick={shareImage}>
            <PiShareNetworkBold aria-hidden />
            {copy.native}
          </Button>
        )}
        {image.status === "ready" && (
          <Button asChild variant={canShareFile ? "outline" : "secondary"} size="lg" className="h-11">
            <a href={image.url} download={image.file.name}>
              <PiDownloadSimpleBold aria-hidden />
              {copy.download}
            </a>
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-11"
          onClick={() => open(`https://wa.me/?text=${encodeURIComponent(`${message} ${link()}`)}`)}
        >
          <PiWhatsappLogoBold aria-hidden />
          {copy.whatsapp}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-11"
          onClick={() => open(`https://t.me/share/url?url=${encodeURIComponent(link())}&text=${encodeURIComponent(message)}`)}
        >
          <PiTelegramLogoBold aria-hidden />
          {copy.telegram}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-11"
          aria-label={`${copy.x} (Twitter)`}
          onClick={() => open(`https://x.com/intent/post?text=${encodeURIComponent(message)}&url=${encodeURIComponent(link())}`)}
        >
          <PiXLogoBold aria-hidden />
          {copy.x}
        </Button>
        <Button type="button" variant="ghost" size="lg" className="h-11" onClick={copyText}>
          <PiCopyBold aria-hidden />
          {copy.copy}
        </Button>
      </div>
    </section>
  );
}

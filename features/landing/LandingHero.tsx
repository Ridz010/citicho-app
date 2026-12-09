import { useRef, useState } from "react";
import { PiCalendarBlankBold, PiXBold } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import ShapeGrid from "@/components/ShapeGrid";
import AnimatedContent from "@/components/AnimatedContent";
import TechText from "@/components/TechText";
import Crosshair from "@/components/Crosshair";
import Shuffle from "@/components/Shuffle";
import { DemoArrow, MarkerStroke } from "./InkMarks";
import { usePreferences, type Language } from "./preferences";
import "./hero.css";

const weeklyHours = [4, 7, 9, 5];
const ranges = ["1–7", "8–14", "15–21", "22–28"];
const statusColors = {
  comfortable: "bg-comfortable text-comfortable-foreground",
  busy: "bg-busy text-busy-foreground",
  overload: "bg-overload text-overload-foreground",
};

const copy = {
  id: {
    title: "Jumat, kumpul.",
    lead: "Hari ini,",
    emphasis: "cicil.",
    body: "Ada laporan yang harus dikumpulkan Jumat? Masukkan tenggat dan perkiraan jamnya. Lihat bagian yang muat di sela kegiatanmu hari ini.",
    demo: "Coba Ruang Demo",
    account: "Masuk / Daftar",
    preview: "Peta beban pribadi",
    month: "Desember",
    sample: "Data simulasi",
    week: "Minggu",
    hours: "jam",
    of: "dari",
    comfortable: "Lega",
    busy: "Padat",
    overload: "Overload",
    capacity: "Kapasitas per minggu",
    explain:
      "Ubah waktu yang tersedia untuk melihat pengaruhnya pada beban empat minggu.",
    close: "Tutup",
  },
  en: {
    title: "Due Friday.",
    lead: "One page",
    emphasis: "today.",
    body: "Got a report due Friday? Add its deadline and the hours you think it’ll take. See what fits between the things you already have on today.",
    demo: "Try the demo room",
    account: "Log in / Sign up",
    preview: "Personal workload",
    month: "December",
    sample: "Simulated data",
    week: "Week",
    hours: "hours",
    of: "of",
    comfortable: "Comfortable",
    busy: "Busy",
    overload: "Overload",
    capacity: "Weekly capacity",
    explain:
      "Adjust the time available to see how it affects four weeks of work.",
    close: "Close",
  },
};

function WorkloadPreview({
  language,
  capacity,
  animated = false,
}: {
  language: Language;
  capacity: number;
  animated?: boolean;
}) {
  const t = copy[language];
  const sheet = useRef<HTMLDivElement>(null);
  return (
    <div ref={sheet} className="planner-sheet">
      {animated && (
        <Crosshair
          containerRef={sheet}
          targetSelector="[data-week]"
          color="#00804c"
          targetEffect="lock"
          hideCursor={false}
          showCoordinates={false}
          clickPulse={false}
          opacity={0.45}
          gap={12}
          style={{ zIndex: 1 }}
          className="planner-crosshair"
        />
      )}
      <div className="flex items-center justify-between gap-3 border-b-2 border-foreground pb-4">
        <span className="flex items-center gap-2 font-bold">
          <PiCalendarBlankBold size={22} aria-hidden />
          {t.preview}
        </span>
        <span className="text-xs font-semibold text-muted-foreground">
          {t.sample}
        </span>
      </div>
      <div className="planner-month">
        <p className={animated ? "planner-month-fallback" : ""}>{t.month}</p>
        {animated && (
          <div className="planner-type" aria-hidden="true">
            <TechText
              key={language}
              text={t.month}
              align="left"
              fontSize={60}
              fontWeight={800}
              intro="assemble"
              introDuration={0.8}
              sweep={false}
              draggable={false}
              labels={false}
              selection={false}
              specks={0}
              clickKick={false}
            />
          </div>
        )}
      </div>
      <ol className="planner-weeks">
        {weeklyHours.map((hours, i) => {
          const status =
            hours * 100 <= 70 * capacity
              ? "comfortable"
              : hours <= capacity
                ? "busy"
                : "overload";
          return (
            <li key={ranges[i]} data-week="" className="planner-row">
              <span className="font-semibold tabular-nums">{ranges[i]}</span>
              <span className="planner-load">
                <span className={`planner-status ${statusColors[status]}`}>
                  <strong>{t[status]}</strong>
                </span>
              </span>
              <span className="text-right tabular-nums">
                {hours}/{capacity} {t.hours}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function LandingHero({ language }: { language: Language }) {
  const t = copy[language];
  const dialog = useRef<HTMLDialogElement>(null);
  const [capacity, setCapacity] = useState(8);
  const { theme } = usePreferences();

  return (
    <section className="planning-hero" aria-labelledby="hero-title">
      <div className="hero-grid" aria-hidden="true">
        <ShapeGrid
          shape="square"
          cellSize={40}
          direction="none"
          speed={0}
          lineColor={theme === "dark" ? "#a6c8b5" : "#00804c"}
          opacity={0.16}
          glow={0}
          clickCascade={false}
          fade={0.6}
        />
      </div>
      <AnimatedContent
        className="hero-intro"
        trigger="mount"
        distance={14}
        duration={0.46}
        stagger={0.055}
        initialOpacity={0.45}
        style={{ visibility: "visible" }}
      >
        <h1
          id="hero-title"
          className="hero-headline"
          aria-label={`${t.title} ${t.lead} ${t.emphasis}`}
        >
          <span className="headline-line">{t.title}</span>{" "}
          <span className="headline-line">
            {t.lead}{" "}
            <span className="headline-mark">
              <Shuffle
                key={language}
                text={t.emphasis}
                tag="span"
                textAlign="left"
                shuffleDirection="up"
                duration={0.32}
                stagger={0.035}
                triggerOnHover={false}
                rootMargin="0px"
              />
              <MarkerStroke />
            </span>
          </span>
        </h1>
        <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t.body}
        </p>
        <div className="hero-actions mt-8 flex flex-wrap items-center gap-5">
          <DemoArrow />
          <Button
            variant="secondary"
            size="lg"
            onClick={() => {
              setCapacity(8);
              dialog.current?.showModal();
            }}
          >
            {t.demo}
          </Button>
          <a
            href="#akun"
            className="font-bold underline decoration-2 underline-offset-4 hover:text-primary"
          >
            {t.account}
          </a>
        </div>
      </AnimatedContent>
      <AnimatedContent
        trigger="mount"
        distance={22}
        duration={0.65}
        delay={0.09}
        style={{ visibility: "visible" }}
      >
        <div className="hero-sheet">
          <WorkloadPreview language={language} capacity={8} animated />
        </div>
      </AnimatedContent>
      <dialog
        ref={dialog}
        aria-labelledby="demo-heading"
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,32rem)] overflow-auto rounded-lg border-2 border-foreground bg-background p-5 text-foreground backdrop:bg-black/60 sm:p-7"
      >
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 id="demo-heading" className="text-xl font-bold">
            {t.preview}
          </h2>
          <Button
            size="icon"
            variant="outline"
            aria-label={t.close}
            onClick={() => dialog.current?.close()}
          >
            <PiXBold aria-hidden />
          </Button>
        </div>
        <p className="mb-5 text-sm text-muted-foreground">{t.explain}</p>
        <label className="mb-5 grid gap-2 font-bold">
          <span>
            {t.capacity} · {capacity} {t.hours}
          </span>
          <input
            type="range"
            min={2}
            max={16}
            value={capacity}
            onChange={(event) => setCapacity(Number(event.target.value))}
            className="w-full accent-primary"
          />
        </label>
        <WorkloadPreview language={language} capacity={capacity} />
      </dialog>
    </section>
  );
}
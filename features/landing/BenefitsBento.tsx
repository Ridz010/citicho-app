import MagicBento from "@/components/MagicBento";
import type { Language } from "./preferences";
import "./benefits.css";

function ScheduleDrawing({ english }: { english: boolean }) {
  return (
    <svg viewBox="0 0 340 165" aria-hidden="true" className="benefit-schedule">
      <g
        transform="rotate(-3 170 80)"
        stroke="var(--midnight-mirage)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      >
        <rect
          x="24"
          y="21"
          width="286"
          height="132"
          rx="6"
          fill="var(--midnight-mirage)"
        />
        <rect
          x="19"
          y="16"
          width="286"
          height="132"
          rx="6"
          fill="var(--praxeti-white)"
        />
        <path d="M19 55h286M119 55v92M210 55v92" fill="none" />
        {[50, 143, 236].map((x) => (
          <path
            key={x}
            d={`M${x} 25v-12q0-9 8-9t8 9`}
            fill="none"
            strokeLinecap="round"
          />
        ))}
        <g
          stroke="none"
          fill="var(--midnight-mirage)"
          fontSize="14"
          fontWeight="700"
        >
          <text x="35" y="45">
            {english ? "This week" : "Minggu ini"}
          </text>
          {(english ? ["Mon", "Tue", "Wed"] : ["Sen", "Sel", "Rab"]).map(
            (day, i) => (
              <text key={day} x={36 + i * 92} y="79">
                {day}
              </text>
            ),
          )}
        </g>
        {[0, 1, 2].map((i) => (
          <g
            key={i}
            className="schedule-block"
            style={{ animationDelay: `${i * 130}ms` }}
          >
            <rect
              x={34 + i * 92}
              y={91}
              width={65}
              height="18"
              rx="3"
              fill={i === 1 ? "var(--first-colors-of-spring)" : "var(--mantis)"}
            />
            <text
              x={43 + i * 92}
              y="104"
              stroke="none"
              fill="var(--midnight-mirage)"
              fontSize="12"
              fontWeight="700"
            >
              {english ? "2 hours" : "2 jam"}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

function CapacityDrawing() {
  return (
    <svg viewBox="0 0 110 80" aria-hidden="true">
      <path
        d="M12 64a43 43 0 0 1 86 0Z"
        fill="var(--first-colors-of-spring)"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        d="M18 60h7m4-23 5 6m21-16v8m25 4-5 6m10 15h8"
        stroke="var(--midnight-mirage)"
        strokeWidth="3"
      />
      <g className="capacity-needle" fill="var(--midnight-mirage)">
        <path d="m51 61 26-22-19 27Z" />
        <circle cx="55" cy="62" r="5" />
      </g>
    </svg>
  );
}

function AdjustDrawing() {
  return (
    <svg
      viewBox="0 0 110 80"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinejoin="round"
    >
      <rect x="6" y="22" width="31" height="36" rx="4" strokeDasharray="4 4" />
      <path d="M37 40h27m-8-8 8 8-8 8" />
      <g className="rescheduled-note" stroke="var(--midnight-mirage)">
        <rect
          x="72"
          y="18"
          width="31"
          height="39"
          rx="4"
          fill="var(--mantis)"
        />
        <path d="M72 29h31m-23 13 5 5 10-11" />
      </g>
    </svg>
  );
}

export default function BenefitsBento({ language }: { language: Language }) {
  const english = language === "en";
  const entries = [
    {
      id: "schedule",
      title: english
        ? "Monday: start with the outline"
        : "Senin, mulai dari kerangka",
      description: english
        ? "Use two hours for the outline. Tuesday is for writing, Wednesday for checking the draft."
        : "Sisihkan dua jam untuk kerangka laporan. Selasa untuk menulis, Rabu untuk membaca ulang.",
      drawing: <ScheduleDrawing english={english} />,
      rowSpan: 2,
    },
    {
      id: "capacity",
      title: english ? "Only four hours free?" : "Cuma punya empat jam?",
      description: english
        ? "Two hours still need a place. See the gap before you take on another task."
        : "Masih ada dua jam yang perlu tempat. Kamu bisa melihat selisihnya sebelum menerima tugas lain.",
      drawing: <CapacityDrawing />,
    },
    {
      id: "adjust",
      title: english ? "Wednesday filled up?" : "Rabu mendadak penuh?",
      description: english
        ? "Look for time on Thursday to check the draft. Keep the earlier sessions in place."
        : "Cari waktu di hari Kamis untuk membaca ulang. Sesi yang sudah kamu kerjakan tetap tercatat di rencanamu.",
      drawing: <AdjustDrawing />,
    },
  ];
  return (
    <MagicBento
      className="benefits-bento"
      columns={2}
      gap={16}
      radius={12}
      textAutoHide={false}
      enableStars={false}
      enableBorderGlow={false}
      enableSpotlight={false}
      enableMagnetism={false}
      enableTilt={false}
      clickEffect={false}
      style={{ gridAutoRows: "minmax(min-content, auto)" }}
      items={entries.map(({ id, title, description, drawing, rowSpan }) => ({
        id,
        rowSpan,
        content: (
          <div className={`benefit-layout benefit-${id}`}>
            <div className="benefit-drawing">{drawing}</div>
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </div>
        ),
      }))}
    />
  );
}

import { getWorkloadStatus } from "@/lib/workload";
import { demoCapacity, demoWeeks, type DemoContent } from "../content/demo";
import "./demo-backdrop.css";

const slotsPerHour = 2;

export default function DemoBackdrop({ content }: { content: DemoContent }) {
  const capacitySlots = demoCapacity.initial * slotsPerHour;

  return (
    <div className="demo-backdrop" aria-hidden="true">
      <p className="demo-backdrop-label">{content.sampleLabel}</p>
      <div className="demo-backdrop-weeks">
        {demoWeeks.map((week) => {
          const status = getWorkloadStatus(week.hours, demoCapacity.initial);
          return (
            <div key={week.range} className="demo-backdrop-week">
              <div className="demo-backdrop-stack" data-status={status}>
                {Array.from(
                  { length: week.hours * slotsPerHour },
                  (_, slot) => (
                    <span
                      key={slot}
                      className="demo-backdrop-cell"
                      data-over={slot >= capacitySlots || undefined}
                    />
                  ),
                )}
              </div>
              <p>
                {week.range}
                <span>{content.status[status]}</span>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

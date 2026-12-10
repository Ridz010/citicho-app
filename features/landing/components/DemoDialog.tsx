"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PiCalendarBlankBold, PiXBold } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { getWorkloadStatus } from "@/lib/workload";
import { demoCapacity, demoContent, demoWeeks } from "../content/demo";
import { useLanguage } from "@/lib/preferences";
import "./demo-dialog.css";

const DemoDialogContext = createContext<{ openDemo: () => void } | null>(null);

export function useDemoDialog() {
  const context = useContext(DemoDialogContext);
  if (!context) throw new Error("useDemoDialog needs DemoDialogProvider");
  return context;
}

export function DemoDialogProvider({ children }: { children: ReactNode }) {
  const content = demoContent[useLanguage()];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [capacity, setCapacity] = useState<number>(demoCapacity.initial);

  const openDemo = useCallback(() => {
    setCapacity(demoCapacity.initial);
    dialogRef.current?.showModal();
  }, []);
  const contextValue = useMemo(() => ({ openDemo }), [openDemo]);

  return (
    <DemoDialogContext.Provider value={contextValue}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="demo-dialog-title"
        className="demo-dialog"
      >
        <div className="demo-dialog-head">
          <h2 id="demo-dialog-title">{content.title}</h2>
          <Button
            size="icon"
            variant="outline"
            className="size-11"
            aria-label={content.close}
            onClick={() => dialogRef.current?.close()}
          >
            <PiXBold aria-hidden />
          </Button>
        </div>
        <p className="demo-dialog-explain">{content.explain}</p>
        <label className="demo-dialog-capacity">
          <span>
            {content.capacityLabel} · {capacity} {content.hoursUnit}
          </span>
          <input
            type="range"
            min={demoCapacity.min}
            max={demoCapacity.max}
            value={capacity}
            onChange={(event) => setCapacity(Number(event.target.value))}
          />
        </label>
        <div className="demo-sheet">
          <div className="demo-sheet-head">
            <span>
              <PiCalendarBlankBold aria-hidden />
              {content.title}
            </span>
            <span className="demo-sheet-sample">{content.sampleLabel}</span>
          </div>
          <table>
            <caption className="sr-only">{content.title}</caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">{content.weekLabel}</th>
                <th scope="col">Status</th>
                <th scope="col">{content.hoursUnit}</th>
              </tr>
            </thead>
            <tbody>
              {demoWeeks.map((week) => {
                const status = getWorkloadStatus(week.hours, capacity);
                return (
                  <tr key={week.range}>
                    <th scope="row">{week.range}</th>
                    <td>
                      <span className="demo-status" data-status={status}>
                        {content.status[status]}
                      </span>
                    </td>
                    <td>
                      {week.hours}/{capacity} {content.hoursUnit}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </dialog>
    </DemoDialogContext.Provider>
  );
}

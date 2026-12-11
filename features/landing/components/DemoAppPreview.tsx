import type { DemoBandContent } from "../content/demoBand";
import "./demo-app-preview.css";

/**
 * A drawing of the demo account's Today page, used as the picture inside the
 * expanding demo card. Decorative: the real text and controls sit in the panel
 * on top of it.
 */
export default function DemoAppPreview({
  content,
}: {
  content: DemoBandContent["preview"];
}) {
  return (
    <div className="demo-app" aria-hidden="true">
      <div className="demo-app-sheet demo-app-plan">
        <div className="demo-app-head">
          <strong>{content.title}</strong>
          <span>{content.sampleLabel}</span>
        </div>
        <ul>
          {content.rows.map((row) => (
            <li key={row.task}>
              <span className="demo-app-cells" data-status={row.status}>
                {Array.from({ length: row.cells }, (_, index) => (
                  <span key={index} />
                ))}
              </span>
              <span className="demo-app-task">
                <b>{row.task}</b>
                <small>{row.step}</small>
              </span>
              <span className="demo-app-hours">{row.hours}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="demo-app-side">
        <div className="demo-app-sheet demo-app-focus">
          <span>{content.focusLabel}</span>
          <strong>{content.focusClock}</strong>
        </div>
        <div className="demo-app-sheet demo-app-note">
          <b>{content.noteTitle}</b>
          <p>{content.note}</p>
        </div>
      </div>
    </div>
  );
}

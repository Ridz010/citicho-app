import { SkeletonBlock } from "./primitives";

/** Loading state shared by the app pages: heading, one focus sheet, two side sheets. */
export default function PageSkeleton({ label }: { label: string }) {
  return (
    <div className="app-page" role="status" aria-label={label}>
      <SkeletonBlock className="h-11 w-72 max-w-full" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <SkeletonBlock className="h-80" />
        <div className="grid gap-6">
          <SkeletonBlock className="h-36" />
          <SkeletonBlock className="h-36" />
        </div>
      </div>
      <SkeletonBlock className="h-40" />
    </div>
  );
}

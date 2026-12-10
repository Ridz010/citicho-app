import type { Metadata } from "next";
import GuideView from "@/features/planner/components/GuideView";

export const metadata: Metadata = { title: "Panduan · CitiCho" };

/** Static: the guide needs no data, only the visitor's language. */
export default function GuidePage() {
  return <GuideView />;
}

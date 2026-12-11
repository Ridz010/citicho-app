import { getSessionUser } from "../server/session";
import { SessionMarker } from "./SessionHint";

/** Reads the session for the landing page. Render it inside <Suspense>. */
export default async function LandingSession() {
  const user = await getSessionUser();
  return <SessionMarker signedIn={user !== null} />;
}

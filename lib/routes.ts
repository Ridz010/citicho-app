export const routes = {
  home: "/",
  login: "/login",
  signup: "/signup",
  authCallback: "/auth/callback",
  dashboard: "/dashboard",
  deadlines: "/dashboard/deadlines",
  schedule: "/dashboard/schedule",
  settings: "/dashboard/settings",
  stats: "/dashboard/stats",
  social: "/dashboard/streak",
  assistant: "/dashboard/assistant",
  guide: "/dashboard/guide",
  wrapped: "/dashboard/wrapped",
  /** The public, step-by-step guide to the dashboard (no account needed). */
  publicGuide: "/panduan",
} as const;

/** The focus page of one task. */
export const taskRoute = (id: string) => `${routes.deadlines}/${encodeURIComponent(id)}`;

/** The detail page of one shared streak group. */
export const circleRoute = (id: string) => `${routes.social}/${encodeURIComponent(id)}`;

export const authRoutes: readonly string[] = [routes.login, routes.signup];

/**
 * Accepts a post-login destination only when it stays inside the app.
 * Anything else (absolute URLs, `//host`, other paths) falls back to the
 * dashboard, which closes the open-redirect hole in `?next=`.
 */
export function safeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith(routes.dashboard)) return routes.dashboard;
  if (value.startsWith("//") || value.includes("\\")) return routes.dashboard;
  const rest = value.slice(routes.dashboard.length);
  if (rest !== "" && !/^[/?#]/.test(rest)) return routes.dashboard;
  return value;
}

/** The tabs of a group page, in navigation order. */
export const groupTabs = ["overview", "tasks", "chat", "streak", "workload", "members", "wrapped", "settings"] as const;
export type GroupTab = (typeof groupTabs)[number];

export const groupTabRoute = (id: string, tab: GroupTab) =>
  tab === "overview" ? circleRoute(id) : `${circleRoute(id)}/${tab}`;

/** Where an invitation link points. The token is in the path, never stored in plain text. */
export const inviteRoute = (token: string) => `${routes.dashboard}/invite/${encodeURIComponent(token)}`;

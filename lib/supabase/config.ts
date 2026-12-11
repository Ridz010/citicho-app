/**
 * Public Supabase settings. These values are safe in the browser: the
 * publishable key only grants what Row Level Security allows.
 *
 * `process.env.NEXT_PUBLIC_*` must be written out literally so Next.js can
 * inline it at build time.
 */
function requirePublicValue(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `${name} belum diisi. Salin .env.example menjadi .env.local lalu isi nilainya.`,
    );
  }
  return value;
}

export function getSupabasePublicConfig() {
  return {
    url: requirePublicValue(
      "NEXT_PUBLIC_SUPABASE_URL",
      process.env.NEXT_PUBLIC_SUPABASE_URL,
    ),
    // Older projects only have the anon key; both play the same role.
    publishableKey: requirePublicValue(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
  };
}

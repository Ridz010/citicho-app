import "server-only";
import { requireSessionUser } from "@/features/auth/server/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createSupabaseServerClient>>;

export interface ConsultMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

/** The latest messages of the consultation, oldest first. */
export async function listMessages(client: Client, userId: string, limit: number): Promise<ConsultMessage[]> {
  const { data, error } = await client
    .from("assistant_messages")
    .select("id, role, content, created_at")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data
    .map((row) => ({
      id: row.id,
      role: row.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: row.content,
      createdAt: row.created_at,
    }))
    .reverse();
}

/** A question and its answer are stored together, so a failed call leaves no orphan. */
export async function appendExchange(client: Client, question: string, reply: string): Promise<void> {
  const { error } = await client.from("assistant_messages").insert([
    { role: "user", content: question },
    { role: "assistant", content: reply },
  ]);
  if (error) throw error;
}

export async function clearMessages(client: Client, userId: string): Promise<void> {
  const { error } = await client.from("assistant_messages").delete().eq("owner_id", userId);
  if (error) throw error;
}

/** The conversation shown on the consultation page, read for the signed-in user. */
export async function getConversation(limit = 40): Promise<ConsultMessage[]> {
  const user = await requireSessionUser();
  const supabase = await createSupabaseServerClient();
  return listMessages(supabase, user.id, limit);
}

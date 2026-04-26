import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Supabase OAuth callback handler.
 * Exchanges the code from the URL for a session, then redirects to /coach.
 */
export default async function AuthCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; error?: string }>;
}) {
  const params = await searchParams;

  if (params.error) {
    redirect(`/?error=${encodeURIComponent(params.error)}`);
  }

  if (params.code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(params.code);
  }

  redirect("/coach");
}

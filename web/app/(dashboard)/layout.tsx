import { Sidebar } from "@/components/layout/Sidebar";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEV_MODE } from "@/lib/dev-mock";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!DEV_MODE) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/");
    }
  }

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        maxWidth: "var(--max-content-width)",
        margin: "0 auto",
      }}
    >
      <Sidebar />
      <main
        style={{
          flex: 1,
          padding: "var(--space-8) var(--space-6)",
          paddingBottom: "calc(var(--bottom-nav-height) + var(--space-8))",
          minWidth: 0,
        }}
      >
        {children}
      </main>
    </div>
  );
}

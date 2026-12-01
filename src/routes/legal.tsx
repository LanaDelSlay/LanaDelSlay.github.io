import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Header, SiteFooter } from "@/components/holdfast-ui";

export const Route = createFileRoute("/legal")({
  component: LegalLayout,
});

function LegalLayout() {
  return (
    <div className="min-h-dvh">
      <Header />
      <main className="mx-auto w-full max-w-3xl px-5 pb-10">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}

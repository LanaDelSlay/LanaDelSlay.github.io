import { createFileRoute } from "@tanstack/react-router";
import { ReaderScreen } from "@/components/reader-screen";

export const Route = createFileRoute("/v/$token")({
  head: () => ({
    meta: [
      { name: "robots", content: "noindex, nofollow" },
      { title: "Private page — The Lo" },
    ],
  }),
  component: ReaderPage,
});

function ReaderPage() {
  const { token } = Route.useParams();
  return <ReaderScreen token={token} />;
}

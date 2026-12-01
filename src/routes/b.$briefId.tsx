import { createFileRoute } from "@tanstack/react-router";
import { BriefScreen } from "@/components/brief-screen";

export const Route = createFileRoute("/b/$briefId")({ component: BriefPage });

function BriefPage() {
  const { briefId } = Route.useParams();
  return <BriefScreen briefId={briefId} />;
}

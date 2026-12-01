import { createFileRoute, Link } from "@tanstack/react-router";
import { legalPages } from "@/components/legal-copy";

export const Route = createFileRoute("/legal/")({
  head: () => ({ meta: [{ title: "Legal — The Lo" }] }),
  component: LegalIndex,
});

function LegalIndex() {
  return (
    <div>
      <h1 className="text-4xl text-paper">Legal</h1>
      <p className="mt-4 text-base text-mist">
        The rules for making a page, opening a link, and what is stored. There is no account.
      </p>
      <ul className="mt-6 space-y-3">
        {legalPages.map((page) => (
          <li key={page.slug}>
            <Link to="/legal/$page" params={{ page: page.slug }} className="text-paper underline-offset-2 hover:underline">
              {page.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

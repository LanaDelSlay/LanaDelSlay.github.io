import { createFileRoute, Link } from "@tanstack/react-router";
import { legalPage, legalPages } from "@/components/legal-copy";

export const Route = createFileRoute("/legal/$page")({
  head: ({ params }) => ({
    meta: [{ title: `${legalPage(params.page)?.title ?? "Legal"} — The Lo` }],
  }),
  component: LegalArticle,
  notFoundComponent: MissingLegal,
});

function LegalArticle() {
  const { page: slug } = Route.useParams();
  const page = legalPage(slug);
  if (!page) return <MissingLegal />;
  return (
    <article>
      <p className="text-sm text-mist">
        <Link to="/legal" className="underline-offset-2 hover:underline">
          Legal
        </Link>
      </p>
      <h1 className="mt-3 text-4xl text-paper">{page.title}</h1>
      <div className="mt-8 space-y-8">
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-2xl text-paper">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-base text-pretty text-mist">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}

function MissingLegal() {
  return (
    <div>
      <h1 className="text-4xl text-paper">Not a legal page</h1>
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

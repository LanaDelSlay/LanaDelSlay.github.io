const STEPS = [
  { n: "01", title: "Make a document", body: "One click. You get a return code. There is no account." },
  { n: "02", title: "Name who may read it", body: "Paste a list. Each person gets their own one-time link." },
  {
    n: "03",
    title: "The first device keeps it",
    body: "That link seals to the first IP. Any other address is refused, and this document is flagged.",
  },
  {
    n: "04",
    title: "Come back with the code",
    body: "The return code opens the page. This browser does not keep a copy.",
  },
  {
    n: "05",
    title: "Delete it off the server",
    body: "Delete removes the page from the server. The note, the links, the photos, and the open log are gone. Nothing of yours is kept.",
  },
];

export function Landing() {
  return (
    <div>
      <h1 className="max-w-xl text-4xl leading-tight text-paper sm:text-[2.125rem] sm:leading-tight">
        A private page, once, for one device.
      </h1>
      <p className="mt-4 max-w-xl text-pretty text-base text-mist sm:text-lg">
        The return code is the only way back in. People you share with are logged. You are not. Delete the page
        and it is removed from the server.
      </p>
      <ol className="mt-6 space-y-4">
        {STEPS.map((step) => (
          <li key={step.n} className="grid grid-cols-[auto_1fr] gap-4">
            <span className="font-display text-seal tabular-nums">{step.n}</span>
            <span>
              <span className="block font-medium text-paper">{step.title}</span>
              <span className="mt-1 block text-sm text-mist">{step.body}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

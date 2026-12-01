export type LegalPage = {
  slug: string;
  title: string;
  sections: { heading: string; paragraphs: string[] }[];
};

const updated = "November 30, 2026";

export const legalPages: LegalPage[] = [
  {
    slug: "privacy",
    title: "Privacy",
    sections: [
      {
        heading: "What this covers",
        paragraphs: [
          `This notice describes The Lo as of ${updated}. The Lo is a way to make a private page, hand someone a one-time link, and see whether that link was opened. There is no account.`,
          "Two different people are involved, and they are not treated the same. The person who makes the page is not logged. The person who opens a reader link is.",
        ],
      },
      {
        heading: "The person who makes a page",
        paragraphs: [
          "Making a page stores the title, the text, the names you type, the photos you attach, and the settings you choose, such as sealing a link to the first address or turning on the capture shield. The return code is the key to that page.",
          "The Lo does not store your IP address, your browser, or an account. This browser does not keep a list of pages you made. If you do not save the return code, there is no other way back.",
        ],
      },
      {
        heading: "The person who opens a link",
        paragraphs: [
          "The first open and any later try, including one that is refused, are written into that page’s open log. The log can include the IP address, the browser and operating system, the language, the screen size, whether the screen accepts touch, the time zone, and the time. If the browser sends a referring site, only the host name is kept, not the full address.",
          "When the capture shield is on, an attempt to print, use a screenshot shortcut, or hide the window is also written down. A camera pointed at the screen cannot be detected.",
          "The Lo cannot read email cookies, or any cookie, from Gmail or any other site. Nothing in the log is an inbox, a real name, or an identity beyond what the link was labeled and what the browser itself sent.",
        ],
      },
      {
        heading: "Who can see it",
        paragraphs: [
          "Anyone who has the return code can read the page and its open log. A reader link does not include the return code. The Lo does not sell this information, does not use it for advertising, and does not give it to a data broker.",
        ],
      },
      {
        heading: "How long it stays",
        paragraphs: [
          "A page and its log stay on the server until the return code is used to delete them. Delete removes the note, the reader links, the photos, and the open log from the server. There is no separate archive of the person who made the page, because that person was not logged.",
          "There is no account to match a request to a visit. A reader cannot be looked up by name. Erasing a log means deleting the page. If you opened a link and want that record gone, the person who holds the return code is the one who can delete it.",
        ],
      },
      {
        heading: "Children",
        paragraphs: [
          "The Lo is not meant for anyone under 16, and it is not a place to put information about a child.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms",
    sections: [
      {
        heading: "Using The Lo",
        paragraphs: [
          `These terms are the rules for using The Lo, as of ${updated}. If you make a page or open a link, these rules apply. There is no account to accept separately.`,
          "You get a return code when you make a page. That code can read the page, see the open log, and delete the page. Treat it like a key. Anyone you give it to can do those things, and The Lo cannot tell you apart from them.",
        ],
      },
      {
        heading: "What you put on a page",
        paragraphs: [
          "You are responsible for the text, the names, and the photos. You need the right to store them and to show them to the people you send a link. The Lo does not review pages, and it does not claim ownership of what you write or upload.",
          "You give The Lo permission only to store that material and to show it to someone who has a working link, until the page is deleted.",
        ],
      },
      {
        heading: "Links and logs",
        paragraphs: [
          "A sealed link is meant for the first device that opens it. A later device can be refused, and that attempt is still logged. Turning on the shield records some capture attempts. It does not stop a camera.",
          "If the law where you or the reader live requires you to tell someone that a link records their address and browser, that notice is your job. The open log is visible on the page itself to anyone with the return code.",
        ],
      },
      {
        heading: "Deletion",
        paragraphs: [
          "Delete removes the page from the server. The note, the links, the photos, and the open log are gone. It cannot be restored. Closing the browser does not delete the page. Only the return code does.",
        ],
      },
      {
        heading: "The service itself",
        paragraphs: [
          "The Lo is provided as it is. A link can fail, a log can miss a detail the browser did not send, and the service can change or stop. There is no warranty that a page will stay available until you delete it.",
          "To the extent the law allows, The Lo is not liable for what someone does with a page, a link, or a return code, or for a log being seen by someone you gave the code to.",
        ],
      },
    ],
  },
  {
    slug: "use",
    title: "Acceptable use",
    sections: [
      {
        heading: "Do not use a page to harm someone",
        paragraphs: [
          "The Lo records the people you send a link to. That is easy to misuse. You may not use it to stalk, threaten, harass, blackmail, or secretly watch someone where the law does not allow it.",
          "Do not use it to phish, to deliver malware, or to trick someone into believing the page is a bank, an employer, or another service.",
        ],
      },
      {
        heading: "What you may not upload",
        paragraphs: [
          "Do not upload sexual content involving a minor. Do not upload someone else’s private material, including photos or messages, unless you have the right to. Do not upload instructions for a crime.",
          "Do not put a child’s personal information on a page.",
        ],
      },
      {
        heading: "Names on a link",
        paragraphs: [
          "The name you type is a label you chose. It is not checked against an identity. Do not use a label to impersonate someone.",
        ],
      },
    ],
  },
  {
    slug: "cookies",
    title: "Cookies",
    sections: [
      {
        heading: "No tracking cookies",
        paragraphs: [
          "The Lo does not set advertising cookies, and it does not use an analytics cookie. This browser does not keep a list of your pages.",
          "A reader’s address and browser are taken from the request that opens the link, and the page also sends the screen size, language, time zone, and whether the screen accepts touch. Those details go into that page’s open log. They are not a cookie that follows the reader to other sites.",
        ],
      },
      {
        heading: "Other sites",
        paragraphs: [
          "The Lo cannot read cookies that belong to another site. An email cookie, a signed-in session somewhere else, and a password are not visible here.",
        ],
      },
    ],
  },
  {
    slug: "copyright",
    title: "Copyright",
    sections: [
      {
        heading: "Your material",
        paragraphs: [
          "You keep the copyright in the text and photos you put on a page. The Lo only stores them so a link can show them, and only until the page is deleted.",
          "There is no public directory of pages. A page is reachable by its return code or by a reader link.",
        ],
      },
      {
        heading: "If a page should come down",
        paragraphs: [
          "There is no account and no separate takedown desk. The person who holds the return code can delete the page, and deletion removes the text, the photos, the links, and the log from the server.",
          "If you believe a page infringes a right and you do not hold the code, The Lo has no index it can search by your name. Deletion is in the hands of whoever has the return code.",
        ],
      },
    ],
  },
];

export function legalPage(slug: string) {
  return legalPages.find((page) => page.slug === slug) ?? null;
}

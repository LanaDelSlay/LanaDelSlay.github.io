export type IdentityMatch = { name: string; briefTitle: string } | null;

export type OpenFlag = {
  kind: "forwarded" | "known_identity" | "untracked" | "revoked_attempt";
  summary: string;
  identifiedName: string | null;
};

export type OpenPlan = {
  showBody: boolean;
  outcome: "revoked" | "blocked" | "allowed" | "first_bind";
  flag: OpenFlag | null;
};

export type NameEntry = { name: string; note: string };

const NAME_HEADER = /^(name|person|recipient|people)$/i;
const NOTE_HEADER = /note|email|role|title/i;

export function parseNames(raw: string): NameEntry[] {
  const out: NameEntry[] = [];
  const seen = new Set<string>();
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    let name = trimmed;
    let note = "";
    const comma = trimmed.indexOf(",");
    if (comma > 0) {
      name = trimmed.slice(0, comma).trim();
      note = trimmed.slice(comma + 1).trim();
    }
    const angle = name.match(/^(.*?)\s*<([^>]+)>\s*$/);
    if (angle) {
      name = angle[1].trim();
      note = note || angle[2].trim();
    }
    name = name.replace(/^["']|["']$/g, "").trim();
    if (!name) continue;
    if (out.length === 0 && NAME_HEADER.test(name) && NOTE_HEADER.test(note)) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ name: name.slice(0, 120), note: note.slice(0, 200) });
    if (out.length >= 200) break;
  }
  return out;
}

/** Keep a single plausible IP. Returns null when the header is missing or junk. */
export function normalizeIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let ip = raw.split(",")[0]?.trim() ?? "";
  if (ip.startsWith("::ffff:")) ip = ip.slice(7);
  ip = ip.replace(/^\[|\]$/g, "");
  if (!ip || ip.length > 64) return null;
  if (!/^[0-9a-fA-F:.]+$/.test(ip)) return null;
  const v4 = ip.split(".");
  if (ip.includes(".") && !ip.includes(":")) {
    if (v4.length !== 4 || v4.some((p) => p.length === 0 || Number(p) > 255)) return null;
  }
  return ip;
}

function identityClause(recipientName: string, ip: string, match: IdentityMatch): string | null {
  if (!match) return null;
  const same = match.name.trim().toLowerCase() === recipientName.trim().toLowerCase();
  if (same) {
    return `Address ${ip} is already on file as ${match.name} from “${match.briefTitle}”.`;
  }
  return `Address ${ip} is on file as ${match.name} (“${match.briefTitle}”), not ${recipientName}.`;
}

export function planOpen(opts: {
  revoked: boolean;
  lock: boolean;
  boundIp: string | null;
  ip: string | null;
  justBound: boolean;
  recipientName: string;
  briefTitle: string;
  match: IdentityMatch;
}): OpenPlan {
  const { recipientName: name, briefTitle: title } = opts;
  if (opts.revoked) {
    return {
      showBody: false,
      outcome: "revoked",
      flag: {
        kind: "revoked_attempt",
        summary: `A revoked link for ${name} on “${title}” was opened${opts.ip ? ` from ${opts.ip}` : ""}.`,
        identifiedName: opts.match?.name ?? null,
      },
    };
  }

  if (!opts.ip) {
    return {
      showBody: !(opts.lock && opts.boundIp),
      outcome: opts.lock && opts.boundIp ? "blocked" : "allowed",
      flag:
        opts.lock && opts.boundIp
          ? {
              kind: "forwarded",
              summary: `${name}'s copy of “${title}” was opened with no visible address and refused. It is sealed to ${opts.boundIp}.`,
              identifiedName: null,
            }
          : opts.boundIp
            ? null
            : {
                kind: "untracked",
                summary: `${name}'s link to “${title}” opened without a visible IP, so it was not sealed to an address.`,
                identifiedName: null,
              },
    };
  }

  const who = identityClause(name, opts.ip, opts.match);

  if (opts.justBound || !opts.boundIp) {
    return {
      showBody: true,
      outcome: "first_bind",
      flag: who
        ? {
            kind: "known_identity",
            summary: `First open of ${name}'s link to “${title}” came from ${opts.ip}. ${who}`,
            identifiedName: opts.match?.name ?? null,
          }
        : null,
    };
  }

  if (opts.boundIp === opts.ip) {
    return { showBody: true, outcome: "allowed", flag: null };
  }

  if (opts.lock) {
    return {
      showBody: false,
      outcome: "blocked",
      flag: {
        kind: opts.match ? "known_identity" : "forwarded",
        summary: `${name}'s copy of “${title}” was opened from ${opts.ip} and refused. It is sealed to ${opts.boundIp}.${who ? ` ${who}` : ""}`,
        identifiedName: opts.match?.name ?? null,
      },
    };
  }

  return {
    showBody: true,
    outcome: "allowed",
    flag: {
      kind: opts.match ? "known_identity" : "forwarded",
      summary: `${name}'s copy of “${title}” was opened from a new address ${opts.ip}. The first address was ${opts.boundIp}. The seal is off, so the page was shown.${who ? ` ${who}` : ""}`,
      identifiedName: opts.match?.name ?? null,
    },
  };
}

export const CAPTURE_KINDS = {
  shortcut: "a screenshot or print shortcut",
  background: "the page being hidden",
  gesture: "a multi-finger capture gesture",
  print: "a print attempt",
} as const;

export type CaptureKind = keyof typeof CAPTURE_KINDS;

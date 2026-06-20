interface Candidate {
  id: string;
  companyName: string;
  jobTitle: string;
}

interface Target {
  company?: string | null;
  jobTitle?: string | null;
}

const COMPANY_SUFFIXES = /\b(inc|incorporated|ltd|limited|llc|llp|corp|corporation|co|gmbh|plc|sa|ag|bv)\b/g;

function normalizeCompany(value?: string | null): string {
  if (!value) return '';
  return value
    .toLowerCase()
    .replace(/[.,&]/g, ' ')
    .replace(COMPANY_SUFFIXES, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeTitle(value?: string | null): string {
  if (!value) return '';
  return value.toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Finds the existing application a status-update email refers to. Matches on
 * normalized company name; if several match, disambiguates by job title.
 * Returns the application id, or null when there is no confident single match.
 */
export function matchApplication(
  candidates: Candidate[],
  target: Target,
): string | null {
  const company = normalizeCompany(target.company);
  if (!company) return null;

  const pool = candidates.filter(
    (c) => normalizeCompany(c.companyName) === company,
  );
  if (pool.length === 0) return null;
  if (pool.length === 1) return pool[0].id;

  const title = normalizeTitle(target.jobTitle);
  if (title) {
    const byTitle = pool.filter((c) => {
      const t = normalizeTitle(c.jobTitle);
      return t.includes(title) || title.includes(t);
    });
    if (byTitle.length === 1) return byTitle[0].id;
  }

  return null;
}

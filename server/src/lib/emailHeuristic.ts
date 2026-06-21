import type { EmailExtraction } from './emailExtract';
import type { GmailMessage } from './gmail';

// Keyword rules, checked in priority order (rejection/offer before confirmation,
// since those emails often also mention "your application").
const RULES: { type: EmailExtraction['emailType']; re: RegExp }[] = [
  {
    type: 'rejection',
    re: /unfortunately|regret to inform|not (?:be )?moving forward|not move forward|won'?t be moving forward|decided not to (?:proceed|move)|other candidates|will not be proceeding/i,
  },
  {
    type: 'offer',
    re: /pleased to offer|offer of employment|extend(?:ing)? an offer|job offer|we are offering/i,
  },
  {
    type: 'interview',
    re: /interview|schedule a (?:call|chat|meeting|time)|your availability|book a time/i,
  },
  {
    type: 'confirmation',
    re: /thank you for applying|received your application|application (?:has been )?received|successfully applied|application for/i,
  },
];

function matchCompany(text: string): string | null {
  const applyTo = text.match(
    /(?:applying|application|apply) +(?:to|at|with|for) +([A-Z][\w&.'-]*(?: +[A-Z][\w&.'-]*){0,3})/,
  );
  if (applyTo) return applyTo[1].replace(/[.,]$/, '').trim();
  const atCompany = text.match(
    /\bat +([A-Z][\w&.'-]*(?: +[A-Z][\w&.'-]*){0,3})/,
  );
  if (atCompany) return atCompany[1].replace(/[.,]$/, '').trim();
  return null;
}

function matchTitle(text: string): string | null {
  const m = text.match(
    /(?:for the|for a|for an|position of|role of|as an?|position:)\s+([A-Za-z][\w /-]*?)\s+(?:role|position|opening|opportunity|at|with|\.|,|\n|$)/i,
  );
  return m ? m[1].trim() : null;
}

/**
 * Rule-based email classification + extraction used when no AI key is set, so
 * email sync works for free. Lower accuracy than the LLM path; best-effort.
 */
export function extractHeuristic(message: GmailMessage): EmailExtraction {
  const text = `${message.subject}\n${message.bodyText}`;
  const rule = RULES.find((r) => r.re.test(text));

  if (!rule) {
    return {
      isJobEmail: false,
      emailType: 'other',
      companyName: null,
      jobTitle: null,
      location: null,
      confidence: 0.3,
    };
  }

  return {
    isJobEmail: true,
    emailType: rule.type,
    companyName: matchCompany(text),
    jobTitle: matchTitle(text),
    location: null,
    confidence: 0.5,
  };
}

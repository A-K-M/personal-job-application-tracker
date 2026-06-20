import { google, type gmail_v1 } from 'googleapis';

export interface GmailMessage {
  id: string;
  subject: string;
  from: string;
  date: string;
  bodyText: string;
  snippet: string;
}

export class GmailNotConnectedError extends Error {
  constructor() {
    super('Gmail is not connected');
    this.name = 'GmailNotConnectedError';
  }
}

type MessagePart = gmail_v1.Schema$MessagePart;

/**
 * Recursively pulls the text/plain body out of a Gmail message payload,
 * decoding base64url. Falls back to an empty string when none is present.
 */
export function extractPlainText(part: MessagePart | undefined): string {
  if (!part) return '';

  if (part.mimeType === 'text/plain' && part.body?.data) {
    return Buffer.from(part.body.data, 'base64url').toString('utf8');
  }

  for (const child of part.parts ?? []) {
    const text = extractPlainText(child);
    if (text) return text;
  }

  return '';
}

function header(headers: gmail_v1.Schema$MessagePartHeader[], name: string): string {
  return (
    headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value ?? ''
  );
}

/** Builds an authenticated Gmail client from a stored refresh token. */
export function getGmailClient(refreshToken: string): gmail_v1.Gmail {
  const oauth2 = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
  );
  oauth2.setCredentials({ refresh_token: refreshToken });
  return google.gmail({ version: 'v1', auth: oauth2 });
}

/** Lists message ids matching a Gmail search query. */
export async function listMessageIds(
  gmail: gmail_v1.Gmail,
  query: string,
  maxResults = 50,
): Promise<string[]> {
  const res = await gmail.users.messages.list({
    userId: 'me',
    q: query,
    maxResults,
  });
  return (res.data.messages ?? []).map((m) => m.id!).filter(Boolean);
}

/** Fetches and normalizes a single message. */
export async function getMessage(
  gmail: gmail_v1.Gmail,
  id: string,
): Promise<GmailMessage> {
  const res = await gmail.users.messages.get({ userId: 'me', id, format: 'full' });
  const msg = res.data;
  const headers = msg.payload?.headers ?? [];
  return {
    id,
    subject: header(headers, 'Subject'),
    from: header(headers, 'From'),
    date: header(headers, 'Date'),
    bodyText: extractPlainText(msg.payload ?? undefined),
    snippet: msg.snippet ?? '',
  };
}

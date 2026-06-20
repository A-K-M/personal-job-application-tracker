import { describe, expect, it } from 'vitest';
import { extractPlainText } from '../src/lib/gmail';

function b64url(s: string): string {
  return Buffer.from(s, 'utf8').toString('base64url');
}

describe('extractPlainText', () => {
  it('reads a single-part text/plain body', () => {
    const payload = {
      mimeType: 'text/plain',
      body: { data: b64url('Thanks for applying to Acme.') },
    };
    expect(extractPlainText(payload)).toBe('Thanks for applying to Acme.');
  });

  it('prefers text/plain from a multipart/alternative message', () => {
    const payload = {
      mimeType: 'multipart/alternative',
      parts: [
        { mimeType: 'text/plain', body: { data: b64url('plain version') } },
        { mimeType: 'text/html', body: { data: b64url('<p>html version</p>') } },
      ],
    };
    expect(extractPlainText(payload)).toBe('plain version');
  });

  it('recurses into nested multipart parts', () => {
    const payload = {
      mimeType: 'multipart/mixed',
      parts: [
        {
          mimeType: 'multipart/alternative',
          parts: [
            { mimeType: 'text/plain', body: { data: b64url('nested plain') } },
          ],
        },
      ],
    };
    expect(extractPlainText(payload)).toBe('nested plain');
  });

  it('returns an empty string when there is no text body', () => {
    const payload = { mimeType: 'image/png', body: {} };
    expect(extractPlainText(payload)).toBe('');
  });
});

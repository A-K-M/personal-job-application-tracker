import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as ai from '../src/lib/ai';
import { extractFromEmail } from '../src/lib/emailExtract';
import type { GmailMessage } from '../src/lib/gmail';

vi.mock('../src/lib/ai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/lib/ai')>();
  return { ...actual, isAiConfigured: vi.fn(), chatJson: vi.fn() };
});

function msg(subject: string, bodyText: string): GmailMessage {
  return { id: 'x', subject, from: 'careers@acme.com', date: '', bodyText, snippet: '' };
}

describe('extractFromEmail dispatch', () => {
  beforeEach(() => vi.resetAllMocks());

  it('uses the free heuristic when no AI key is configured', async () => {
    vi.mocked(ai.isAiConfigured).mockReturnValue(false);

    const r = await extractFromEmail(
      msg('Thank you for applying to Acme Corp', 'We received your application.'),
    );

    expect(ai.chatJson).not.toHaveBeenCalled();
    expect(r.emailType).toBe('confirmation');
    expect(r.companyName).toBe('Acme Corp');
  });

  it('uses the AI provider when a key is configured', async () => {
    vi.mocked(ai.isAiConfigured).mockReturnValue(true);
    vi.mocked(ai.chatJson).mockResolvedValue({
      isJobEmail: true,
      emailType: 'offer',
      companyName: 'Globex',
      jobTitle: 'Engineer',
      location: null,
      confidence: 0.95,
    });

    const r = await extractFromEmail(msg('Your offer', 'We are pleased to offer you.'));

    expect(ai.chatJson).toHaveBeenCalledOnce();
    expect(r.emailType).toBe('offer');
    expect(r.companyName).toBe('Globex');
  });
});

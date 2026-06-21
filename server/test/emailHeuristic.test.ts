import { describe, expect, it } from 'vitest';
import { extractHeuristic } from '../src/lib/emailHeuristic';
import type { GmailMessage } from '../src/lib/gmail';

function msg(subject: string, bodyText: string, from = 'careers@acme.com'): GmailMessage {
  return { id: 'x', subject, from, date: '', bodyText, snippet: bodyText.slice(0, 80) };
}

describe('extractHeuristic', () => {
  it('classifies a confirmation and pulls company + title', () => {
    const r = extractHeuristic(
      msg(
        'Thank you for applying to Acme Corp',
        "Hi, we've received your application for the Full Stack Developer role at Acme Corp.",
      ),
    );
    expect(r.isJobEmail).toBe(true);
    expect(r.emailType).toBe('confirmation');
    expect(r.companyName).toBe('Acme Corp');
    expect(r.jobTitle).toContain('Full Stack Developer');
  });

  it('classifies a rejection', () => {
    const r = extractHeuristic(
      msg(
        'Update on your application',
        'Unfortunately we have decided not to move forward with your application.',
      ),
    );
    expect(r.emailType).toBe('rejection');
    expect(r.isJobEmail).toBe(true);
  });

  it('classifies an interview invite', () => {
    const r = extractHeuristic(
      msg('Interview invitation', 'We would like to schedule an interview with you.'),
    );
    expect(r.emailType).toBe('interview');
  });

  it('classifies an offer', () => {
    const r = extractHeuristic(
      msg('Your offer', 'We are pleased to offer you the position.'),
    );
    expect(r.emailType).toBe('offer');
  });

  it('marks unrelated mail as not a job email', () => {
    const r = extractHeuristic(
      msg('Weekly newsletter', 'Here are this week’s top stories and deals.'),
    );
    expect(r.isJobEmail).toBe(false);
    expect(r.emailType).toBe('other');
  });
});

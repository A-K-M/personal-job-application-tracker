import http from 'node:http';
import { PrismaClient } from '@prisma/client';
import { google } from 'googleapis';

// One-time CLI consent: opens a Google consent URL, catches the redirect on a
// loopback server, and stores the refresh token for the app to use.
const PORT = 53682;
const REDIRECT_URI = `http://localhost:${PORT}/oauth2callback`;
const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/userinfo.email',
];

async function main() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    console.error(
      'Missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET in server/.env.\n' +
        'Create an OAuth client (type: Web application) in Google Cloud Console,\n' +
        `add the redirect URI ${REDIRECT_URI}, then set those values.`,
    );
    process.exit(1);
  }

  const oauth2 = new google.auth.OAuth2(clientId, clientSecret, REDIRECT_URI);
  const authUrl = oauth2.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: SCOPES,
  });

  console.log('\nOpen this URL in your browser to authorize Gmail access:\n');
  console.log(authUrl + '\n');

  const code: string = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      if (!req.url?.startsWith('/oauth2callback')) {
        res.statusCode = 404;
        return res.end();
      }
      const url = new URL(req.url, REDIRECT_URI);
      const error = url.searchParams.get('error');
      const got = url.searchParams.get('code');
      res.setHeader('Content-Type', 'text/html');
      res.end(
        '<p>You can close this tab and return to the terminal.</p>',
      );
      server.close();
      if (error || !got) reject(new Error(error ?? 'No authorization code'));
      else resolve(got);
    });
    server.listen(PORT);
  });

  const { tokens } = await oauth2.getToken(code);
  if (!tokens.refresh_token) {
    console.error(
      'No refresh token returned. Revoke prior access at ' +
        'https://myaccount.google.com/permissions and run this again.',
    );
    process.exit(1);
  }
  oauth2.setCredentials(tokens);

  const me = await google.oauth2({ version: 'v2', auth: oauth2 }).userinfo.get();
  const email = me.data.email ?? null;

  const prisma = new PrismaClient();
  await prisma.emailSync.upsert({
    where: { id: 1 },
    create: { id: 1, email, refreshToken: tokens.refresh_token },
    update: { email, refreshToken: tokens.refresh_token },
  });
  await prisma.$disconnect();

  console.log(`\n✅ Gmail connected${email ? ` as ${email}` : ''}. You can now sync.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

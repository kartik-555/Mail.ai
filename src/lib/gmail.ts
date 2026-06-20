import { google } from 'googleapis';

export function getGmailClient(accessToken: string) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });
  return google.gmail({ version: 'v1', auth });
}

export async function listEmails(accessToken: string, query: string = '', maxResults: number = 20) {
  const gmail = getGmailClient(accessToken);
  const response = await gmail.users.messages.list({
    userId: 'me',
    q: query,
    maxResults,
  });

  const messages = response.data.messages || [];
  
  // Fetch details for each message
  const emails = await Promise.all(
    messages.map(async (msg) => {
      const detail = await gmail.users.messages.get({
        userId: 'me',
        id: msg.id!,
        format: 'metadata',
        metadataHeaders: ['From', 'To', 'Subject', 'Date'],
      });

      const headers = detail.data.payload?.headers;
      const getHeader = (name: string) => headers?.find(h => h.name === name)?.value || '';

      return {
        id: msg.id!,
        threadId: msg.threadId!,
        from: getHeader('From'),
        to: getHeader('To'),
        subject: getHeader('Subject'),
        date: getHeader('Date'),
        snippet: detail.data.snippet || '',
        isRead: !(detail.data.labelIds || []).includes('UNREAD'),
      };
    })
  );

  return emails;
}

export async function getEmailDetail(accessToken: string, messageId: string) {
  const gmail = getGmailClient(accessToken);
  const response = await gmail.users.messages.get({
    userId: 'me',
    id: messageId,
    format: 'full',
  });

  const headers = response.data.payload?.headers;
  const getHeader = (name: string) => headers?.find(h => h.name === name)?.value || '';

  // Extract body
  let body = '';
  const payload = response.data.payload;
  
  if (payload?.parts) {
    // Look for HTML part
    const htmlPart = payload.parts.find(p => p.mimeType === 'text/html');
    const textPart = payload.parts.find(p => p.mimeType === 'text/plain');
    
    if (htmlPart && htmlPart.body?.data) {
      body = Buffer.from(htmlPart.body.data, 'base64').toString('utf8');
    } else if (textPart && textPart.body?.data) {
      body = Buffer.from(textPart.body.data, 'base64').toString('utf8');
    }
  } else if (payload?.body?.data) {
    body = Buffer.from(payload.body.data, 'base64').toString('utf8');
  }

  return {
    id: response.data.id!,
    threadId: response.data.threadId!,
    from: getHeader('From'),
    to: getHeader('To'),
    subject: getHeader('Subject'),
    date: getHeader('Date'),
    snippet: response.data.snippet || '',
    isRead: !(response.data.labelIds || []).includes('UNREAD'),
    body,
  };
}

export async function sendEmail(accessToken: string, to: string, subject: string, body: string) {
  const gmail = getGmailClient(accessToken);
  
  // Create email RFC 2822 formatted string
  const utf8Subject = `=?utf-8?B?${Buffer.from(subject).toString('base64')}?=`;
  const messageParts = [
    `To: ${to}`,
    'Content-Type: text/html; charset=utf-8',
    'MIME-Version: 1.0',
    `Subject: ${utf8Subject}`,
    '',
    body
  ];
  
  const message = messageParts.join('\n');
  const encodedMessage = Buffer.from(message)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const response = await gmail.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: encodedMessage,
    },
  });

  return response.data;
}

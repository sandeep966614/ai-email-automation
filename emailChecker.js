const Imap = require('imap');
const { simpleParser } = require('mailparser');
const { processEmail } = require('./emailProcessor');

let imap;
let isConnecting = false;

function connectToEmail() {
  if (isConnecting) return;
  isConnecting = true;
  
  imap = new Imap({
    user: process.env.EMAIL_USER,
    password: process.env.EMAIL_PASS,
    host: process.env.IMAP_SERVER,
    port: process.env.IMAP_PORT,
    tls: true,
    tlsOptions: { rejectUnauthorized: false }
  });

  imap.once('ready', () => {
    console.log('✅ Connected to email server');
    isConnecting = false;
  });

  imap.once('error', (err) => {
    console.error('❌ IMAP error:', err);
    isConnecting = false;
  });

  imap.connect();
}

function checkEmails() {
  if (!imap || imap.state !== 'authenticated') {
    console.log('Not connected to email server. Connecting...');
    connectToEmail();
    return;
  }

  imap.openBox('INBOX', false, (err, box) => {
    if (err) {
      console.error('Error opening inbox:', err);
      return;
    }

    imap.search(['UNSEEN'], (err, results) => {
      if (err) {
        console.error('Error searching emails:', err);
        return;
      }

      if (results.length === 0) {
        console.log('No new emails.');
        return;
      }

      console.log(`Found ${results.length} new email(s)`);

      const fetch = imap.fetch(results, { bodies: '' });

      fetch.on('message', (msg) => {
        let emailData = '';

        msg.on('body', (stream) => {
          stream.on('data', (chunk) => {
            emailData += chunk.toString('utf8');
          });

          stream.once('end', async () => {
            try {
              const parsedEmail = await simpleParser(emailData);
              await processEmail(parsedEmail);
            } catch (error) {
              console.error('Error parsing email:', error);
            }
          });
        });
      });

      fetch.once('error', (err) => {
        console.error('Fetch error:', err);
      });

      fetch.once('end', () => {
        console.log('Done fetching all messages');
      });
    });
  });
}

module.exports = { checkEmails, connectToEmail };
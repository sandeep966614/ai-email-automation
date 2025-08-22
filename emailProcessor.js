const { generateAIResponse } = require('./aiService');
const { sendReply } = require('./emailSender');

const processedEmails = new Set();

async function processEmail(email) {
  const emailId = email.messageId || `${email.from}-${email.date}-${email.subject}`;
  
  if (processedEmails.has(emailId)) {
    console.log('Already processed this email, skipping');
    return;
  }

  console.log('Processing email from:', email.from);
  console.log('Subject:', email.subject);

  // Skip automated emails
  if (shouldSkipEmail(email)) {
    console.log('Skipping email (likely automated)');
    processedEmails.add(emailId);
    return;
  }

  try {
    const aiResponse = await generateAIResponse(email);
    await sendReply(email, aiResponse);
    processedEmails.add(emailId);
    console.log('Successfully processed and replied to email');
  } catch (error) {
    console.error('Error processing email:', error);
  }
}

function shouldSkipEmail(email) {
  const from = email.from?.text.toLowerCase() || '';
  const subject = email.subject?.toLowerCase() || '';
  
  const skipPatterns = [
    'noreply',
    'no-reply',
    'donotreply',
    'do-not-reply',
    'auto',
    'automatic',
    'mailer-daemon'
  ];

  return skipPatterns.some(pattern => 
    from.includes(pattern) || subject.includes(pattern)
  );
}

module.exports = { processEmail };
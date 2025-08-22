const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_SERVER,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Helper function to extract email address from complex format
function extractEmailAddress(emailObject) {
  try {
    // If it's already a string email address
    if (typeof emailObject === 'string' && emailObject.includes('@')) {
      return emailObject;
    }
    
    // If it's an object with value array
    if (emailObject.value && Array.isArray(emailObject.value)) {
      return emailObject.value[0].address;
    }
    
    // If it's an object with text property
    if (emailObject.text) {
      // Extract email from text like '"Name" <email@example.com>'
      const emailMatch = emailObject.text.match(/<([^>]+)>/);
      if (emailMatch) return emailMatch[1];
      
      // If no brackets, try to find email in text
      const simpleEmailMatch = emailObject.text.match(/\S+@\S+\.\S+/);
      if (simpleEmailMatch) return simpleEmailMatch[0];
    }
    
    // Fallback: return the original object as string
    return String(emailObject);
  } catch (error) {
    console.error('Error extracting email:', error);
    return String(emailObject);
  }
}

async function sendReply(originalEmail, responseText) {
  try {
    // Extract the proper email address
    const recipientEmail = extractEmailAddress(originalEmail.from);
    
    console.log('Sending reply to:', recipientEmail);
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: recipientEmail,
      subject: `Re: ${originalEmail.subject}`,
      text: responseText
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Reply sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending reply:', error);
    throw error;
  }
}

module.exports = { sendReply };
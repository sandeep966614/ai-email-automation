require('dotenv').config();
const { checkEmails } = require('./emailChecker');

console.log('🤖 Starting AI Email Automation...');

// Initial email check
checkEmails();

// Schedule regular checks
setInterval(checkEmails, process.env.CHECK_INTERVAL_MINUTES * 60 * 1000);
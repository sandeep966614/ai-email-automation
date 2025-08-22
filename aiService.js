const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy-key' // Allows fallback
});

async function generateAIResponse(email) {
  try {
    // Try to use OpenAI if available and has credits
    const prompt = `
Please write a professional email response to the following message:

FROM: ${email.from?.text || email.from}
SUBJECT: ${email.subject}

EMAIL CONTENT:
${email.text || 'No text content'}

Please write a thoughtful response that addresses the sender's message. Keep it professional and appropriate for email communication.
    `.trim();
    
    // Only try OpenAI if we have a valid API key
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
      try {
        const completion = await openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content: "You are a helpful email assistant. Write professional, concise, and friendly responses."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        });

        return completion.choices[0].message.content.trim();
      } catch (openaiError) {
        console.log('OpenAI failed, using fallback response');
        // Continue to fallback response
      }
    }

    // 🆓 FREE FALLBACK RESPONSES
    const freeResponses = [
      "Thank you for your email. I'll get back to you soon with a detailed response.",
      "I've received your message and will respond properly shortly.",
      "Thanks for reaching out! I'll review your email and reply soon.",
      "I appreciate your email. I'll get back to you with more information soon."
    ];
    
    // Return a random professional response
    return freeResponses[Math.floor(Math.random() * freeResponses.length)];
    
  } catch (error) {
    console.error('AI response error:', error);
    return "Thank you for your email. I'll get back to you soon with a proper response.";
  }
}

module.exports = { generateAIResponse };
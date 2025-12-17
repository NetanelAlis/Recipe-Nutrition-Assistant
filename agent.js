import ollama from 'ollama';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});
const MODEL = 'llama3.2';

const systemPrompt = '';
let conversationSummary = '';

export async function sendUserMessage(userMessage) {
  const agentResponse = await ollama.chat({
    model: MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: conversationSummary },
      { role: 'user', content: userMessage },
    ],
  });

  return agentResponse.message.content;
}

async function main() {
  rl.question('Enter your message: ', async (input) => {
    try {
      const response = await sendUserMessage(input);
      console.log('Agent Response:', response);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      rl.close();
    }
  });
}

main();

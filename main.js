import 'dotenv/config';

import { sendUserMessage } from './agent/agent.js';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function main() {
  console.log('Enter your message (Ctrl+C to exit)');
  rl.setPrompt('You: ');
  rl.prompt();

  rl.on('line', async (input) => {
    if (!input.trim()) {
      rl.prompt();
      return;
    }

    try {
      const response = await sendUserMessage(input);
      console.log('Agent Response:', response);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      rl.prompt();
    }
  });
}

main();

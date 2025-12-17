import ollama from 'ollama';

const MODEL = 'llama3.2';

const systemPrompt = '';
let conversationSummary = '';

async function sendUserMessage(userMessage = 'hello how are you ') {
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

sendUserMessage('What is the capital of France?')
  .then((response) => {
    console.log('Agent Response:', response);
  })
  .catch((error) => {
    console.error('Error:', error);
  });

import ollama from 'ollama';
import { tools, systemInitialPrompt, MODEL } from './helpers';

let conversationSummary = '';

export async function sendUserMessage(userMessage) {
  const messages = [
    { role: 'system', content: systemInitialPrompt },
    { role: 'user', content: conversationSummary },
    { role: 'user', content: userMessage },
  ];

  const agentResponse = await ollama.chat({
    model: MODEL,
    messages: messages,
    tools: tools,
  });

  return agentResponse.message.content;
}

async function executeTool(responseMessage, messages, toolName) {
  messages.push({ role: 'assistant', content: responseMessage }); // adding the assistant suggestion for tool use in the conversation history and that the system can see he used a tool
  const toolsCalls = responseMessage.tools_calls;
  let functionName;
  let functionParameters;

  for (const tool of toolsCalls) {
    functionName = tool.name;
    functionParameters = tool.parameters;
  }

  if (!toolNameToExecute) {
    throw new Error(`Tool ${toolName} not found`);
  }
}

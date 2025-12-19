import ollama from 'ollama';
import { systemInitialPrompt, summaryUpdatePrompt } from './config/prompts.js';
import { MODEL } from './helpers/consts.js';
import { convertSearchRecipesResponseTotoLlmPayload } from './helpers/functions.js';
import { tools } from './helpers/tools.js';
import { searchRecipes } from '../api.js';

let conversationSummary = '';

export async function sendUserMessage(userMessage) {
  const messages = [
    { role: 'system', content: systemInitialPrompt },
    // { role: 'user', content: conversationSummary }, //NOTE  I dont think it should be user role check later
    { role: 'user', content: userMessage },
  ];
  let messageToReturn = '';
  const agentResponseAfterUserMessage = await ollama.chat({
    model: MODEL,
    messages: messages,
    tools: tools,
    thinking: false,
  });

  const invokeTool = agentResponseAfterUserMessage?.message?.tool_calls;

  messages.push({
    role: 'assistant',
    content: agentResponseAfterUserMessage.message.content,
  });

  if (invokeTool) {
    const agentResponseAfterToolCall = await executeTool(
      agentResponseAfterUserMessage.message,
      messages
    );
    messageToReturn = agentResponseAfterToolCall.message.content;
  } else {
    messageToReturn = agentResponseAfterUserMessage.message.content;
  }

  messages.push({
    role: 'assistant',
    content: messageToReturn,
  });

  return messageToReturn;
}

async function executeTool(responseMessage, messages) {
  const toolsCalls = responseMessage.tool_calls;
  let functionName;
  let functionArguments;
  let functionResponse;

  for (const tool of toolsCalls) {
    functionName = tool.function.name;
    functionArguments = tool.function.arguments;
  }

  if (functionName === 'searchRecipes') {
    functionResponse = await searchRecipes(functionArguments);
  } else {
    throw new Error(`Tool ${functionName} not implemented.`);
  }

  messages.push({
    role: 'tool',
    content: JSON.stringify(
      convertSearchRecipesResponseTotoLlmPayload(functionResponse)
    ),
  });

  const responseAfterToolCall = await ollama.chat({
    model: MODEL,
    messages: messages,
  });

  return responseAfterToolCall;
}

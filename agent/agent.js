import ollama from 'ollama';
import {
  systemInitialPrompt,
  summaryUpdatePrompt,
  recipeDetailsFormatting,
  recipeSearchResultsFormatting,
} from './config/prompts.js';
import { MODEL } from './helpers/consts.js';
import {
  convertSearchRecipesResponseTotoLlmPayload,
  convertRecipeDetailsResponseToLlmPayload,
} from './helpers/functions.js';
import { tools } from './config/tools.js';
import { searchRecipes, getRecipeDetails } from '../api.js';

let conversationSummary = '';
const recentRecipesSearches = [];

export async function sendUserMessage(userMessage) {
  const systemPromptWithContext = `${systemInitialPrompt}
  Conversation Summary:
  ${conversationSummary}

  Recent Recipe Searches:
${recentRecipesSearches
  .map(
    (search) =>
      `Query: "${search.query}"\nRecipes: ${search.results
        .map((r) => `${r.id}: ${r.title}`)
        .join(', ')}
        Timestamp: ${search.timestamp}`
  )
  .join('\n\n')}
  `;

  const messages = [
    { role: 'system', content: systemPromptWithContext },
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

  if (invokeTool) {
    messages.push({
      role: 'assistant',
      content: agentResponseAfterUserMessage.message.content || '',
      tool_calls: agentResponseAfterUserMessage.message.tool_calls,
    });
    const agentResponseAfterToolCall = await executeTool(
      agentResponseAfterUserMessage.message,
      messages
    );
    messageToReturn = agentResponseAfterToolCall.message.content;
  } else {
    messageToReturn = agentResponseAfterUserMessage.message.content;
  }

  conversationSummary = await updateConversationSummary(
    userMessage,
    messageToReturn
  );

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
    functionResponse =
      convertSearchRecipesResponseTotoLlmPayload(functionResponse);
    messages.push({
      role: 'system',
      content: `check the instructions bellow and show the user the recipes base on them: 
      ${recipeSearchResultsFormatting}`,
    });
    recentRecipesSearches.push({
      query: functionArguments.query,
      results: functionResponse.results,
      timestamp: new Date().toISOString(),
    });
    if (recentRecipesSearches.length > 5) {
      recentRecipesSearches.shift();
    }
  } else if (functionName === 'getRecipeDetails') {
    functionResponse = await getRecipeDetails(functionArguments.recipeId);
    functionResponse =
      convertRecipeDetailsResponseToLlmPayload(functionResponse);
    messages.push({
      role: 'system',
      content: `check the instructions bellow and show the user how to make the recipe based on them:  
      ${recipeDetailsFormatting}`,
    });
  } else {
    throw new Error(`Tool ${functionName} not implemented.`);
  }

  messages.push({
    role: 'tool',
    content: JSON.stringify(functionResponse),
  });

  const responseAfterToolCall = await ollama.chat({
    model: MODEL,
    messages: messages,
  });

  return responseAfterToolCall;
}

async function updateConversationSummary(userMessage, assistantResponse) {
  const summaryMessageContent = `Current Summary: "${conversationSummary}"
  New Exchange:
  User: ${userMessage}
  Assistant: ${assistantResponse}`;

  const summaryUpdateMessages = [
    { role: 'system', content: summaryUpdatePrompt },
    { role: 'user', content: summaryMessageContent },
  ];

  const summaryUpdateResponse = await ollama.chat({
    model: MODEL,
    messages: summaryUpdateMessages,
  });

  return summaryUpdateResponse.message.content;
}

import ollama from 'ollama';
import {
  systemInitialPrompt,
  summaryUpdatePrompt,
  recipeDetailsFormatting,
  recipeSearchResultsFormatting,
  nutritionalDetailsFormatting,
} from './config/prompts.js';
import { MODEL } from './helpers/consts.js';
import {
  convertSearchRecipesResponseTotoLlmPayload,
  convertRecipeDetailsResponseToLlmPayload,
} from './helpers/functions.js';
import { tools } from './config/tools.js';
import {
  searchRecipes,
  getRecipeDetails,
  getNutritionalInfo,
} from '../ui/api.js';

let conversationSummary = '';
const recentRecipesSearches = [];

export async function sendUserMessage(userMessage) {
  const messages = [
    { role: 'system', content: buildInitialSystemPrompt() },
    { role: 'user', content: userMessage },
  ];
  let assistantResponseMessageContent = '';
  const agentResponseAfterUserMessage = await ollama.chat({
    model: MODEL,
    messages: messages,
    tools: tools,
    thinking: true,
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
    assistantResponseMessageContent =
      agentResponseAfterToolCall.message.content;
  } else {
    assistantResponseMessageContent =
      agentResponseAfterUserMessage.message.content;
  }

  conversationSummary = await updateConversationSummary(
    userMessage,
    assistantResponseMessageContent
  );

  return assistantResponseMessageContent;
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
    recentRecipesSearches.push({
      query: functionArguments.query,
      results: functionResponse.results,
      timestamp: new Date().toISOString(),
    });
    if (recentRecipesSearches.length > 20) {
      recentRecipesSearches.shift();
    }
  } else if (functionName === 'getRecipeDetails') {
    functionResponse = await getRecipeDetails(functionArguments.recipeId);
    functionResponse =
      convertRecipeDetailsResponseToLlmPayload(functionResponse);
  } else if (functionName === 'getNutritionalInfo') {
    console.log('Calling getNutritionalInfo with args:', functionArguments);
    functionResponse = await getNutritionalInfo(functionArguments.query);
    console.log('getNutritionalInfo response:', functionResponse);
  } else {
    throw new Error(`Tool ${functionName} not implemented.`);
  }

  messages.push({
    role: 'tool',
    content: JSON.stringify(functionResponse),
  });

  if (functionName === 'searchRecipes') {
    updateSystemPromptAfterToolCall(
      messages,
      `You received recipe search results. Now format and present them to the user exactly according to these instructions:\n\n${recipeSearchResultsFormatting}`
    );
  } else if (functionName === 'getRecipeDetails') {
    updateSystemPromptAfterToolCall(
      messages,
      `You received detailed recipe information. Now format and present it to the user exactly according to these instructions:\n\n${recipeDetailsFormatting}`
    );
  } else if (functionName === 'getNutritionalInfo') {
    updateSystemPromptAfterToolCall(
      messages,
      `You received nutritional information. Now format and present it to the user exactly according to these instructions:\n\n${nutritionalDetailsFormatting(
        functionArguments.query
      )}`
    );
  }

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

function buildInitialSystemPrompt() {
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

  return systemPromptWithContext;
}

function updateSystemPromptAfterToolCall(
  messages,
  additionalContextToSystemPrompt
) {
  const currentSystemPrompt = messages[0].content;
  const updatedSystemPrompt = `${currentSystemPrompt}
  ${additionalContextToSystemPrompt}
  `;

  messages[0].content = updatedSystemPrompt;
}

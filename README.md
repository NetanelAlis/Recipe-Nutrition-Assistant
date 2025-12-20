# ChefMate - AI-Powered Recipe Assistant

A conversational assistant that helps users discover recipes, learn cooking instructions, and get nutritional information through natural language interactions.

## Overview

ChefMate combines LLM capabilities with external food APIs to provide accurate, reliable recipe and nutrition information. The assistant handles multi-turn conversations while minimizing hallucinations by grounding all recipe and nutrition data in external API responses.

## Core Features

### 1. Recipe Discovery

Users can describe what they want to cook in natural language, and ChefMate searches for matching recipes using real data from Spoonacular API.

**Example:**

- "I want something with chicken and garlic"
- "Show me vegetarian pasta dishes"
- "What can I make with eggs and cheese?"

### 2. Step-by-Step Cooking Instructions

After finding a recipe, users can request detailed cooking instructions. ChefMate retrieves verified steps from the Spoonacular API.

**Example:**

- "How do I make the second recipe?"
- "Tell me the steps for the chicken parmesan"

### 3. Nutritional Information

Users can ask about nutrition facts for any food or drink, with data sourced from CalorieNinjas API.

**Example:**

- "How many calories are in an apple?"
- "What's the protein content in chicken breast?"

## Technical Implementation

### LLM Integration

- **Model:** Ollama with Qwen2.5 (3B parameters)
- **Local deployment** for fast, private inference
- **Prompt engineering** with structured system instructions to guide response format and API usage decisions

### External APIs

#### Spoonacular API

- **Recipe Search:** Complex search endpoint for finding recipes by ingredients, cuisine, diet
- **Recipe Instructions:** Analyzed instructions endpoint for step-by-step cooking directions

#### CalorieNinjas API

- **Nutrition Data:** Provides detailed nutritional information for foods and beverages

### Context Management

**Conversation Tracking:**

- Maintains a rolling summary of the conversation, updated after each exchange
- Summary captures user preferences, dietary restrictions, and conversation flow
- Enables natural follow-up questions and context-aware responses

**Recipe Memory:**

- Stores the last 20 recipes fetched from the API in an in-memory array
- Allows users to reference recipes by description or position ("the second recipe", "the chicken dish")
- Enables seamless transitions from discovery to detailed instructions

## Technology Stack

- **Language:** JavaScript (Node.js)
- **LLM:** Ollama with Qwen2.5-3B
- **APIs:** Spoonacular, CalorieNinjas
- **Interface:** Web-based UI

## Setup & Installation

1. **Install Ollama:**

   ```bash
   # Download from https://ollama.ai
   ollama pull qwen2.5:3b
   ```

2. **Install Dependencies:**

   ```bash
   npm install
   ```

3. **Configure API Keys:**
   Create a `.env` file:

   ```
   SPOONACULAR_API_KEY=your_key_here
   CALORIENINJAS_API_KEY=your_key_here
   ```

4. **Run the Application:**
   ```bash
   npm start
   ```

   

## Screenshots

![Screenshot 1](screenshots/Screenshot%202025-12-20%20154029.png)
![Screenshot 2](screenshots/Screenshot%202025-12-20%20154100.png)
![Screenshot 3](screenshots/Screenshot%202025-12-20%20154111.png)
![Screenshot 4](screenshots/Screenshot%202025-12-20%20154241.png)
![Screenshot 5](screenshots/Screenshot%202025-12-20%20154640.png)
![Screenshot 6](screenshots/Screenshot%202025-12-20%20155855.png)

// AI Conversation Context Types
export type ConversationContext = 'task' | 'learning' | 'brainstorm' | 'wellness' | 'general';

// AI Response Type
export interface AIResponse {
  text: string;
  context: ConversationContext;
  suggestions?: string[];
}

// Function to determine conversation context from user message
export function determineContext(message: string): ConversationContext {
  const lowerText = message.toLowerCase();
  
  if (lowerText.includes('task') || lowerText.includes('todo') || lowerText.includes('schedule')) {
    return 'task';
  }
  
  if (lowerText.includes('learn') || lowerText.includes('study') || lowerText.includes('education')) {
    return 'learning';
  }
  
  if (lowerText.includes('brainstorm') || lowerText.includes('idea') || lowerText.includes('creative')) {
    return 'brainstorm';
  }
  
  if (lowerText.includes('mood') || lowerText.includes('stress') || lowerText.includes('wellness')) {
    return 'wellness';
  }
  
  return 'general';
}

// Function to generate AI response based on message and context
export async function generateAIResponse(
  message: string, 
  context: ConversationContext = 'general'
): Promise<AIResponse> {
  try {
    // In a real implementation, this would call an actual AI API (OpenAI, Anthropic, etc.)
    
    // For now, we'll use a simple mock response
    let responseText = 'I\'m here to help! How can I assist you today?';
    
    switch (context) {
      case 'task':
        responseText = 'I can help you manage your tasks! Let me suggest a prioritized list based on your current schedule and goals.';
        break;
      case 'learning':
        responseText = 'Great! I have some personalized learning recommendations based on your goals. Would you like to focus on a specific topic?';
        break;
      case 'brainstorm':
        responseText = 'Perfect! Let\'s start brainstorming. What topic or challenge are you working on right now?';
        break;
      case 'wellness':
        responseText = 'I understand that you might be feeling stressed. Let me suggest some mood-boosting activities based on your current state.';
        break;
      case 'general':
      default:
        responseText = 'I\'m here to help! How can I assist you today?';
        break;
    }
    
    return {
      text: responseText,
      context: context
    };
    
  } catch (error) {
    console.error('Error generating AI response:', error);
    
    // Fallback response if API fails
    return {
      text: 'I apologize, but I\'m currently experiencing technical difficulties. Please try again later.',
      context: 'general'
    };
  }
}
import { useState, useRef, useEffect } from 'react';
import { generateAIResponse, determineContext } from '@/lib/ai';
import { supabase } from '@/lib/supabase';

export type ConversationMessage = {
  id: string;
  text: string;
  role: 'user' | 'ai';
  timestamp: Date;
  context?: 'task' | 'learning' | 'brainstorm' | 'wellness' | 'general';
};

export function useAIChat() {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Scroll to bottom of chat when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  // Send message to AI
  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    
    // Create user message
    const userMessage: ConversationMessage = {
      id: Date.now().toString(),
      text: text.trim(),
      role: 'user',
      timestamp: new Date(),
      context: determineContext(text)
    };
    
    // Add user message to chat
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    
    try {
      // Determine conversation context from user message
      const context = determineContext(text);
      
      // Generate AI response
      const aiResponse = await generateAIResponse(text, context);
      
      // Create AI message
      const aiMessage: ConversationMessage = {
        id: (Date.now() + 1).toString(),
        text: aiResponse.text,
        role: 'ai',
        timestamp: new Date(),
        context: aiResponse.context
      };
      
      // Add AI message to chat
      setMessages(prev => [...prev, aiMessage]);
      
    } catch (error) {
      console.error('Error sending message:', error);
      
      // Fallback error message
      const errorMessage: ConversationMessage = {
        id: (Date.now() + 1).toString(),
        text: 'I apologize, but I encountered an error while processing your request. Please try again.',
        role: 'ai',
        timestamp: new Date(),
        context: 'general'
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Clear chat history
  const clearChat = () => {
    setMessages([]);
  };
  
  // Load chat history from database (if authenticated)
  // This is temporarily commented out due to TypeScript type issues
  /* const loadChatHistory = async (userId: string) => {
    try {
      const { data, error } = await supabase()
        .from('conversations')
        .select('messages')
        .eq('user_id', userId)
        .single();
        
      if (error || !data?.messages) return;
      
      // Parse and format messages from database
      const parsedMessages: ConversationMessage[] = JSON.parse(data.messages).map((msg: any) => ({
        id: Date.now().toString() + Math.random(),
        text: msg.text,
        role: msg.role,
        timestamp: new Date(msg.timestamp),
        context: msg.context
      }));
      
      setMessages(parsedMessages);
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  }; */
  
  return {
    messages,
    isLoading,
    sendMessage,
    clearChat,
    messagesEndRef
  };
}
'use client';

import React, { useState, useRef, useEffect } from 'react';
import AppLayout from "@/components/app-layout";
import { 
  Send, 
  Sparkles, 
  Brain, 
  CheckCircle, 
  BookOpen, 
  Lightbulb, 
  Heart, 
  Lock, 
  Settings, 
  X, 
  Plus, 
  Calendar, 
  Clock, 
  TrendingUp,
  MessageCircle,
  Smile,
  Coffee,
  Sun,
  Moon,
  Dumbbell,
  BrainCircuit,
  FileText,
  List,
  GitBranch,
  Users,
  Search,
  Filter,
  Flag,
  Star,
  Archive,
  MoreVertical,
  Monitor as MonitorIcon,
  RefreshCw
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

// --- Types ---

type Mood = 'happy' | 'calm' | 'neutral' | 'anxious' | 'sad';

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  dueDate?: Date;
  completed: boolean;
  category?: string;
  estimatedTime?: number; // in minutes
}

interface LearningItem {
  id: string;
  title: string;
  description: string;
  type: 'article' | 'video' | 'course' | 'podcast';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: string; // e.g., "5 min read"
  category: string;
  progress?: number; // 0-100
  completed: boolean;
}

interface BrainstormIdea {
  id: string;
  text: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  tags: string[];
  author?: string;
  likes?: number;
}

interface WellnessSuggestion {
  id: string;
  title: string;
  description: string;
  type: 'mindfulness' | 'exercise' | 'rest' | 'nutrition';
  duration: number; // in minutes
  difficulty: 'easy' | 'medium' | 'hard';
  moodBoost: number; // 0-10
}

interface ConversationMessage {
  id: string;
  text: string;
  role: 'user' | 'ai';
  timestamp: Date;
  context?: 'task' | 'learning' | 'brainstorm' | 'wellness' | 'general';
}

// --- Mock Data ---

const INITIAL_TASKS: Task[] = [
  { 
    id: '1', 
    title: 'Review project requirements', 
    description: 'Go through the client specifications for the new feature',
    priority: 'high', 
    dueDate: new Date(Date.now() + 86400000), 
    completed: false,
    category: 'Work',
    estimatedTime: 60
  },
  { 
    id: '2', 
    title: 'Grocery shopping', 
    description: 'Buy fruits, vegetables, and groceries for the week',
    priority: 'medium', 
    completed: false,
    category: 'Personal',
    estimatedTime: 45
  },
  { 
    id: '3', 
    title: 'Call mom', 
    description: 'Check in and see how she\'s doing',
    priority: 'high', 
    completed: false,
    category: 'Personal',
    estimatedTime: 30
  },
  { 
    id: '4', 
    title: 'Update portfolio website', 
    description: 'Add the new project to my portfolio',
    priority: 'low', 
    completed: false,
    category: 'Career',
    estimatedTime: 90
  },
  { 
    id: '5', 
    title: 'Workout', 
    description: '30 min cardio session',
    priority: 'medium', 
    completed: false,
    category: 'Health',
    estimatedTime: 30
  }
];

const INITIAL_LEARNING_ITEMS: LearningItem[] = [
  { 
    id: '1', 
    title: 'Advanced React Patterns', 
    description: 'Learn about render props, HOCs, and hooks patterns',
    type: 'video', 
    difficulty: 'advanced', 
    duration: '2h 30m', 
    category: 'Development',
    progress: 45,
    completed: false
  },
  { 
    id: '2', 
    title: 'Meditation Techniques for Beginners', 
    description: 'Introduction to mindfulness meditation',
    type: 'article', 
    difficulty: 'beginner', 
    duration: '10 min read', 
    category: 'Wellness',
    progress: 100,
    completed: true
  },
  { 
    id: '3', 
    title: 'Learning Spanish: Essential Phrases', 
    description: 'Quick guide to basic Spanish conversation',
    type: 'podcast', 
    difficulty: 'beginner', 
    duration: '15 min', 
    category: 'Languages',
    progress: 70,
    completed: false
  }
];

const INITIAL_BRAINSTORM_IDEAS: BrainstormIdea[] = [
  {
    id: '1',
    text: 'Create a mindfulness app with mood tracking',
    category: 'App Ideas',
    priority: 'high',
    createdAt: new Date(Date.now() - 86400000),
    tags: ['health', 'tech', 'mobile'],
    author: 'You',
    likes: 3
  },
  {
    id: '2',
    text: 'Start a podcast about productivity for developers',
    category: 'Content',
    priority: 'medium',
    createdAt: new Date(Date.now() - 172800000),
    tags: ['productivity', 'tech', 'learning'],
    author: 'You',
    likes: 1
  },
  {
    id: '3',
    text: 'Build an open-source task management tool',
    category: 'Projects',
    priority: 'low',
    createdAt: new Date(Date.now() - 259200000),
    tags: ['productivity', 'tech', 'open-source'],
    author: 'You',
    likes: 0
  }
];

const WELLNESS_SUGGESTIONS: WellnessSuggestion[] = [
  {
    id: '1',
    title: '5-Minute Breathing Exercise',
    description: 'Simple deep breathing to reduce stress and anxiety',
    type: 'mindfulness',
    duration: 5,
    difficulty: 'easy',
    moodBoost: 7
  },
  {
    id: '2',
    title: 'Quick Stretch Routine',
    description: 'Relieve tension with 10 minutes of simple stretches',
    type: 'exercise',
    duration: 10,
    difficulty: 'easy',
    moodBoost: 6
  },
  {
    id: '3',
    title: 'Healthy Snack Idea',
    description: 'Recipe for a nutritious and tasty snack',
    type: 'nutrition',
    duration: 15,
    difficulty: 'medium',
    moodBoost: 8
  },
  {
    id: '4',
    title: 'Meditation for Focus',
    description: 'A short meditation to improve concentration',
    type: 'mindfulness',
    duration: 10,
    difficulty: 'medium',
    moodBoost: 9
  },
  {
    id: '5',
    title: 'Walking Meditation',
    description: 'Combine movement and mindfulness for a refreshing experience',
    type: 'exercise',
    duration: 20,
    difficulty: 'easy',
    moodBoost: 7
  }
];

const INITIAL_MESSAGES: ConversationMessage[] = [
  {
    id: '1',
    text: 'Hello! I\'m your personal AI assistant. How can I help you today?',
    role: 'ai',
    timestamp: new Date(Date.now() - 3600000),
    context: 'general'
  },
  {
    id: '2',
    text: 'I need help managing my tasks for tomorrow.',
    role: 'user',
    timestamp: new Date(Date.now() - 3500000),
    context: 'task'
  },
  {
    id: '3',
    text: 'I can help you with that! Let me suggest some tasks based on your recent activity and goals.',
    role: 'ai',
    timestamp: new Date(Date.now() - 3400000),
    context: 'task'
  }
];

export default function AIAssistant() {
  // --- State ---
  
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [learningItems, setLearningItems] = useState<LearningItem[]>(INITIAL_LEARNING_ITEMS);
  const [brainstormIdeas, setBrainstormIdeas] = useState<BrainstormIdea[]>(INITIAL_BRAINSTORM_IDEAS);
  const [messages, setMessages] = useState<ConversationMessage[]>(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const [mood, setMood] = useState<Mood>('neutral');
  const [activeTab, setActiveTab] = useState('chat');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [privacySettings, setPrivacySettings] = useState({
    dataEncryption: true,
    cloudSync: true,
    locationServices: true,
    shareAnonymizedData: false,
    notificationSettings: {
      email: true,
      push: true,
      sms: false
    }
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // --- Effects ---
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  // --- Task Management Handlers ---
  
  const toggleTaskCompletion = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };
  
  const addTask = () => {
    const newTask: Task = {
      id: Date.now().toString(),
      title: 'New Task',
      description: 'Add description here',
      priority: 'medium',
      completed: false,
      category: 'General'
    };
    setTasks([newTask, ...tasks]);
  };
  
  // --- Learning Handlers ---
  
  const markLearningItemComplete = (itemId: string) => {
    setLearningItems(learningItems.map(item =>
      item.id === itemId ? { ...item, completed: !item.completed, progress: item.completed ? 50 : 100 } : item
    ));
  };
  
  // --- Brainstorm Handlers ---
  
  const addBrainstormIdea = () => {
    const newIdea: BrainstormIdea = {
      id: Date.now().toString(),
      text: 'New Idea',
      category: 'General',
      priority: 'medium',
      createdAt: new Date(),
      tags: [],
      author: 'You',
      likes: 0
    };
    setBrainstormIdeas([newIdea, ...brainstormIdeas]);
  };
  
  // --- Wellness Handlers ---
  
  const getMoodBoostColor = (boost: number) => {
    if (boost >= 8) return 'text-green-500';
    if (boost >= 6) return 'text-blue-500';
    if (boost >= 4) return 'text-yellow-500';
    return 'text-gray-500';
  };
  
  const getWellnessSuggestion = () => {
    return WELLNESS_SUGGESTIONS[Math.floor(Math.random() * WELLNESS_SUGGESTIONS.length)];
  };
  
  // --- Chat Handlers ---
  
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (inputValue.trim() === '') return;
    
    const userMessage: ConversationMessage = {
      id: Date.now().toString(),
      text: inputValue,
      role: 'user',
      timestamp: new Date()
    };
    
    setMessages([...messages, userMessage]);
    setInputValue('');
    
    // Simulate AI response
    setTimeout(() => {
      const aiResponse: ConversationMessage = {
        id: (Date.now() + 1).toString(),
        text: generateAIResponse(inputValue),
        role: 'ai',
        timestamp: new Date(),
        context: determineContext(inputValue)
      };
      setMessages([...messages, userMessage, aiResponse]);
    }, 1500);
  };
  
  const generateAIResponse = (text: string): string => {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('task') || lowerText.includes('todo') || lowerText.includes('schedule')) {
      return 'I can help you manage your tasks! Let me suggest a prioritized list based on your current schedule and goals.';
    }
    
    if (lowerText.includes('learn') || lowerText.includes('study') || lowerText.includes('education')) {
      return 'Great! I have some personalized learning recommendations based on your goals. Would you like to focus on a specific topic?';
    }
    
    if (lowerText.includes('brainstorm') || lowerText.includes('idea') || lowerText.includes('creative')) {
      return 'Perfect! Let\'s start brainstorming. What topic or challenge are you working on right now?';
    }
    
    if (lowerText.includes('mood') || lowerText.includes('stress') || lowerText.includes('wellness')) {
      return 'I understand that you might be feeling stressed. Let me suggest some mood-boosting activities based on your current state.';
    }
    
    return 'I\'m here to help! How can I assist you today?';
  };
  
  const determineContext = (text: string): ConversationMessage['context'] => {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('task') || lowerText.includes('todo') || lowerText.includes('schedule')) return 'task';
    if (lowerText.includes('learn') || lowerText.includes('study') || lowerText.includes('education')) return 'learning';
    if (lowerText.includes('brainstorm') || lowerText.includes('idea') || lowerText.includes('creative')) return 'brainstorm';
    if (lowerText.includes('mood') || lowerText.includes('stress') || lowerText.includes('wellness')) return 'wellness';
    
    return 'general';
  };
  
  // --- Privacy Settings Handlers ---
  
  const updatePrivacySetting = (setting: string, value: any) => {
    if (setting.includes('.')) {
      const [parent, child] = setting.split('.');
      const parentValue = privacySettings[parent as keyof typeof privacySettings];
      setPrivacySettings({
        ...privacySettings,
        [parent]: {
          ...(typeof parentValue === 'object' && parentValue !== null ? parentValue : {}),
          [child]: value
        }
      });
    } else {
      setPrivacySettings({
        ...privacySettings,
        [setting]: value
      });
    }
  };
  
  // --- Render Components ---
  
  return (
    <AppLayout>
      <div className="min-h-screen min-h-dvh min-h-svh flex flex-col bg-gradient-to-br from-background via-muted/40 to-muted/30 text-foreground">
        {/* Main Content */}
        <main className="p-4 md:p-8 flex-1 flex flex-col min-h-screen min-h-dvh min-h-svh bg-gradient-to-br from-background via-muted/40 to-muted/30 w-full">
          <div className="flex flex-col md:flex-row gap-6 h-full flex-1 min-h-0 min-h-full">
            {/* AI Left Rail */}
            <aside className="md:w-64 w-full md:sticky md:top-6 md:self-start">
              <div className="rounded-2xl border border-border bg-card shadow-lg p-4 space-y-4 backdrop-blur">
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-emerald-500" />
                  <div>
                    <p className="text-xs text-muted-foreground">AI Workspace</p>
                    <p className="font-semibold">Navigation</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Button 
                    variant={activeTab === 'chat' ? 'secondary' : 'ghost'}
                    className={`w-full justify-start ${activeTab === 'chat' ? 'bg-emerald-600/80 text-white hover:bg-emerald-600/70' : 'text-foreground hover:bg-muted'}`}
                    onClick={() => setActiveTab('chat')}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Chat
                  </Button>
                  <Button 
                    variant={activeTab === 'tasks' ? 'secondary' : 'ghost'}
                    className={`w-full justify-start ${activeTab === 'tasks' ? 'bg-emerald-600/80 text-white hover:bg-emerald-600/70' : 'text-foreground hover:bg-muted'}`}
                    onClick={() => setActiveTab('tasks')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Tasks
                  </Button>
                  <Button 
                    variant={activeTab === 'learning' ? 'secondary' : 'ghost'}
                    className={`w-full justify-start ${activeTab === 'learning' ? 'bg-emerald-600/80 text-white hover:bg-emerald-600/70' : 'text-foreground hover:bg-muted'}`}
                    onClick={() => setActiveTab('learning')}
                  >
                    <BookOpen className="h-4 w-4 mr-2" />
                    Learning
                  </Button>
                  <Button 
                    variant={activeTab === 'brainstorm' ? 'secondary' : 'ghost'}
                    className={`w-full justify-start ${activeTab === 'brainstorm' ? 'bg-emerald-600/80 text-white hover:bg-emerald-600/70' : 'text-foreground hover:bg-muted'}`}
                    onClick={() => setActiveTab('brainstorm')}
                  >
                    <Lightbulb className="h-4 w-4 mr-2" />
                    Brainstorm
                  </Button>
                  <Button 
                    variant={activeTab === 'wellness' ? 'secondary' : 'ghost'}
                    className={`w-full justify-start ${activeTab === 'wellness' ? 'bg-emerald-600/80 text-white hover:bg-emerald-600/70' : 'text-foreground hover:bg-muted'}`}
                    onClick={() => setActiveTab('wellness')}
                  >
                    <Heart className="h-4 w-4 mr-2" />
                    Wellness
                  </Button>
                </div>
                <Separator />
                <Button 
                  variant="ghost" 
                  className="w-full justify-start text-foreground hover:bg-muted"
                  onClick={() => setIsSettingsOpen(true)}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>
              </div>
            </aside>

            <section className="flex-1 flex flex-col gap-6 max-w-6xl mx-auto w-full min-h-0 min-h-full">
              {/* Header */}
              <header className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <h2 className="text-2xl font-bold">
                    {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                  </h2>
                </div>
                
                {/* Mood Indicator */}
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="flex items-center space-x-1 bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-800/80 dark:text-white dark:border-emerald-700">
                      <Smile className="h-4 w-4" />
                      <span className="capitalize">{mood}</span>
                    </Badge>
                  </div>
                  
                  {/* User Profile */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="hover:bg-muted">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src="https://picsum.photos/200/200" alt="User" />
                          <AvatarFallback>JD</AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <div className="flex items-center space-x-2">
                          <Settings className="h-4 w-4" />
                          <span>Profile Settings</span>
                        </div>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <div className="flex items-center space-x-2">
                          <Lock className="h-4 w-4" />
                          <span>Security</span>
                        </div>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <div className="flex items-center space-x-2">
                          <List className="h-4 w-4" />
                          <span>Activity Log</span>
                        </div>
                      </DropdownMenuItem>
                      <Separator />
                      <DropdownMenuItem>
                        <div className="flex items-center space-x-2 text-red-500">
                          <X className="h-4 w-4" />
                          <span>Log Out</span>
                        </div>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </header>
              
              {/* Chat Tab */}
              {activeTab === 'chat' && (
                <div className="flex flex-col flex-1 gap-4 w-full max-w-5xl mx-auto pb-4 min-h-full">
                  {/* Chat Messages */}
                  <div className="flex-1 min-h-[50vh] overflow-y-auto space-y-4 p-8 bg-card rounded-2xl shadow-xl border border-border backdrop-blur">
                    {messages.map((message) => (
                      <div 
                        key={message.id}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div 
                          className={`max-w-[95%] md:max-w-[75%] lg:max-w-[65%] p-4 rounded-2xl shadow ${
                            message.role === 'user' 
                              ? 'bg-blue-600 text-white rounded-br-none' 
                              : 'bg-muted text-foreground border border-border rounded-bl-none'
                          }`}
                        >
                          <p className="text-sm leading-relaxed">{message.text}</p>
                          <p className="text-xs mt-1 opacity-70">
                            {message.timestamp.toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                          {message.context && (
                            <Badge variant="outline" className="mt-1 text-xs border-emerald-800 text-emerald-200">
                              {message.context}
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                  <div className="sticky bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background/80 to-transparent pt-2">
                    <form onSubmit={handleSendMessage} className="flex items-center gap-3 bg-card/90 backdrop-blur-sm rounded-2xl border border-border p-3 shadow-xl">
                      <Input 
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Ask me anything..."
                        className="flex-1 bg-muted border-border text-foreground placeholder:text-muted-foreground rounded-xl"
                      />
                      <Button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl px-5">
                        <Send className="h-4 w-4 mr-1" />
                        Send
                      </Button>
                    </form>
                  </div>
                </div>
              )}
        
        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">My Tasks</h3>
              <Button onClick={addTask} className="bg-emerald-700 hover:bg-emerald-600 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add Task
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks.map((task) => (
                <Card key={task.id} className="p-4 hover:shadow-lg transition-shadow bg-card border border-border text-foreground">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      <input 
                        type="checkbox" 
                        checked={task.completed}
                        onChange={() => toggleTaskCompletion(task.id)}
                        className="mt-1 h-4 w-4 text-blue-600 rounded"
                      />
                      <h4 className={`font-medium ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
                        {task.title}
                      </h4>
                    </div>
                    <Badge variant={task.priority === 'high' ? 'destructive' : 'secondary'}>
                      {task.priority}
                    </Badge>
                  </div>
                  
                  {task.description && (
                    <p className="mt-2 text-sm text-muted-foreground">{task.description}</p>
                  )}
                  
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    {task.dueDate && (
                      <span className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        {task.dueDate.toLocaleDateString()}
                      </span>
                    )}
                    {task.estimatedTime && (
                      <span className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {task.estimatedTime} min
                      </span>
                    )}
                  </div>
                  
                  {task.category && (
                    <div className="mt-2">
                      <Badge variant="outline">{task.category}</Badge>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {/* Learning Tab */}
        {activeTab === 'learning' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Learning Recommendations</h3>
              <Button variant="ghost" className="hover:bg-muted">
                <BrainCircuit className="h-4 w-4 mr-2" />
                Update Recommendations
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {learningItems.map((item) => (
                <Card key={item.id} className="p-4 hover:shadow-lg transition-shadow bg-card border border-border text-foreground">
                  <div className="flex items-start justify-between">
                    <h4 className="font-medium">{item.title}</h4>
                    <Badge variant="outline">{item.type}</Badge>
                  </div>
                  
                  <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                  
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {item.duration}
                    </span>
                    <Badge variant="secondary">{item.difficulty}</Badge>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">Progress</span>
                      <span className="text-xs font-medium">{item.progress}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5">
                      <div 
                        className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300" 
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <Badge variant="outline">{item.category}</Badge>
                    <Button 
                      size="sm" 
                      variant={item.completed ? "secondary" : "default"}
                      className={item.completed ? 'bg-emerald-800/70 text-white hover:bg-emerald-700' : 'bg-emerald-600 text-white hover:bg-emerald-500'}
                      onClick={() => markLearningItemComplete(item.id)}
                    >
                      {item.completed ? 'Completed' : 'Mark Complete'}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {/* Brainstorm Tab */}
        {activeTab === 'brainstorm' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Brainstorm Ideas</h3>
              <Button onClick={addBrainstormIdea} className="bg-emerald-700 hover:bg-emerald-600 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add Idea
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {brainstormIdeas.map((idea) => (
                <Card key={idea.id} className="p-4 hover:shadow-lg transition-shadow bg-card border border-border text-foreground">
                  <div className="flex items-start justify-between">
                    <h4 className="font-medium">{idea.text}</h4>
                    <Badge variant={idea.priority === 'high' ? 'destructive' : 'secondary'}>
                      {idea.priority}
                    </Badge>
                  </div>
                  
                  <div className="mt-2 flex flex-wrap gap-1">
                    {idea.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center">
                      <Calendar className="h-3 w-3 mr-1" />
                      {idea.createdAt.toLocaleDateString()}
                    </span>
                    <span className="flex items-center">
                      <Users className="h-3 w-3 mr-1" />
                      {idea.author}
                    </span>
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <Badge variant="outline">{idea.category}</Badge>
                    <Button variant="ghost" size="sm" className="hover:bg-muted">
                      <Star className="h-4 w-4 mr-1" />
                      {idea.likes}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {/* Wellness Tab */}
        {activeTab === 'wellness' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Wellness Suggestions</h3>
              <Button variant="ghost" className="hover:bg-muted">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Suggestions
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {WELLNESS_SUGGESTIONS.map((suggestion) => (
                <Card key={suggestion.id} className="p-4 hover:shadow-lg transition-shadow bg-card border border-border text-foreground">
                  <div className="flex items-start justify-between">
                    <h4 className="font-medium">{suggestion.title}</h4>
                    <Badge variant="outline">{suggestion.type}</Badge>
                  </div>
                  
                  <p className="mt-2 text-sm text-muted-foreground">{suggestion.description}</p>
                  
                  <div className="mt-3 flex items-center justify-between text-xs text-emerald-200/70">
                    <span className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {suggestion.duration} min
                    </span>
                    <Badge variant="secondary">{suggestion.difficulty}</Badge>
                  </div>
                  
                  <div className="mt-3 flex items-center justify-between">
                    <span className={`text-sm font-medium ${getMoodBoostColor(suggestion.moodBoost)}`}>
                      <Sparkles className="h-4 w-4 mr-1 inline" />
                      Mood Boost: {suggestion.moodBoost}/10
                    </span>
                    <Button variant="ghost" size="sm">
                      Try Now
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
            
            {/* Mood Selector */}
            <Card className="p-4 bg-card border border-border text-foreground">
              <h4 className="font-medium mb-4">How are you feeling today?</h4>
              <div className="flex space-x-2">
                {(['happy', 'calm', 'neutral', 'anxious', 'sad'] as Mood[]).map((moodType) => (
                  <Button
                    key={moodType}
                    variant={mood === moodType ? "default" : "outline"}
                    className={`${mood === moodType ? 'bg-emerald-600 text-white hover:bg-emerald-500' : 'border-border text-foreground hover:bg-muted'} capitalize`}
                    onClick={() => setMood(moodType)}
                  >
                    {moodType}
                  </Button>
                ))}
              </div>
            </Card>
          </div>
        )}
          </section>
        </div>
      </main>

      {/* Settings Modal */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>
              Manage your preferences and account settings
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="privacy">
            <TabsList className="mb-4">
              <TabsTrigger value="privacy">Privacy & Security</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="appearance">Appearance</TabsTrigger>
            </TabsList>

            <TabsContent value="privacy" className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Data Encryption</Label>
                    <p className="text-sm text-gray-500">Encrypt your data with end-to-end encryption</p>
                  </div>
                  <Switch 
                    checked={privacySettings.dataEncryption}
                    onCheckedChange={(checked) => updatePrivacySetting('dataEncryption', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Cloud Sync</Label>
                    <p className="text-sm text-gray-500">Sync your data across all devices</p>
                  </div>
                  <Switch 
                    checked={privacySettings.cloudSync}
                    onCheckedChange={(checked) => updatePrivacySetting('cloudSync', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Location Services</Label>
                    <p className="text-sm text-gray-500">Allow location access for context-aware suggestions</p>
                  </div>
                  <Switch 
                    checked={privacySettings.locationServices}
                    onCheckedChange={(checked) => updatePrivacySetting('locationServices', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Share Anonymized Data</Label>
                    <p className="text-sm text-gray-500">Help improve our AI by sharing anonymized data</p>
                  </div>
                  <Switch 
                    checked={privacySettings.shareAnonymizedData}
                    onCheckedChange={(checked) => updatePrivacySetting('shareAnonymizedData', checked)}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Email Notifications</Label>
                    <p className="text-sm text-gray-500">Receive updates and reminders via email</p>
                  </div>
                  <Switch 
                    checked={privacySettings.notificationSettings.email}
                    onCheckedChange={(checked) => updatePrivacySetting('notificationSettings.email', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Push Notifications</Label>
                    <p className="text-sm text-gray-500">Receive instant updates on your device</p>
                  </div>
                  <Switch 
                    checked={privacySettings.notificationSettings.push}
                    onCheckedChange={(checked) => updatePrivacySetting('notificationSettings.push', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>SMS Notifications</Label>
                    <p className="text-sm text-gray-500">Receive updates via text message</p>
                  </div>
                  <Switch 
                    checked={privacySettings.notificationSettings.sms}
                    onCheckedChange={(checked) => updatePrivacySetting('notificationSettings.sms', checked)}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="appearance" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <Label>Theme</Label>
                  <div className="mt-2 flex space-x-2">
                    <Button 
                      variant="secondary" 
                      className="flex items-center"
                    >
                      <Sun className="h-4 w-4 mr-2" />
                      Light
                    </Button>
                    <Button 
                      variant="default" 
                      className="flex items-center"
                    >
                      <Moon className="h-4 w-4 mr-2" />
                      Dark
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="flex items-center"
                    >
                      <MonitorIcon className="h-4 w-4 mr-2" />
                      System
                    </Button>
                  </div>
                </div>

                <div>
                  <Label>Font Size</Label>
                  <div className="mt-2">
                    <Slider defaultValue={[1]} min={0.8} max={1.2} step={0.1} />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
      </div>
    </AppLayout>
  );
}
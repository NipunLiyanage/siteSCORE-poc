'use client';

import { useState } from 'react';

interface Message {
  id: string;
  role: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

interface ChatPanelProps {
  onImproveRequest?: (dimension: string) => void;
}

export default function ChatPanel({ onImproveRequest }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'bot',
      text: 'Hello! I\'m your Brand Tagline Analysis assistant. I\'ve loaded two brands for comparison: KitKat and Snickers. Feel free to ask me any questions about their taglines or request improvements like "improve the Clarity score".',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const detectImprovementRequest = (text: string): string | null => {
    const lowerText = text.toLowerCase();
    const dimensions = ['clarity', 'simplicity', 'memorability', 'actionability', 'trendiness', 'relatability', 'authenticity', 'energy', 'professionalism', 'trustworthiness'];
    
    for (const dimension of dimensions) {
      if (lowerText.includes('improve') && lowerText.includes(dimension)) {
        return dimension.charAt(0).toUpperCase() + dimension.slice(1);
      }
    }
    return null;
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    // Check for improvement request
    const improvedDimension = detectImprovementRequest(currentInput);

    // Simulate bot response
    setTimeout(() => {
      let botResponse = '';
      
      if (improvedDimension) {
        botResponse = `Great! I'm analyzing and improving the ${improvedDimension} score for your brand. I'll update the tagline to better reflect ${improvedDimension.toLowerCase()} and adjust the scores accordingly.`;
        // Trigger the improvement callback
        if (onImproveRequest) {
          onImproveRequest(improvedDimension);
        }
      } else {
        const botResponses = [
          'Got it — comparing taglines and analyzing dimensions...',
          'Interesting! Both taglines are strong. KitKat focuses on the break/pause moment, while Snickers emphasizes hunger satisfaction.',
          'The metrics show they score similarly across dimensions. Would you like to edit the tagline and see how the scores change?',
          'That\'s a great observation! Feel free to update the tagline and see the impact on metrics.',
          'You can ask me to "improve the Clarity score" or any other dimension, and I\'ll adjust the tagline accordingly!',
        ];
        botResponse = botResponses[Math.floor(Math.random() * botResponses.length)];
      }

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        text: botResponse,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
      setIsLoading(false);
    }, 800);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-[400px] flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-900">Chat Assistant</h2>
        <p className="mt-1 text-sm text-slate-600">Ask questions about tagline analysis</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs rounded-lg px-4 py-2 text-sm ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-900'
                }`}
              >
                <p>{message.text}</p>
                <p
                  className={`mt-1 text-xs ${
                    message.role === 'user' ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {message.timestamp.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-lg bg-slate-100 px-4 py-2">
                <div className="flex space-x-2">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-slate-500" />
                  <div className="animation-delay-100 h-2 w-2 animate-bounce rounded-full bg-slate-500" />
                  <div className="animation-delay-200 h-2 w-2 animate-bounce rounded-full bg-slate-500" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-slate-200 px-5 py-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask a question or request improvement..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

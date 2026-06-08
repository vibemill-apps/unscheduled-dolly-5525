"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Message } from "@/lib/types";
import { SYSTEM_PROMPT, SUGGESTED_PROMPTS } from "@/lib/data";
import { parseAssistantContent } from "@/lib/utils";
import ChatBubble from "@/lib/components/ChatBubble";
import TypingIndicator from "@/lib/components/TypingIndicator";
import PromptChips from "@/lib/components/PromptChips";

// Custom hook for count-up animation
function useCountUp(target: number, duration: number = 500) {
  const [display, setDisplay] = useState(target);
  const previous = useRef(target);

  useEffect(() => {
    if (target === previous.current) return;
    const start = previous.current;
    const startTime = performance.now();
    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setDisplay(start + (target - start) * progress);
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
    previous.current = target;
  }, [target, duration]);

  return display;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [puterReady, setPuterReady] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load Puter.js
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://js.puter.com/v2/";
    script.onload = () => setPuterReady(true);
    script.onerror = () => console.error("Failed to load Puter.js");
    document.body.appendChild(script);
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const buildConversationPrompt = useCallback((msgs: Message[]): string => {
    let prompt = SYSTEM_PROMPT + "\n\n";
    msgs.forEach((msg) => {
      if (msg.role === "user") {
        prompt += `User: ${msg.content}\n`;
      } else {
        prompt += `Assistant: ${msg.text || msg.content}\n`;
      }
    });
    return prompt;
  }, []);

  // Compute total CO2 saved from all assistant messages with impact
  const totalSavedCO2 = messages
    .filter((m) => m.role === "assistant" && m.impact?.co2_saved_kg)
    .reduce((sum, m) => sum + (m.impact!.co2_saved_kg || 0), 0);

  const animatedCO2 = useCountUp(totalSavedCO2);

  const handleSend = useCallback(async (text?: string) => {
    const messageText = text || inputValue.trim();
    if (!messageText || isTyping || !puterReady) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: messageText,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    try {
      const currentMessages = [...messages, userMsg];
      const fullPrompt = buildConversationPrompt(currentMessages);
      const rawResponse = await (window as any).puter.ai.chat(fullPrompt);

      if (!rawResponse || typeof rawResponse !== "string") {
        throw new Error("Empty response");
      }

      const { text, impact } = parseAssistantContent(rawResponse);

      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: rawResponse,
        text,
        impact,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "Sorry, something went wrong. Please try again.",
        text: "Sorry, something went wrong. Please try again.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
      inputRef.current?.focus();
    }
  }, [inputValue, isTyping, puterReady, messages, buildConversationPrompt]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handlePromptClick = (prompt: string) => {
    setInputValue(prompt);
    // Auto-send after a brief delay to allow state update
    setTimeout(() => {
      handleSend(prompt);
    }, 0);
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Header */}
      <header className="px-3 py-3 bg-white border-b border-green-100 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white text-xl">
            🌱
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-bold text-gray-800 leading-tight">Carbon Chat</h1>
            <p className="text-xs text-gray-500">Your personal climate advisor</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Live CO₂ saved counter */}
          <div className="flex items-center gap-1.5 bg-green-50 px-2.5 py-1 rounded-full shadow-sm border border-green-100">
            <span className="text-xs font-semibold text-green-800">
              🌍 {animatedCO2.toFixed(1)} kg saved
            </span>
          </div>
          <button
            onClick={handleClearChat}
            className="text-sm text-gray-500 hover:text-red-500 transition-colors px-3 py-1 rounded-lg hover:bg-red-50"
            title="Clear conversation"
          >
            Clear
          </button>
        </div>
      </header>

      {/* Chat messages */}
      <main
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto px-4 py-6 space-y-4"
      >
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-20">
            <p className="text-5xl mb-4">💬</p>
            <p className="text-lg font-medium">Ask me anything about your carbon footprint</p>
            <p className="text-sm mt-2">
              Try: "Should I drive or bike to work?" or "How can I reduce my food emissions?"
            </p>
          </div>
        )}
        {messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}
        {isTyping && <TypingIndicator />}
      </main>

      {/* Input area */}
      <div className="border-t border-gray-200 bg-white p-4">
        <PromptChips prompts={SUGGESTED_PROMPTS} onSelect={handlePromptClick} />
        <div className="flex gap-2 mt-3">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your climate choices..."
            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-sm"
            disabled={!puterReady}
          />
          <button
            onClick={() => handleSend()}
            disabled={!inputValue.trim() || isTyping || !puterReady}
            className="px-5 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
// fix later
// hmm
// hmm
// not sure why

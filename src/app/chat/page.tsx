"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Send, User as UserIcon, Bot, ArrowLeft, Loader2, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  emotion?: string;
  createdAt: Date | string;
}

export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;

    const fetchMessages = async () => {
      try {
        const res = await fetch(`/api/chat?userId=${user.uid}`);
        const data = await res.json();
        if (data.messages) {
          setMessages(data.messages);
        }
      } catch (error) {
        console.error("Error fetching messages:", error);
      }
    };

    fetchMessages();
    // Poll for new messages every 3 seconds for simple real-time
    const interval = setInterval(fetchMessages, 3000);

    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("handleSendMessage triggered with input:", input);
    if (!input.trim() || !user) {
      console.log("Send blocked: input empty or user not logged in", { input, user });
      return;
    }

    const text = input;
    setInput("");
    setError(null);
    setLoading(true);

    try {
      // Optimistic update
      const tempMessage: Message = {
        id: Date.now().toString(),
        text,
        sender: "user",
        createdAt: new Date(),
      };
      setMessages(prev => [...prev, tempMessage]);

      // Call AI endpoint (now saves to MongoDB)
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, userId: user.uid }),
      });

      const data = await response.json();
      
      if (data.reply) {
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: data.reply,
          sender: "bot",
          emotion: data.emotion,
          createdAt: new Date(),
        };
        setMessages(prev => [...prev, botMessage]);
      } else {
        setError(data.error || "Failed to get a response from AI.");
        setInput(text);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setError("Connection lost. Please try again.");
      setInput(text);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-slate-50">
      <div className="bg-white/80 backdrop-blur-md p-4 shadow-sm border-b flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <Link href="/dashboard" className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-none">Mental Health Assistant</h1>
            <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-semibold">Live Session</p>
          </div>
        </div>
        <div className="text-[10px] text-slate-400 bg-slate-100 px-2 py-1 rounded-md">Safety Monitoring Active</div>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6"
      >
        <AnimatePresence>
          {messages.map((msg, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.2 }}
              key={msg.id || `msg-${idx}`}
              className={`flex ${msg.sender === "user" ? "justify-end text-right" : "justify-start text-left"}`}
            >
              <div
                className={`max-w-[80%] p-4 rounded-2xl shadow-sm relative group overflow-hidden ${
                  msg.sender === "user"
                    ? "bg-indigo-600 text-white rounded-tr-none shadow-indigo-100"
                    : "bg-white text-slate-800 rounded-tl-none border border-slate-100"
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`mt-0.5 p-1 rounded-lg ${msg.sender === "user" ? "bg-indigo-500" : "bg-slate-100 text-slate-500"}`}>
                    {msg.sender === "user" ? <UserIcon size={14} /> : <Bot size={14} />}
                  </div>
                  <div className="flex-1">
                    <p className="text-[15px] leading-relaxed font-medium">{msg.text}</p>
                    {msg.emotion && (
                      <div className={`text-[9px] mt-2 inline-flex items-center px-1.5 py-0.5 rounded uppercase tracking-tighter ${
                        msg.sender === "user" ? "bg-indigo-700 text-indigo-100" : "bg-slate-100 text-slate-500"
                      }`}>
                        Emotion: {msg.emotion}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
          {loading && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex justify-start"
            >
              <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm flex items-center space-x-2">
                <Loader2 className="animate-spin text-indigo-600" size={16} />
                <span className="text-xs text-slate-500 font-medium">Assistant is thinking...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
 
      {error && (
        <div className="mx-6 mb-4 p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-center space-x-2 text-rose-600 animate-in fade-in slide-in-from-bottom-2">
          <ShieldAlert size={16} />
          <p className="text-xs font-bold uppercase tracking-tight">{error}</p>
        </div>
      )}

      <div className="p-4 bg-white border-t border-slate-100 backdrop-blur-md">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex items-center bg-slate-50 p-1 rounded-full border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="How are you feeling today?"
            className="flex-1 px-5 py-3 bg-transparent border-none focus:outline-none text-slate-700 placeholder:text-slate-400 font-medium"
            disabled={loading}
          />
          <Button 
            type="submit" 
            size="icon" 
            className="rounded-full w-12 h-12 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-transform active:scale-95 disabled:bg-slate-300 disabled:shadow-none" 
            disabled={loading}
          >
            <Send size={18} />
          </Button>
        </form>
      </div>
    </div>
  );
}

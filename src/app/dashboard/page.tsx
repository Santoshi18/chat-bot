"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Brain, TrendingUp, MessageCircle, ShieldAlert, ArrowLeft, Zap, Heart, Activity } from "lucide-react";
import { motion } from "framer-motion";
import { IUser } from "@/models/User";
import { IMessage } from "@/models/Message";

export default function DashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<IUser | null>(null);
  const [recentMessages, setRecentMessages] = useState<IMessage[]>([]);
  const [situation, setSituation] = useState("");
  const [simulation, setSimulation] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        // Fetch user from MongoDB
        const userRes = await fetch(`/api/users?firebaseId=${user.uid}`);
        const userData = await userRes.json();
        if (userData.user) {
          setProfile(userData.user);
        }

        // Fetch messages from MongoDB
        const chatRes = await fetch(`/api/chat?userId=${user.uid}`);
        const chatData = await chatRes.json();
        if (chatData.messages) {
          setRecentMessages(chatData.messages.slice(-5).reverse());
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const runSimulation = async () => {
    if (!situation.trim() || !user) return;
    setSimulation("Simulating personality reaction...");
    try {
      const response = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.uid, situation }),
      });
      const data = await response.json();
      if (data.prediction) {
        setSimulation(data.prediction);
      } else {
        setSimulation("Error simulating reaction.");
      }
    } catch (error) {
      console.error("Simulation error:", error);
      setSimulation("Error simulating reaction.");
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50">
      <div className="flex flex-col items-center space-y-4">
        <Activity className="animate-pulse text-indigo-600" size={48} />
        <p className="text-slate-500 font-bold animate-pulse">Syncing with your twin...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <div className="max-w-6xl mx-auto px-6 pt-12 space-y-12">
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center p-8 bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100"
        >
          <div className="flex items-center space-x-4 mb-6 md:mb-0">
            <Link href="/" className="p-3 hover:bg-slate-50 rounded-2xl transition-all text-slate-400 border border-transparent hover:border-slate-100">
              <ArrowLeft size={24} />
            </Link>
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Emotional Intelligence</h1>
              <p className="text-slate-500 font-medium">Welcome back, {user?.displayName || "Guest"}</p>
            </div>
          </div>
          <Link href="/chat">
            <Button className="px-8 py-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95 flex items-center space-x-3 text-lg font-black">
              <MessageCircle size={20} />
              <span>Connect with Twin</span>
            </Button>
          </Link>
        </motion.header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Personality Summary */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 relative group overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Brain size={120} />
            </div>
            <div className="flex items-center space-x-3 mb-6 text-indigo-600">
              <div className="p-2 bg-indigo-50 rounded-xl">
                <Brain size={28} />
              </div>
              <h2 className="text-xl font-black tracking-tight">Personality Twin</h2>
            </div>
            {profile?.personalityProfile ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-500 font-medium">Neural mapping successfully synchronized with 5 distinct traits.</p>
                <div className="grid grid-cols-1 gap-3">
                  {Object.entries(profile.personalityProfile).map(([trait, score]) => (
                    <div key={trait} className="flex flex-col space-y-1">
                      <div className="flex justify-between text-[11px] font-black text-slate-400 uppercase tracking-widest">
                        <span>{trait}</span>
                        <span>{score as number}/5</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(score as number / 5) * 100}%` }}
                          transition={{ duration: 1, delay: 0.5 }}
                          className="h-full bg-indigo-600 rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-center">
                <p className="text-slate-500 font-bold mb-4">No personality bridge found.</p>
                <Link href="/personality-test">
                  <Button variant="outline" className="rounded-xl font-bold border-indigo-200 text-indigo-600 hover:bg-indigo-50">
                    Initialize Bridge
                  </Button>
                </Link>
              </div>
            )}
          </motion.div>

          {/* Emotional Trends */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 relative group overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <TrendingUp size={120} />
            </div>
            <div className="flex items-center space-x-3 mb-6 text-emerald-600">
              <div className="p-2 bg-emerald-50 rounded-xl">
                <TrendingUp size={28} />
              </div>
              <h2 className="text-xl font-black tracking-tight">Sentiment Analysis</h2>
            </div>
            <div className="space-y-4">
              {recentMessages.length > 0 ? (
                <div className="space-y-4">
                  <p className="text-sm text-slate-500 font-medium">Detected average emotional valence from recent sessions.</p>
                  <ul className="space-y-4">
                    {recentMessages.filter(m => m.emotion).slice(0, 3).map((m, i) => (
                      <li key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex items-center space-x-3">
                          <Heart className="text-rose-500" size={16} />
                          <span className="text-slate-700 font-bold text-sm">Mental State</span>
                        </div>
                        <span className="px-3 py-1 bg-white rounded-lg shadow-sm font-black text-xs text-slate-900 border border-slate-100">{m.emotion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-center">
                  <p className="text-slate-500 font-bold">Waiting for conversational data to analyze trends.</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Safety & Insights */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 relative group overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <ShieldAlert size={120} />
            </div>
            <div className="flex items-center space-x-3 mb-6 text-rose-600">
              <div className="p-2 bg-rose-50 rounded-xl">
                <ShieldAlert size={28} />
              </div>
              <h2 className="text-xl font-black tracking-tight">Active Safety</h2>
            </div>
            <div className="space-y-6">
              <div className="p-5 bg-rose-50 rounded-2xl border border-rose-100">
                <p className="text-rose-700 font-bold text-sm leading-relaxed">
                  Your emotional stability index is 
                  <span className="bg-white px-2 py-0.5 rounded-lg ml-2 shadow-sm text-rose-900 inline-block text-emerald-600">STABLE</span>
                </p>
              </div>
              <p className="text-sm text-slate-500 font-medium leading-relaxed italic">
                PersonaAI provides emotional monitoring but is not a clinical tool. If you feel overwhelmed, support is available 24/7.
              </p>
              <Button variant="ghost" className="w-full rounded-xl font-bold text-rose-600 hover:bg-rose-50 p-0 text-xs uppercase tracking-widest">
                Emergency Resources
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Digital Twin Simulation */}
        <motion.section 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-slate-900 text-white p-10 rounded-[40px] shadow-2xl shadow-indigo-200/20 relative overflow-hidden"
        >
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 max-w-4xl">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-indigo-500/20 rounded-2xl">
                <Zap className="text-indigo-400" size={32} />
              </div>
              <div>
                <h2 className="text-3xl font-black tracking-tight">Neural Simulation Engine</h2>
                <p className="text-indigo-300 font-medium">Predict your mental response to hypothetical stress triggers.</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="relative">
                <textarea 
                  placeholder="Example: I'm facing a strict deadline and my laptop just shut down..."
                  value={situation}
                  onChange={(e) => setSituation(e.target.value)}
                  className="w-full bg-slate-800/50 backdrop-blur-sm border-2 border-slate-700 rounded-3xl p-6 text-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all min-h-[160px]"
                />
              </div>
              <div className="flex flex-col md:flex-row items-center gap-6">
                <Button 
                  onClick={runSimulation} 
                  className="w-full md:w-auto px-10 py-8 rounded-2xl bg-white text-slate-900 hover:bg-indigo-50 font-black text-xl shadow-xl shadow-white/5 active:scale-95 transition-all"
                  disabled={!situation.trim()}
                >
                  Initiate Predictor
                </Button>
                {simulation && (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex-1 p-6 bg-indigo-600/20 rounded-3xl border border-indigo-500/30 backdrop-blur-sm"
                  >
                    <p className="text-lg leading-relaxed font-bold italic text-indigo-50 underline decoration-indigo-400/50 underline-offset-4 decoration-2">
                       &quot;{simulation}&quot;
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}

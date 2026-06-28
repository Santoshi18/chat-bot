"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase/config";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Brain } from "lucide-react";
import Link from "next/link";

const questions = [
  { id: 1, text: "I enjoy being the center of attention.", trait: "Extraversion" },
  { id: 2, text: "Do you prefer being alone or with people?", trait: "Conscientiousness" },
  { id: 3, text: "Do you take decisions quickly.", trait: "Openness" },
  { id: 4, text: "How do handle critisism?", trait: "Agreeableness" },
  { id: 5, text: "I get stressed out easily.", trait: "Neuroticism" },  
];

export default function PersonalityTestPage() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const { user } = useAuth();
  const router = useRouter();

  const handleAnswer = (questionId: number, score: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: score }));
  };

  const handleSubmit = async () => {
    if (!user) return;
    if (Object.keys(answers).length < questions.length) {
      alert("Please answer all questions.");
      return;
    }

    try {
      // Sync to MongoDB only
      await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firebaseId: user.uid,
          personalityProfile: answers,
        }),
      });

      router.push("/dashboard");
    } catch (error) {
      console.error("Error saving personality profile:", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto p-8 bg-white rounded-3xl shadow-xl shadow-slate-200/60 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
        
        <div className="flex justify-between items-center mb-8">
          <Link href="/dashboard" className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center space-x-2 bg-indigo-50 px-3 py-1 rounded-full text-indigo-600 font-bold text-xs">
            <Brain size={14} />
            <span>Core Assessment</span>
          </div>
        </div>

        <h1 className="text-3xl font-black text-slate-900 mb-2">
          Discover Your Persona
        </h1>
        <p className="text-slate-500 mb-10 text-lg font-medium">
          Answer truthfully to build your mental health digital twin.
        </p>

        <div className="space-y-12">
          {questions.map((q) => (
            <div key={q.id} className="space-y-6">
              <div className="flex items-center space-x-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                  {q.id}
                </span>
                <p className="text-xl font-bold text-slate-800 leading-tight">{q.text}</p>
              </div>
              
              <div className="grid grid-cols-5 gap-2 sm:gap-4 p-2 bg-slate-50 rounded-2xl border border-slate-100">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    key={score}
                    onClick={() => handleAnswer(q.id, score)}
                    className={`h-16 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                      answers[q.id] === score
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100 scale-[1.05]"
                        : "bg-white text-slate-400 border-white hover:border-indigo-200"
                    }`}
                  >
                    <span className="text-lg font-black">{score}</span>
                    <span className="text-[8px] uppercase font-bold tracking-widest mt-1 opacity-60">
                      {score === 1 ? "No" : score === 5 ? "Yes" : ""}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <Button 
          onClick={handleSubmit} 
          className="w-full mt-12 py-8 rounded-2xl text-lg font-black bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-transform active:scale-95" 
          size="lg"
        >
          Generate My Twin Profile
        </Button>
      </div>
    </div>
  );
}

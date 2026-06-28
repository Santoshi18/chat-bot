import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { Brain, Heart, Sparkles, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-24 px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold text-indigo-900 mb-6 tracking-tight">
            Meet Your <span className="text-indigo-600">Mental Health</span> Digital Twin
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Understand your personality, track emotional trends, and gain deep insights through our AI-powered digital twin.
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link href="/auth/signup">
              <Button size="lg" className="px-10 py-6 text-lg rounded-full">
                Get Started Free
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline" className="px-10 py-6 text-lg rounded-full">
                Login
              </Button>
            </Link>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 px-8 max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-16">Core Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 mx-auto mb-6">
                <Brain size={32} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Digital Twin</h3>
              <p className="text-gray-600 leading-relaxed">Simulation of your personality to predict reactions and growth paths.</p>
            </div>
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 mx-auto mb-6">
                <Sparkles size={32} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">AI Chatbot</h3>
              <p className="text-gray-600 leading-relaxed">Empathetic conversations with memory of your previous interactions.</p>
            </div>
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-pink-100 rounded-2xl flex items-center justify-center text-pink-600 mx-auto mb-6">
                <Heart size={32} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Emotion Tracking</h3>
              <p className="text-gray-600 leading-relaxed">Real-time detection of emotional patterns and early signs of distress.</p>
            </div>
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mx-auto mb-6">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Secure Data</h3>
              <p className="text-gray-600 leading-relaxed">Your mental health data is encrypted and handled with the highest privacy standards.</p>
            </div>
          </div>
        </section>

        {/* Disclaimer Section */}
        <section className="bg-gray-50 py-16 px-8 border-t border-gray-100">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <div className="flex items-center justify-center text-red-500 mb-4">
              <ShieldCheck size={48} className="opacity-50" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Safety First</h2>
            <p className="text-gray-600 italic leading-relaxed">
              &quot;PersonaAI is an AI-powered tool for self-reflection and emotional insights. It is NOT a substitute for professional medical advice, diagnosis, or treatment. If you are in immediate danger or experiencing a crisis, please contact your local emergency services or a crisis hotline immediately.&quot;
            </p>
          </div>
        </section>
      </main>

      <footer className="py-12 px-8 border-t border-gray-100 text-center text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} PersonaAI. All rights reserved.</p>
      </footer>
    </div>
  );
}

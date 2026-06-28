"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { auth } from "@/lib/firebase/config";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";

export const Navbar = () => {
  const { user } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <nav className="flex items-center justify-between p-4 bg-white shadow-sm border-b">
      <Link href="/" className="text-xl font-bold text-indigo-600">
        PersonaAI
      </Link>
      <div className="space-x-4">
        {user ? (
          <>
            <Link href="/dashboard" className="text-gray-600 hover:text-indigo-600">
              Dashboard
            </Link>
            <Link href="/chat" className="text-gray-600 hover:text-indigo-600">
              Chat
            </Link>
            <Link href="/personality-test" className="text-gray-600 hover:text-indigo-600">
              Personality Test
            </Link>
            <Button onClick={handleSignOut} variant="outline">
              Sign Out
            </Button>
          </>
        ) : (
          <>
            <Link href="/auth/login" className="text-gray-600 hover:text-indigo-600">
              Login
            </Link>
            <Link href="/auth/signup">
              <Button>Sign Up</Button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

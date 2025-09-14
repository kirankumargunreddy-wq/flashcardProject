"use client";

import { useUser } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen, Brain, Target } from "lucide-react";

interface Deck {
  id: number;
  name: string;
  description: string | null;
  userId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function Home() {
  const { user, isLoaded } = useUser();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoaded && user) {
      fetchDecks();
    } else if (isLoaded) {
      setLoading(false);
    }
  }, [isLoaded, user]);

  const fetchDecks = async () => {
    try {
      const response = await fetch(`/api/decks?userId=${user?.id}`);
      if (response.ok) {
        const data = await response.json();
        setDecks(data);
      }
    } catch (error) {
      console.error('Error fetching decks:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <div className="text-center max-w-2xl">
          <Brain className="w-16 h-16 mx-auto mb-6 text-primary" />
          <h1 className="text-4xl font-bold mb-4">Welcome to FlashCard App</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Create, organize, and study with digital flashcards. Perfect for learning languages, 
            history, science, or any subject you want to master.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="flex flex-col items-center p-4">
              <BookOpen className="w-8 h-8 mb-2 text-primary" />
              <h3 className="font-semibold">Organize Decks</h3>
              <p className="text-sm text-muted-foreground text-center">
                Create themed decks like "Indonesian Language" or "British History"
              </p>
            </div>
            <div className="flex flex-col items-center p-4">
              <Target className="w-8 h-8 mb-2 text-primary" />
              <h3 className="font-semibold">Track Progress</h3>
              <p className="text-sm text-muted-foreground text-center">
                Monitor your learning with detailed progress tracking
              </p>
            </div>
            <div className="flex flex-col items-center p-4">
              <Brain className="w-8 h-8 mb-2 text-primary" />
              <h3 className="font-semibold">Smart Learning</h3>
              <p className="text-sm text-muted-foreground text-center">
                Focus on cards you need to practice most
              </p>
            </div>
          </div>
          <p className="text-muted-foreground">
            Sign in to start creating your first deck of flashcards!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Flashcard Decks</h1>
          <p className="text-muted-foreground">
            Welcome back, {user.firstName}! Ready to learn something new?
          </p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Create New Deck
        </Button>
      </div>

      {decks.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 mx-auto mb-6 text-muted-foreground" />
          <h2 className="text-2xl font-semibold mb-4">No decks yet</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Create your first deck to start learning! You can add flashcards for any subject - 
            languages, history, science, or anything you want to study.
          </p>
          <Button className="flex items-center gap-2 mx-auto">
            <Plus className="w-4 h-4" />
            Create Your First Deck
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {decks.map((deck) => (
            <div
              key={deck.id}
              className="border rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
            >
              <h3 className="text-xl font-semibold mb-2">{deck.name}</h3>
              {deck.description && (
                <p className="text-muted-foreground mb-4">{deck.description}</p>
              )}
              <div className="flex justify-between items-center text-sm text-muted-foreground">
                <span>0 cards</span>
                <span>Last studied: Never</span>
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="default" size="sm" className="flex-1">
                  Study
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  Edit
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

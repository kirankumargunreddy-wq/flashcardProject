"use client";

import { useUser } from "@clerk/nextjs";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen, Brain, Target, TrendingUp, Clock } from "lucide-react";

interface Deck {
  id: number;
  name: string;
  description: string | null;
  userId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface DashboardStats {
  totalDecks: number;
  totalCards: number;
  studyStreak: number;
  cardsStudiedToday: number;
}

export default function Dashboard() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalDecks: 0,
    totalCards: 0,
    studyStreak: 0,
    cardsStudiedToday: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      // Fetch user's decks
      const decksResponse = await fetch(`/api/decks?userId=${user?.id}`);
      if (decksResponse.ok) {
        const decksData = await decksResponse.json();
        setDecks(decksData);
        
        // Update stats based on fetched data
        setStats(prev => ({
          ...prev,
          totalDecks: decksData.length,
          // TODO: Fetch actual stats from API
        }));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (isLoaded && user) {
      fetchDashboardData();
    } else if (isLoaded && !user) {
      // Redirect to home page if user is not authenticated
      router.push('/');
    }
  }, [isLoaded, user, router, fetchDashboardData]);

  if (!isLoaded || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading dashboard...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Redirecting to home...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user.firstName}! Here&apos;s your learning overview.
          </p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Deck
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card rounded-lg border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Decks</p>
              <p className="text-2xl font-bold text-foreground">{stats.totalDecks}</p>
            </div>
            <BookOpen className="w-8 h-8 text-primary" />
          </div>
        </div>

        <div className="bg-card rounded-lg border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Cards</p>
              <p className="text-2xl font-bold text-foreground">{stats.totalCards}</p>
            </div>
            <Brain className="w-8 h-8 text-primary" />
          </div>
        </div>

        <div className="bg-card rounded-lg border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Study Streak</p>
              <p className="text-2xl font-bold text-foreground">{stats.studyStreak} days</p>
            </div>
            <TrendingUp className="w-8 h-8 text-primary" />
          </div>
        </div>

        <div className="bg-card rounded-lg border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Cards Today</p>
              <p className="text-2xl font-bold text-foreground">{stats.cardsStudiedToday}</p>
            </div>
            <Target className="w-8 h-8 text-primary" />
          </div>
        </div>
      </div>

      {/* Recent Decks */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold text-foreground">Your Decks</h2>
          {decks.length > 0 && (
            <Button variant="outline" size="sm">
              View All
            </Button>
          )}
        </div>

        {decks.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-lg border">
            <BookOpen className="w-16 h-16 mx-auto mb-6 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-4 text-foreground">No decks yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Create your first deck to start your learning journey! You can add flashcards for any subject.
            </p>
            <Button className="flex items-center gap-2 mx-auto">
              <Plus className="w-4 h-4" />
              Create Your First Deck
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {decks.slice(0, 6).map((deck) => (
              <Link key={deck.id} href={`/decks/${deck.id}`}>
                <div className="bg-card border rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-foreground">{deck.name}</h3>
                    <span className="text-xs text-muted-foreground">
                      Created {new Date(deck.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {deck.description && (
                    <p className="text-muted-foreground mb-4 line-clamp-2">{deck.description}</p>
                  )}
                  <div className="flex justify-between items-center text-sm text-muted-foreground mb-4">
                    <span>0 cards</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Never studied
                    </span>
                  </div>
                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" className="flex-1">
                      Study
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      Edit
                    </Button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-card rounded-lg border p-6">
        <h3 className="text-xl font-semibold mb-4 text-foreground">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Button variant="outline" className="h-16 flex-col gap-2">
            <Plus className="w-5 h-5" />
            Create Deck
          </Button>
          <Button variant="outline" className="h-16 flex-col gap-2">
            <Brain className="w-5 h-5" />
            Study Session
          </Button>
          <Button variant="outline" className="h-16 flex-col gap-2">
            <Target className="w-5 h-5" />
            View Progress
          </Button>
        </div>
      </div>
    </div>
  );
}

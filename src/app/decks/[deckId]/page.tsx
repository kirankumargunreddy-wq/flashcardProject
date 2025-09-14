"use client";

import { useUser } from "@clerk/nextjs";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  BookOpen, 
  Brain, 
  Clock, 
  Edit, 
  Trash2, 
  ArrowLeft, 
  Play,
  MoreVertical,
  Calendar
} from "lucide-react";

interface Card {
  id: number;
  deckId: number;
  front: string;
  back: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Deck {
  id: number;
  name: string;
  description: string | null;
  userId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  cards: Card[];
}

interface DeckPageProps {
  params: {
    deckId: string;
  };
}

export default function DeckPage({ params }: DeckPageProps) {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDeck = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/decks/${params.deckId}`);
      
      if (response.status === 401) {
        router.push('/');
        return;
      }
      
      if (response.status === 404) {
        setError('Deck not found or you do not have permission to view it.');
        return;
      }
      
      if (!response.ok) {
        throw new Error('Failed to fetch deck');
      }
      
      const deckData = await response.json();
      setDeck(deckData);
    } catch (err) {
      console.error('Error fetching deck:', err);
      setError('Failed to load deck. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [params.deckId, router]);

  useEffect(() => {
    if (isLoaded && user) {
      fetchDeck();
    } else if (isLoaded && !user) {
      // Redirect to home page if user is not authenticated
      router.push('/');
    }
  }, [isLoaded, user, fetchDeck, router]);

  if (!isLoaded || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading deck...</div>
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

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="mr-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 mx-auto mb-6 text-muted-foreground" />
          <h2 className="text-2xl font-semibold mb-4">Deck Not Found</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            {error}
          </p>
          <Button onClick={() => router.push('/dashboard')}>
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  if (!deck) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="mr-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 mx-auto mb-6 text-muted-foreground" />
          <h2 className="text-2xl font-semibold mb-4">Deck Not Found</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            The deck you&apos;re looking for doesn&apos;t exist or you don&apos;t have permission to view it.
          </p>
          <Button onClick={() => router.push('/dashboard')}>
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const activeCards = deck.cards.filter(card => card.isActive);
  const formattedCreatedDate = new Date(deck.createdAt).toLocaleDateString();
  const formattedUpdatedDate = new Date(deck.updatedAt).toLocaleDateString();

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header with Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="mr-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>

      {/* Deck Information */}
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-foreground">{deck.name}</h1>
              <Badge variant={deck.isActive ? "default" : "secondary"}>
                {deck.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
            {deck.description && (
              <p className="text-muted-foreground text-lg max-w-2xl">
                {deck.description}
              </p>
            )}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                Created {formattedCreatedDate}
              </div>
              {formattedUpdatedDate !== formattedCreatedDate && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  Updated {formattedUpdatedDate}
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Edit className="w-4 h-4 mr-2" />
              Edit Deck
            </Button>
            <Button variant="outline" size="sm">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Deck Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Cards</p>
                  <p className="text-2xl font-bold text-foreground">{activeCards.length}</p>
                </div>
                <BookOpen className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Study Sessions</p>
                  <p className="text-2xl font-bold text-foreground">0</p>
                </div>
                <Brain className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Last Studied</p>
                  <p className="text-2xl font-bold text-foreground">Never</p>
                </div>
                <Clock className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        {activeCards.length > 0 && (
          <div className="flex gap-4">
            <Button size="lg" className="flex items-center gap-2">
              <Play className="w-5 h-5" />
              Start Study Session
            </Button>
          </div>
        )}

        <Separator />

        {/* Cards Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold text-foreground">
              Cards ({activeCards.length})
            </h2>
          </div>

          {activeCards.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <BookOpen className="w-16 h-16 mx-auto mb-6 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-4 text-foreground">No cards yet</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  This deck doesn't have any cards yet. Cards help you memorize information through spaced repetition.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeCards.map((card) => (
                <Card key={card.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <Badge variant="outline" className="text-xs">
                      Card #{card.id}
                    </Badge>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Front</p>
                      <p className="text-foreground font-medium line-clamp-2">
                        {card.front}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Back</p>
                      <p className="text-foreground line-clamp-2">
                        {card.back}
                      </p>
                    </div>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>Created {new Date(card.createdAt).toLocaleDateString()}</span>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

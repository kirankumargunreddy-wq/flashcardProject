import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { cards, decks } from '@/db/schema';
import { eq } from 'drizzle-orm';

// GET /api/flashcards - Get all cards with their deck information
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const deckId = searchParams.get('deckId');
    const userId = searchParams.get('userId');

    if (deckId) {
      // Get cards for a specific deck
      const deckCards = await db
        .select({
          id: cards.id,
          front: cards.front,
          back: cards.back,
          deckId: cards.deckId,
          isActive: cards.isActive,
          createdAt: cards.createdAt,
          updatedAt: cards.updatedAt,
          deckName: decks.name,
          deckDescription: decks.description,
        })
        .from(cards)
        .leftJoin(decks, eq(cards.deckId, decks.id))
        .where(eq(cards.deckId, parseInt(deckId)));
      
      return NextResponse.json(deckCards);
    } else if (userId) {
      // Get all cards for a specific user's decks
      const userCards = await db
        .select({
          id: cards.id,
          front: cards.front,
          back: cards.back,
          deckId: cards.deckId,
          isActive: cards.isActive,
          createdAt: cards.createdAt,
          updatedAt: cards.updatedAt,
          deckName: decks.name,
          deckDescription: decks.description,
        })
        .from(cards)
        .leftJoin(decks, eq(cards.deckId, decks.id))
        .where(eq(decks.userId, userId));
      
      return NextResponse.json(userCards);
    } else {
      // Get all cards (for admin/testing purposes)
      const allCards = await db
        .select({
          id: cards.id,
          front: cards.front,
          back: cards.back,
          deckId: cards.deckId,
          isActive: cards.isActive,
          createdAt: cards.createdAt,
          updatedAt: cards.updatedAt,
          deckName: decks.name,
          deckDescription: decks.description,
        })
        .from(cards)
        .leftJoin(decks, eq(cards.deckId, decks.id));
      
      return NextResponse.json(allCards);
    }
  } catch (error) {
    console.error('Error fetching cards:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cards' },
      { status: 500 }
    );
  }
}

// POST /api/flashcards - Create a new card
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { front, back, deckId } = body;

    if (!front || !back || !deckId) {
      return NextResponse.json(
        { error: 'Front, back, and deckId are required' },
        { status: 400 }
      );
    }

    const newCard = await db.insert(cards).values({
      front,
      back,
      deckId: parseInt(deckId),
    }).returning();

    return NextResponse.json(newCard[0], { status: 201 });
  } catch (error) {
    console.error('Error creating card:', error);
    return NextResponse.json(
      { error: 'Failed to create card' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { cards, decks } from '@/db/schema';
import { eq } from 'drizzle-orm';

// GET /api/decks/[id]/cards - Get all cards for a specific deck
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deckId = parseInt(id);

    // Verify deck exists
    const deck = await db.select().from(decks).where(eq(decks.id, deckId));
    
    if (deck.length === 0) {
      return NextResponse.json(
        { error: 'Deck not found' },
        { status: 404 }
      );
    }

    // Get all cards for this deck
    const deckCards = await db
      .select()
      .from(cards)
      .where(eq(cards.deckId, deckId))
      .orderBy(cards.createdAt);

    return NextResponse.json(deckCards);
  } catch (error) {
    console.error('Error fetching deck cards:', error);
    return NextResponse.json(
      { error: 'Failed to fetch deck cards' },
      { status: 500 }
    );
  }
}

// POST /api/decks/[id]/cards - Create a new card in a specific deck
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deckId = parseInt(id);
    const body = await request.json();
    const { front, back } = body;

    if (!front || !back) {
      return NextResponse.json(
        { error: 'Front and back are required' },
        { status: 400 }
      );
    }

    // Verify deck exists
    const deck = await db.select().from(decks).where(eq(decks.id, deckId));
    
    if (deck.length === 0) {
      return NextResponse.json(
        { error: 'Deck not found' },
        { status: 404 }
      );
    }

    const newCard = await db.insert(cards).values({
      front,
      back,
      deckId,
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

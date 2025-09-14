import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { decks, cards } from '@/db/schema';
import { eq } from 'drizzle-orm';

// GET /api/decks/[id] - Get a specific deck with its cards
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const deckId = parseInt(params.id);

    // Get the deck
    const deck = await db.select().from(decks).where(eq(decks.id, deckId));
    
    if (deck.length === 0) {
      return NextResponse.json(
        { error: 'Deck not found' },
        { status: 404 }
      );
    }

    // Get all cards for this deck
    const deckCards = await db.select().from(cards).where(eq(cards.deckId, deckId));

    return NextResponse.json({
      ...deck[0],
      cards: deckCards,
    });
  } catch (error) {
    console.error('Error fetching deck:', error);
    return NextResponse.json(
      { error: 'Failed to fetch deck' },
      { status: 500 }
    );
  }
}

// PUT /api/decks/[id] - Update a deck
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const deckId = parseInt(params.id);
    const body = await request.json();
    const { name, description, isActive } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    const updatedDeck = await db
      .update(decks)
      .set({
        name,
        description: description || null,
        isActive: isActive !== undefined ? isActive : true,
        updatedAt: new Date(),
      })
      .where(eq(decks.id, deckId))
      .returning();

    if (updatedDeck.length === 0) {
      return NextResponse.json(
        { error: 'Deck not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedDeck[0]);
  } catch (error) {
    console.error('Error updating deck:', error);
    return NextResponse.json(
      { error: 'Failed to update deck' },
      { status: 500 }
    );
  }
}

// DELETE /api/decks/[id] - Delete a deck and all its cards
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const deckId = parseInt(params.id);

    // First delete all cards in this deck
    await db.delete(cards).where(eq(cards.deckId, deckId));

    // Then delete the deck
    const deletedDeck = await db
      .delete(decks)
      .where(eq(decks.id, deckId))
      .returning();

    if (deletedDeck.length === 0) {
      return NextResponse.json(
        { error: 'Deck not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Deck and all associated cards deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting deck:', error);
    return NextResponse.json(
      { error: 'Failed to delete deck' },
      { status: 500 }
    );
  }
}

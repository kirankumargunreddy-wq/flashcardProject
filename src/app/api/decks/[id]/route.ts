import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { decks, cards } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

// GET /api/decks/[id] - Get a specific deck with its cards
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // SECURITY: Always get authenticated user
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // SECURITY: Validate and sanitize ID parameter
    const { id } = await params;
    const deckId = parseInt(id);
    if (isNaN(deckId) || deckId <= 0) {
      return NextResponse.json(
        { error: 'Invalid deck ID' },
        { status: 400 }
      );
    }

    // SECURITY: Get the deck with user ownership verification
    const deck = await db
      .select()
      .from(decks)
      .where(and(eq(decks.id, deckId), eq(decks.userId, userId)));
    
    if (deck.length === 0) {
      return NextResponse.json(
        { error: 'Deck not found' },
        { status: 404 }
      );
    }

    // Get all cards for this deck (already secured by deck ownership)
    const deckCards = await db
      .select()
      .from(cards)
      .where(eq(cards.deckId, deckId))
      .orderBy(cards.createdAt);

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
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // SECURITY: Always get authenticated user
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // SECURITY: Validate and sanitize ID parameter
    const { id } = await params;
    const deckId = parseInt(id);
    if (isNaN(deckId) || deckId <= 0) {
      return NextResponse.json(
        { error: 'Invalid deck ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, description, isActive } = body;

    // SECURITY: Validate required fields
    if (!name || typeof name !== 'string') {
      return NextResponse.json(
        { error: 'Name is required and must be a string' },
        { status: 400 }
      );
    }

    // SECURITY: Verify ownership before any operation
    const deckOwnership = await db
      .select({ id: decks.id })
      .from(decks)
      .where(and(eq(decks.id, deckId), eq(decks.userId, userId)));

    if (deckOwnership.length === 0) {
      return NextResponse.json(
        { error: 'Deck not found' },
        { status: 404 }
      );
    }

    // SECURITY: Sanitize inputs
    const sanitizedName = name.trim().slice(0, 255);
    const sanitizedDescription = description?.trim().slice(0, 1000) || null;

    const updatedDeck = await db
      .update(decks)
      .set({
        name: sanitizedName,
        description: sanitizedDescription,
        isActive: isActive !== undefined ? isActive : true,
        updatedAt: new Date(),
      })
      .where(and(eq(decks.id, deckId), eq(decks.userId, userId)))
      .returning();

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
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // SECURITY: Always get authenticated user
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // SECURITY: Validate and sanitize ID parameter
    const { id } = await params;
    const deckId = parseInt(id);
    if (isNaN(deckId) || deckId <= 0) {
      return NextResponse.json(
        { error: 'Invalid deck ID' },
        { status: 400 }
      );
    }

    // SECURITY: Verify ownership before any operation
    const deckOwnership = await db
      .select({ id: decks.id })
      .from(decks)
      .where(and(eq(decks.id, deckId), eq(decks.userId, userId)));

    if (deckOwnership.length === 0) {
      return NextResponse.json(
        { error: 'Deck not found' },
        { status: 404 }
      );
    }

    // First delete all cards in this deck (secured by deck ownership verification above)
    await db.delete(cards).where(eq(cards.deckId, deckId));

    // Then delete the deck with user verification
    await db
      .delete(decks)
      .where(and(eq(decks.id, deckId), eq(decks.userId, userId)));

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

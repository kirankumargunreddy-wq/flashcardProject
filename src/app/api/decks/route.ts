import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { decks } from '@/db/schema';
import { eq } from 'drizzle-orm';

// GET /api/decks - Get all decks for a user or all decks
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (userId) {
      // Get all decks for a specific user
      const userDecks = await db
        .select()
        .from(decks)
        .where(eq(decks.userId, userId))
        .orderBy(decks.createdAt);
      
      return NextResponse.json(userDecks);
    } else {
      // Get all decks (for admin/testing purposes)
      const allDecks = await db.select().from(decks).orderBy(decks.createdAt);
      return NextResponse.json(allDecks);
    }
  } catch (error) {
    console.error('Error fetching decks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch decks' },
      { status: 500 }
    );
  }
}

// POST /api/decks - Create a new deck
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, userId } = body;

    if (!name || !userId) {
      return NextResponse.json(
        { error: 'Name and userId are required' },
        { status: 400 }
      );
    }

    const newDeck = await db.insert(decks).values({
      name,
      description: description || null,
      userId,
    }).returning();

    return NextResponse.json(newDeck[0], { status: 201 });
  } catch (error) {
    console.error('Error creating deck:', error);
    return NextResponse.json(
      { error: 'Failed to create deck' },
      { status: 500 }
    );
  }
}

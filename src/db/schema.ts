import { pgTable, serial, text, timestamp, boolean, integer } from 'drizzle-orm/pg-core';

// Decks table - Collections of flashcards (e.g., "Indonesian Language", "British History")
export const decks = pgTable('decks', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  userId: text('user_id').notNull(), // Clerk user ID
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Cards table - Individual flashcards belonging to a deck
export const cards = pgTable('cards', {
  id: serial('id').primaryKey(),
  deckId: integer('deck_id').references(() => decks.id).notNull(),
  front: text('front').notNull(), // Question/prompt side (e.g., "Dog", "When was the Battle of Hastings?")
  back: text('back').notNull(), // Answer side (e.g., "Anjing", "1066")
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// User progress tracking for individual cards
export const userProgress = pgTable('user_progress', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // Clerk user ID
  cardId: integer('card_id').references(() => cards.id).notNull(),
  correctAttempts: integer('correct_attempts').default(0),
  totalAttempts: integer('total_attempts').default(0),
  lastReviewed: timestamp('last_reviewed').defaultNow(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

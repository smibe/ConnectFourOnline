import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  alias: text("alias").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const gameRooms = pgTable("game_rooms", {
  id: varchar("id").primaryKey(),
  player1Id: varchar("player1_id").references(() => users.id),
  player2Id: varchar("player2_id").references(() => users.id),
  gameState: jsonb("game_state").notNull(),
  currentPlayer: integer("current_player").notNull().default(1),
  status: text("status").notNull().default("waiting"), // waiting, active, finished
  winner: integer("winner"), // 1, 2, or null for draw
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  alias: true,
});

export const insertGameRoomSchema = createInsertSchema(gameRooms).pick({
  id: true,
  player1Id: true,
  player2Id: true,
  gameState: true,
  currentPlayer: true,
  status: true,
  winner: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertGameRoom = z.infer<typeof insertGameRoomSchema>;
export type GameRoom = typeof gameRooms.$inferSelect;

// Game state types
export type GameBoard = (0 | 1 | 2)[][]; // 0 = empty, 1 = player1, 2 = player2
export type GameState = {
  board: GameBoard;
  moves: number;
  lastMove?: { row: number; col: number; player: number };
};

export const gameMessageSchema = z.object({
  type: z.enum(["join_room", "make_move", "forfeit", "offer_draw", "accept_draw", "decline_draw"]),
  roomId: z.string(),
  userId: z.string(),
  data: z.any().optional(),
});

export type GameMessage = z.infer<typeof gameMessageSchema>;

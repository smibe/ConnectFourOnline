import { type User, type InsertUser, type GameRoom, type InsertGameRoom, type GameState } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByAlias(alias: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Game room methods
  getGameRoom(id: string): Promise<GameRoom | undefined>;
  createGameRoom(gameRoom: InsertGameRoom): Promise<GameRoom>;
  updateGameRoom(id: string, updates: Partial<GameRoom>): Promise<GameRoom | undefined>;
  joinGameRoom(roomId: string, userId: string): Promise<GameRoom | undefined>;
  updateGameState(roomId: string, gameState: GameState, currentPlayer: number): Promise<GameRoom | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private gameRooms: Map<string, GameRoom>;

  constructor() {
    this.users = new Map();
    this.gameRooms = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByAlias(alias: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.alias === alias,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async getGameRoom(id: string): Promise<GameRoom | undefined> {
    return this.gameRooms.get(id);
  }

  async createGameRoom(insertGameRoom: InsertGameRoom): Promise<GameRoom> {
    const gameRoom: GameRoom = {
      ...insertGameRoom,
      status: insertGameRoom.status || "waiting",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.gameRooms.set(gameRoom.id, gameRoom);
    return gameRoom;
  }

  async updateGameRoom(id: string, updates: Partial<GameRoom>): Promise<GameRoom | undefined> {
    const gameRoom = this.gameRooms.get(id);
    if (!gameRoom) return undefined;
    
    const updatedRoom = { 
      ...gameRoom, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.gameRooms.set(id, updatedRoom);
    return updatedRoom;
  }

  async joinGameRoom(roomId: string, userId: string): Promise<GameRoom | undefined> {
    const gameRoom = this.gameRooms.get(roomId);
    if (!gameRoom) return undefined;
    
    if (!gameRoom.player2Id && gameRoom.player1Id !== userId) {
      return this.updateGameRoom(roomId, { 
        player2Id: userId, 
        status: "active" 
      });
    }
    
    return gameRoom;
  }

  async updateGameState(roomId: string, gameState: GameState, currentPlayer: number): Promise<GameRoom | undefined> {
    return this.updateGameRoom(roomId, { 
      gameState, 
      currentPlayer 
    });
  }
}

export const storage = new MemStorage();

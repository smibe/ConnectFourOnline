import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertUserSchema, insertGameRoomSchema, gameMessageSchema, type GameState, type GameBoard } from "@shared/schema";
import { randomUUID } from "crypto";

// Game logic functions
function createEmptyBoard(): GameBoard {
  return Array(6).fill(null).map(() => Array(7).fill(0));
}

function makeMove(board: GameBoard, col: number, player: number): { success: boolean; row?: number } {
  if (col < 0 || col >= 7) return { success: false };
  
  for (let row = 5; row >= 0; row--) {
    if (board[row][col] === 0) {
      board[row][col] = player as 1 | 2;
      return { success: true, row };
    }
  }
  return { success: false };
}

function checkWin(board: GameBoard, row: number, col: number, player: number): boolean {
  const directions = [
    [0, 1], [1, 0], [1, 1], [1, -1] // horizontal, vertical, diagonal
  ];
  
  for (const [dr, dc] of directions) {
    let count = 1;
    
    // Check positive direction
    for (let i = 1; i < 4; i++) {
      const newRow = row + dr * i;
      const newCol = col + dc * i;
      if (newRow < 0 || newRow >= 6 || newCol < 0 || newCol >= 7 || board[newRow][newCol] !== player) break;
      count++;
    }
    
    // Check negative direction
    for (let i = 1; i < 4; i++) {
      const newRow = row - dr * i;
      const newCol = col - dc * i;
      if (newRow < 0 || newRow >= 6 || newCol < 0 || newCol >= 7 || board[newRow][newCol] !== player) break;
      count++;
    }
    
    if (count >= 4) return true;
  }
  
  return false;
}

function isBoardFull(board: GameBoard): boolean {
  return board[0].every(cell => cell !== 0);
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const clients = new Map<string, WebSocket>();
  const roomClients = new Map<string, Set<string>>();

  // REST API Routes
  
  // Create user
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if alias already exists
      const existingUser = await storage.getUserByAlias(userData.alias);
      if (existingUser) {
        return res.status(400).json({ message: "Alias already taken" });
      }
      
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  // Create game room
  app.post("/api/rooms", async (req, res) => {
    try {
      const roomId = randomUUID().substring(0, 8).toUpperCase();
      const initialGameState: GameState = {
        board: createEmptyBoard(),
        moves: 0,
      };
      
      const roomData = {
        id: roomId,
        player1Id: req.body.userId,
        gameState: initialGameState,
        currentPlayer: 1,
        status: "waiting" as const,
      };
      
      const gameRoom = await storage.createGameRoom(roomData);
      res.json(gameRoom);
    } catch (error) {
      res.status(400).json({ message: "Failed to create room" });
    }
  });

  // Get game room
  app.get("/api/rooms/:id", async (req, res) => {
    try {
      const gameRoom = await storage.getGameRoom(req.params.id);
      if (!gameRoom) {
        return res.status(404).json({ message: "Room not found" });
      }
      
      // Get player details
      const player1 = gameRoom.player1Id ? await storage.getUser(gameRoom.player1Id) : null;
      const player2 = gameRoom.player2Id ? await storage.getUser(gameRoom.player2Id) : null;
      
      res.json({
        ...gameRoom,
        player1,
        player2,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get room" });
    }
  });

  // Join game room
  app.post("/api/rooms/:id/join", async (req, res) => {
    try {
      const { userId } = req.body;
      const gameRoom = await storage.joinGameRoom(req.params.id, userId);
      
      if (!gameRoom) {
        return res.status(404).json({ message: "Room not found or full" });
      }
      
      // Notify other players in the room
      const roomClientSet = roomClients.get(req.params.id);
      if (roomClientSet) {
        const message = JSON.stringify({
          type: "player_joined",
          roomId: req.params.id,
          gameRoom,
        });
        
        roomClientSet.forEach(clientId => {
          const client = clients.get(clientId);
          if (client && client.readyState === WebSocket.OPEN) {
            client.send(message);
          }
        });
      }
      
      res.json(gameRoom);
    } catch (error) {
      res.status(400).json({ message: "Failed to join room" });
    }
  });

  // WebSocket handling
  wss.on('connection', (ws: WebSocket) => {
    let clientId: string | null = null;
    let currentRoomId: string | null = null;

    ws.on('message', async (message: string) => {
      try {
        const data = gameMessageSchema.parse(JSON.parse(message));
        
        switch (data.type) {
          case "join_room":
            clientId = data.userId;
            currentRoomId = data.roomId;
            
            clients.set(clientId, ws);
            
            if (!roomClients.has(currentRoomId)) {
              roomClients.set(currentRoomId, new Set());
            }
            roomClients.get(currentRoomId)!.add(clientId);
            
            // Send current room state
            const gameRoom = await storage.getGameRoom(currentRoomId);
            if (gameRoom) {
              const player1 = gameRoom.player1Id ? await storage.getUser(gameRoom.player1Id) : null;
              const player2 = gameRoom.player2Id ? await storage.getUser(gameRoom.player2Id) : null;
              
              ws.send(JSON.stringify({
                type: "room_state",
                gameRoom: { ...gameRoom, player1, player2 },
              }));
            }
            break;

          case "make_move":
            if (!currentRoomId) break;
            
            const room = await storage.getGameRoom(currentRoomId);
            if (!room || room.status !== "active") break;
            
            const isPlayer1 = room.player1Id === data.userId;
            const isPlayer2 = room.player2Id === data.userId;
            const playerNumber = isPlayer1 ? 1 : isPlayer2 ? 2 : 0;
            
            if (playerNumber === 0 || room.currentPlayer !== playerNumber) break;
            
            const { col } = data.data;
            const gameState = room.gameState as GameState;
            const board = gameState.board;
            
            const moveResult = makeMove(board, col, playerNumber);
            if (!moveResult.success) break;
            
            const { row } = moveResult;
            const newGameState: GameState = {
              board,
              moves: gameState.moves + 1,
              lastMove: { row: row!, col, player: playerNumber },
            };
            
            const hasWon = checkWin(board, row!, col, playerNumber);
            const isDraw = !hasWon && isBoardFull(board);
            
            let newStatus = room.status;
            let winner = room.winner;
            
            if (hasWon) {
              newStatus = "finished";
              winner = playerNumber;
            } else if (isDraw) {
              newStatus = "finished";
              winner = null;
            }
            
            const nextPlayer = hasWon || isDraw ? room.currentPlayer : (playerNumber === 1 ? 2 : 1);
            
            await storage.updateGameRoom(currentRoomId, {
              gameState: newGameState,
              currentPlayer: nextPlayer,
              status: newStatus,
              winner,
            });
            
            // Broadcast move to all clients in room
            const roomClientSet = roomClients.get(currentRoomId);
            if (roomClientSet) {
              const player1 = room.player1Id ? await storage.getUser(room.player1Id) : null;
              const player2 = room.player2Id ? await storage.getUser(room.player2Id) : null;
              
              const broadcastMessage = JSON.stringify({
                type: "move_made",
                gameRoom: { 
                  ...room, 
                  gameState: newGameState,
                  currentPlayer: nextPlayer,
                  status: newStatus,
                  winner,
                  player1, 
                  player2 
                },
                move: { row: row!, col, player: playerNumber },
                hasWon,
                isDraw,
              });
              
              roomClientSet.forEach(id => {
                const client = clients.get(id);
                if (client && client.readyState === WebSocket.OPEN) {
                  client.send(broadcastMessage);
                }
              });
            }
            break;

          case "forfeit":
            if (!currentRoomId) break;
            
            const forfeitRoom = await storage.getGameRoom(currentRoomId);
            if (!forfeitRoom || forfeitRoom.status !== "active") break;
            
            const forfeitingPlayer = forfeitRoom.player1Id === data.userId ? 1 : 2;
            const winningPlayer = forfeitingPlayer === 1 ? 2 : 1;
            
            await storage.updateGameRoom(currentRoomId, {
              status: "finished",
              winner: winningPlayer,
            });
            
            // Broadcast forfeit to room
            const forfeitRoomClients = roomClients.get(currentRoomId);
            if (forfeitRoomClients) {
              const player1 = forfeitRoom.player1Id ? await storage.getUser(forfeitRoom.player1Id) : null;
              const player2 = forfeitRoom.player2Id ? await storage.getUser(forfeitRoom.player2Id) : null;
              
              const forfeitMessage = JSON.stringify({
                type: "game_forfeited",
                gameRoom: { 
                  ...forfeitRoom, 
                  status: "finished",
                  winner: winningPlayer,
                  player1, 
                  player2 
                },
                forfeitingPlayer,
              });
              
              forfeitRoomClients.forEach(id => {
                const client = clients.get(id);
                if (client && client.readyState === WebSocket.OPEN) {
                  client.send(forfeitMessage);
                }
              });
            }
            break;
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on('close', () => {
      if (clientId) {
        clients.delete(clientId);
        
        if (currentRoomId) {
          const roomClientSet = roomClients.get(currentRoomId);
          if (roomClientSet) {
            roomClientSet.delete(clientId);
            if (roomClientSet.size === 0) {
              roomClients.delete(currentRoomId);
            }
          }
        }
      }
    });
  });

  return httpServer;
}

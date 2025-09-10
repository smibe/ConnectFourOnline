import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, Circle, Flag, Handshake, Share2, MessageCircle, History } from "lucide-react";
import GameBoard from "@/components/game-board";
import PlayerCard from "@/components/player-card";
import InviteModal from "@/components/invite-modal";
import GameOverModal from "@/components/game-over-modal";
import { useWebSocket } from "@/hooks/use-websocket";
import { useToast } from "@/hooks/use-toast";
import type { GameRoom, User, GameState } from "@shared/schema";

export default function Game() {
  const [match, params] = useRoute("/game/:roomId");
  const roomId = params?.roomId;
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showGameOverModal, setShowGameOverModal] = useState(false);
  const [gameRoom, setGameRoom] = useState<(GameRoom & { player1?: User | null; player2?: User | null }) | null>(null);
  const { toast } = useToast();
  
  const userId = localStorage.getItem("userId");
  const userAlias = localStorage.getItem("userAlias");

  // Fetch initial room data
  const { data: initialRoom, isLoading } = useQuery({
    queryKey: ["/api/rooms", roomId],
    enabled: !!roomId,
  });

  // WebSocket connection
  const { sendMessage, lastMessage, connectionStatus } = useWebSocket(roomId || "");

  useEffect(() => {
    if (initialRoom) {
      setGameRoom(initialRoom);
    }
  }, [initialRoom]);

  useEffect(() => {
    if (lastMessage) {
      const data = JSON.parse(lastMessage.data);
      
      switch (data.type) {
        case "room_state":
        case "player_joined":
          setGameRoom(data.gameRoom);
          if (data.type === "player_joined") {
            toast({
              title: "Player Joined",
              description: "Your opponent has joined the game!",
            });
          }
          break;
          
        case "move_made":
          setGameRoom(data.gameRoom);
          if (data.hasWon || data.isDraw) {
            setTimeout(() => setShowGameOverModal(true), 1000);
          }
          break;
          
        case "game_forfeited":
          setGameRoom(data.gameRoom);
          toast({
            title: "Game Forfeited",
            description: `Player ${data.forfeitingPlayer === 1 ? "1" : "2"} has forfeited the game.`,
          });
          setTimeout(() => setShowGameOverModal(true), 1000);
          break;
      }
    }
  }, [lastMessage, toast]);

  const handleCellClick = (col: number) => {
    if (!gameRoom || !userId) return;
    
    const playerNumber = gameRoom.player1Id === userId ? 1 : gameRoom.player2Id === userId ? 2 : 0;
    
    if (playerNumber === 0) {
      toast({
        title: "Not in game",
        description: "You are not a player in this game",
        variant: "destructive",
      });
      return;
    }
    
    if (gameRoom.status !== "active") {
      toast({
        title: "Game not active",
        description: gameRoom.status === "waiting" ? "Waiting for opponent" : "Game has ended",
        variant: "destructive",
      });
      return;
    }
    
    if (gameRoom.currentPlayer !== playerNumber) {
      toast({
        title: "Not your turn",
        description: "Wait for your opponent to make a move",
        variant: "destructive",
      });
      return;
    }

    sendMessage({
      type: "make_move",
      roomId: roomId!,
      userId,
      data: { col },
    });
  };

  const handleForfeit = () => {
    if (!userId || !roomId) return;
    
    sendMessage({
      type: "forfeit",
      roomId,
      userId,
    });
  };

  const handleShareGame = async () => {
    const gameUrl = `${window.location.origin}/game/${roomId}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join my Four Connect game!",
          text: `Play Four Connect with me! Room ID: ${roomId}`,
          url: gameUrl,
        });
      } catch (error) {
        // Fallback to clipboard
        navigator.clipboard.writeText(gameUrl);
        toast({
          title: "Link copied!",
          description: "Game link has been copied to clipboard",
        });
      }
    } else {
      navigator.clipboard.writeText(gameUrl);
      toast({
        title: "Link copied!",
        description: "Game link has been copied to clipboard",
      });
    }
  };

  if (!match) return null;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 bg-primary rounded-full animate-pulse mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading game...</p>
        </div>
      </div>
    );
  }

  if (!gameRoom) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-muted-foreground">Game room not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isPlayer1 = gameRoom.player1Id === userId;
  const isPlayer2 = gameRoom.player2Id === userId;
  const isInGame = isPlayer1 || isPlayer2;
  
  const currentPlayerUser = gameRoom.currentPlayer === 1 ? gameRoom.player1 : gameRoom.player2;
  const isMyTurn = isInGame && ((isPlayer1 && gameRoom.currentPlayer === 1) || (isPlayer2 && gameRoom.currentPlayer === 2));

  // Show waiting screen if no second player
  if (gameRoom.status === "waiting" && !gameRoom.player2Id) {
    return (
      <div className="min-h-screen">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-border">
          <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-primary to-blue-600 rounded-lg flex items-center justify-center">
                <Circle className="text-white w-4 h-4" />
              </div>
              <h1 className="text-xl font-bold text-foreground">Four Connect</h1>
            </div>
            <Button variant="secondary" size="sm" data-testid="button-settings">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </header>

        <main className="max-w-md mx-auto px-4 py-6">
          <Card>
            <CardContent className="pt-6 text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-r from-primary to-blue-600 rounded-full flex items-center justify-center mx-auto">
                <Circle className="text-white text-xl" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Waiting for opponent...</h3>
                <p className="text-sm text-muted-foreground">Share the game link or invite a friend to start playing!</p>
              </div>
              
              <div className="space-y-3">
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-xs font-medium text-foreground mb-1">Game Room ID</p>
                  <p className="text-lg font-mono text-primary" data-testid="text-room-id">#{roomId}</p>
                </div>
                
                <Button 
                  className="w-full" 
                  onClick={() => setShowInviteModal(true)}
                  data-testid="button-invite-player"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Invite Player
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>

        <InviteModal 
          isOpen={showInviteModal}
          onClose={() => setShowInviteModal(false)}
          roomId={roomId!}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-border">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-blue-600 rounded-lg flex items-center justify-center">
              <Circle className="text-white w-4 h-4" />
            </div>
            <h1 className="text-xl font-bold text-foreground">Four Connect</h1>
          </div>
          <Button variant="secondary" size="sm" data-testid="button-settings">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Game Status */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${
                  connectionStatus === 'Connected' ? 'bg-green-500 pulse-ring' : 
                  connectionStatus === 'Connecting' ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
                <span className="text-sm font-medium text-muted-foreground">
                  {gameRoom.status === "active" ? "Game Active" : 
                   gameRoom.status === "finished" ? "Game Finished" : "Waiting"}
                </span>
              </div>
              <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded-full" data-testid="text-room-id">
                Room: #{roomId}
              </span>
            </div>
            
            {/* Player Cards */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <PlayerCard
                player={gameRoom.player1}
                playerNumber={1}
                isCurrentPlayer={gameRoom.currentPlayer === 1}
                isYou={isPlayer1}
                color="blue"
              />
              <PlayerCard
                player={gameRoom.player2}
                playerNumber={2}
                isCurrentPlayer={gameRoom.currentPlayer === 2}
                isYou={isPlayer2}
                color="red"
              />
            </div>
          </CardContent>
        </Card>

        {/* Game Board */}
        <GameBoard
          gameState={gameRoom.gameState as GameState}
          onCellClick={handleCellClick}
          disabled={!isMyTurn || gameRoom.status !== "active"}
        />

        {/* Game Controls */}
        {isInGame && gameRoom.status === "active" && (
          <Card>
            <CardContent className="pt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="destructive" 
                  onClick={handleForfeit}
                  data-testid="button-forfeit"
                >
                  <Flag className="w-4 h-4 mr-2" />
                  Forfeit
                </Button>
                <Button 
                  variant="secondary"
                  data-testid="button-offer-draw"
                >
                  <Handshake className="w-4 h-4 mr-2" />
                  Offer Draw
                </Button>
              </div>
              <Button 
                className="w-full" 
                onClick={handleShareGame}
                data-testid="button-share-game"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share Game Link
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="fixed bottom-6 right-6 flex flex-col space-y-3">
          <Button 
            size="icon" 
            className="w-12 h-12 rounded-full shadow-lg hover:scale-110 transition-transform"
            data-testid="button-toggle-chat"
          >
            <MessageCircle className="w-5 h-5" />
          </Button>
          <Button 
            variant="secondary" 
            size="icon" 
            className="w-12 h-12 rounded-full shadow-lg hover:scale-110 transition-transform"
            data-testid="button-show-history"
          >
            <History className="w-5 h-5" />
          </Button>
        </div>
      </main>

      <InviteModal 
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        roomId={roomId!}
      />

      <GameOverModal
        isOpen={showGameOverModal}
        onClose={() => setShowGameOverModal(false)}
        gameRoom={gameRoom}
        isPlayer={isInGame}
        playerNumber={isPlayer1 ? 1 : isPlayer2 ? 2 : 0}
      />
    </div>
  );
}

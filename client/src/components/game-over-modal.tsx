import { RotateCcw, Plus, Trophy, Handshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import type { GameRoom, User } from "@shared/schema";

interface GameOverModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameRoom: GameRoom & { player1?: User | null; player2?: User | null };
  isPlayer: boolean;
  playerNumber: number;
}

export default function GameOverModal({ 
  isOpen, 
  onClose, 
  gameRoom, 
  isPlayer, 
  playerNumber 
}: GameOverModalProps) {
  const [, setLocation] = useLocation();

  if (!isOpen) return null;

  const getGameResult = () => {
    if (gameRoom.winner === null) {
      return {
        title: "It's a Draw!",
        message: "The board is full with no winner. Well played by both players!",
        icon: <Handshake className="text-white text-xl" />,
        bgColor: "bg-gradient-to-r from-gray-500 to-gray-600",
      };
    }
    
    const winnerUser = gameRoom.winner === 1 ? gameRoom.player1 : gameRoom.player2;
    const isWinner = isPlayer && gameRoom.winner === playerNumber;
    
    return {
      title: isWinner ? "You Win!" : `${winnerUser?.alias || "Player"} Wins!`,
      message: isWinner 
        ? "You connected four pieces in a row. Well played!" 
        : `${winnerUser?.alias || "Player"} connected four pieces in a row.`,
      icon: <Trophy className="text-white text-xl" />,
      bgColor: isWinner 
        ? "bg-gradient-to-r from-green-500 to-green-600"
        : "bg-gradient-to-r from-blue-500 to-blue-600",
    };
  };

  const result = getGameResult();

  const handlePlayAgain = () => {
    // TODO: Implement play again functionality
    onClose();
  };

  const handleNewGame = () => {
    setLocation("/");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm slide-up text-center">
        <div className={`w-16 h-16 ${result.bgColor} rounded-full flex items-center justify-center mx-auto mb-4`}>
          {result.icon}
        </div>
        
        <h3 className="text-xl font-bold text-foreground mb-2" data-testid="text-game-result-title">
          {result.title}
        </h3>
        <p className="text-sm text-muted-foreground mb-6" data-testid="text-game-result-message">
          {result.message}
        </p>
        
        <div className="space-y-3">
          <Button 
            className="w-full" 
            onClick={handlePlayAgain}
            data-testid="button-play-again"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Play Again
          </Button>
          <Button 
            className="w-full" 
            variant="secondary" 
            onClick={handleNewGame}
            data-testid="button-new-game"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Game
          </Button>
        </div>
      </div>
    </div>
  );
}

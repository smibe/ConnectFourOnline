import { User as UserIcon } from "lucide-react";
import type { User } from "@shared/schema";

interface PlayerCardProps {
  player?: User | null;
  playerNumber: 1 | 2;
  isCurrentPlayer: boolean;
  isYou: boolean;
  color: "blue" | "red";
}

export default function PlayerCard({ 
  player, 
  playerNumber, 
  isCurrentPlayer, 
  isYou, 
  color 
}: PlayerCardProps) {
  const colorClasses = {
    blue: {
      border: "border-blue-200 bg-blue-50",
      avatar: "bg-gradient-to-r from-blue-500 to-blue-600",
      indicator: "bg-blue-100 text-blue-700",
      dot: "bg-blue-500",
    },
    red: {
      border: "border-red-200 bg-red-50",
      avatar: "bg-gradient-to-r from-red-500 to-red-600",
      indicator: "bg-red-100 text-red-700",
      dot: "bg-red-500",
    },
  };

  const colors = colorClasses[color];
  const borderClass = isCurrentPlayer ? `border-2 ${colors.border}` : "border border-border";

  return (
    <div className={`player-card rounded-lg p-3 ${borderClass}`}>
      <div className="flex items-center space-x-2 mb-2">
        <div className={`w-8 h-8 ${colors.avatar} rounded-full flex items-center justify-center`}>
          <UserIcon className="text-white w-4 h-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground" data-testid={`text-player-${playerNumber}-name`}>
            {player ? `${player.alias}${isYou ? " (You)" : ""}` : "Waiting..."}
          </p>
          <p className="text-xs text-muted-foreground">
            {color === "blue" ? "Blue pieces" : "Red pieces"}
          </p>
        </div>
      </div>
      <div className="text-center">
        {player && (
          <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full ${
            isCurrentPlayer ? colors.indicator : "bg-gray-100"
          }`}>
            <div className={`w-2 h-2 rounded-full ${
              isCurrentPlayer ? colors.dot : "bg-gray-400"
            }`}></div>
            <span className={`text-xs font-medium ${
              isCurrentPlayer ? colors.indicator.includes("blue") ? "text-blue-700" : "text-red-700" : "text-gray-600"
            }`}>
              {isCurrentPlayer ? "Your Turn" : "Waiting"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

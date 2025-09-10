import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, Circle, UserPlus, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const [, setLocation] = useLocation();
  const [alias, setAlias] = useState("");
  const [roomId, setRoomId] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const { toast } = useToast();

  const createUser = async () => {
    if (!alias.trim()) {
      toast({
        title: "Error",
        description: "Please enter an alias",
        variant: "destructive",
      });
      return null;
    }

    try {
      const response = await apiRequest("POST", "/api/users", { alias: alias.trim() });
      const user = await response.json();
      localStorage.setItem("userId", user.id);
      localStorage.setItem("userAlias", user.alias);
      return user;
    } catch (error) {
      toast({
        title: "Error",
        description: "Alias already taken. Please choose a different one.",
        variant: "destructive",
      });
      return null;
    }
  };

  const handleCreateGame = async () => {
    setIsCreating(true);
    try {
      const user = await createUser();
      if (!user) return;

      const response = await apiRequest("POST", "/api/rooms", { userId: user.id });
      const room = await response.json();
      
      toast({
        title: "Game Created!",
        description: `Room ${room.id} is ready. Share the link to invite a friend!`,
      });
      
      setLocation(`/game/${room.id}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create game room",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinGame = async () => {
    if (!roomId.trim()) {
      toast({
        title: "Error",
        description: "Please enter a room ID",
        variant: "destructive",
      });
      return;
    }

    setIsJoining(true);
    try {
      const user = await createUser();
      if (!user) return;

      // Check if room exists first
      const roomResponse = await apiRequest("GET", `/api/rooms/${roomId.trim()}`);
      const room = await roomResponse.json();
      
      if (room.status === "finished") {
        toast({
          title: "Game Finished",
          description: "This game has already ended",
          variant: "destructive",
        });
        return;
      }

      // Join the room
      await apiRequest("POST", `/api/rooms/${roomId.trim()}/join`, { userId: user.id });
      
      setLocation(`/game/${roomId.trim()}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Room not found or unable to join",
        variant: "destructive",
      });
    } finally {
      setIsJoining(false);
    }
  };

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
        {/* Welcome Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-center">Welcome to Four Connect!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              Connect four pieces in a row to win. Play with friends in real-time!
            </p>
            
            <div className="space-y-2">
              <Label htmlFor="alias">Your Alias</Label>
              <Input
                id="alias"
                placeholder="Enter your name..."
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                data-testid="input-alias"
              />
            </div>
          </CardContent>
        </Card>

        {/* Create Game */}
        <Card>
          <CardContent className="pt-6">
            <Button 
              className="w-full" 
              onClick={handleCreateGame} 
              disabled={isCreating || !alias.trim()}
              data-testid="button-create-game"
            >
              <Play className="w-4 h-4 mr-2" />
              {isCreating ? "Creating..." : "Create New Game"}
            </Button>
          </CardContent>
        </Card>

        {/* Join Game */}
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="roomId">Join Existing Game</Label>
              <Input
                id="roomId"
                placeholder="Enter room ID..."
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                data-testid="input-room-id"
              />
            </div>
            
            <Button 
              className="w-full" 
              variant="secondary" 
              onClick={handleJoinGame}
              disabled={isJoining || !alias.trim() || !roomId.trim()}
              data-testid="button-join-game"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              {isJoining ? "Joining..." : "Join Game"}
            </Button>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">How to Play</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-xs text-muted-foreground space-y-1">
              <p>• Drop pieces by clicking on columns</p>
              <p>• Connect 4 pieces in a row to win</p>
              <p>• Play horizontally, vertically, or diagonally</p>
              <p>• Share your room ID to invite friends</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

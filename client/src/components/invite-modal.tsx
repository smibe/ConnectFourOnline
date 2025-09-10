import { useState } from "react";
import { X, Copy, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomId: string;
}

export default function InviteModal({ isOpen, onClose, roomId }: InviteModalProps) {
  const [inviteUsername, setInviteUsername] = useState("");
  const { toast } = useToast();

  if (!isOpen) return null;

  const gameUrl = `${window.location.origin}/game/${roomId}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(gameUrl);
      toast({
        title: "Copied!",
        description: "Game link copied to clipboard",
      });
      
      // Visual feedback
      const button = document.querySelector('[data-testid="button-copy-link"]');
      if (button) {
        const originalContent = button.innerHTML;
        button.innerHTML = '<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg>';
        setTimeout(() => {
          button.innerHTML = originalContent;
        }, 1500);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy link",
        variant: "destructive",
      });
    }
  };

  const handleSendInvite = () => {
    if (!inviteUsername.trim()) {
      toast({
        title: "Error",
        description: "Please enter a username",
        variant: "destructive",
      });
      return;
    }

    // TODO: Implement username-based invitation
    toast({
      title: "Feature Coming Soon",
      description: "Username invitations will be available soon. For now, share the game link!",
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm slide-up">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Invite a Friend</h3>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClose}
            data-testid="button-close-invite-modal"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="gameLink">Share Game Link</Label>
            <div className="flex space-x-2 mt-2">
              <Input
                id="gameLink"
                value={gameUrl}
                readOnly
                className="flex-1 bg-muted text-muted-foreground text-sm"
                data-testid="input-game-link"
              />
              <Button 
                onClick={handleCopyLink}
                data-testid="button-copy-link"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div>
            <Label htmlFor="inviteUsername">Or invite by username</Label>
            <div className="flex space-x-2 mt-2">
              <Input
                id="inviteUsername"
                placeholder="Enter username..."
                value={inviteUsername}
                onChange={(e) => setInviteUsername(e.target.value)}
                data-testid="input-invite-username"
              />
              <Button 
                variant="secondary" 
                onClick={handleSendInvite}
                data-testid="button-send-invite"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="bg-muted rounded-lg p-3">
            <p className="text-xs text-muted-foreground text-center">
              Your friend will receive a notification to join this game room.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Bot, Send, MessageCircle, X, Lightbulb, CheckSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  suggestions?: string[];
  actionItems?: string[];
}

export default function AiAssistant() {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      text: "Hi! I'm your AI marketing assistant. I can help you with digital marketing strategies, platform optimization, social media tips, and expanding your craft business globally. What would you like to know?",
      isUser: false,
      suggestions: [
        "How do I price my handmade products?",
        "Best social media platforms for artisans",
        "Tips for international shipping",
        "Amazon vs Etsy - which is better?"
      ]
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/ai-assistant", {
        message,
        context: { userLanguage: "English" }
      });
      return await response.json();
    },
    onSuccess: (data) => {
      const assistantMessage: Message = {
        id: Date.now().toString(),
        text: data.response,
        isUser: false,
        suggestions: data.suggestions,
        actionItems: data.actionItems
      };
      setMessages(prev => [...prev, assistantMessage]);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to get AI assistance",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = (message?: string) => {
    const messageToSend = message || inputMessage.trim();
    if (!messageToSend) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageToSend,
      isUser: true
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    chatMutation.mutate(messageToSend);
  };

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  return (
    <>
      {/* Floating AI Assistant Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
      >
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button
              size="lg"
              className="bg-primary-500 hover:bg-primary-600 text-white rounded-full w-16 h-16 shadow-lg hover:shadow-xl transition-all duration-300"
              data-testid="button-ai-assistant"
            >
              <motion.div
                animate={{ rotate: isOpen ? 0 : 360 }}
                transition={{ duration: 0.3 }}
              >
                {isOpen ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
              </motion.div>
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="w-full sm:w-96 p-0 flex flex-col">
            <SheetHeader className="p-6 border-b bg-gradient-to-r from-primary-50 to-accent-300/20">
              <SheetTitle className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <span>AI Marketing Assistant</span>
              </SheetTitle>
            </SheetHeader>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <AnimatePresence>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`flex ${message.isUser ? "justify-end" : "justify-start"}`}
                  >
                    <Card className={`max-w-[80%] ${message.isUser ? "bg-primary-500 text-white" : "bg-neutral-50"}`}>
                      <CardContent className="p-3">
                        <p className="text-sm">{message.text}</p>
                        
                        {/* Suggestions */}
                        {message.suggestions && message.suggestions.length > 0 && (
                          <div className="mt-3 space-y-2">
                            <div className="flex items-center space-x-1 text-xs text-neutral-600">
                              <Lightbulb className="w-3 h-3" />
                              <span>Suggestions:</span>
                            </div>
                            <div className="space-y-1">
                              {message.suggestions.map((suggestion, idx) => (
                                <Button
                                  key={idx}
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleSuggestionClick(suggestion)}
                                  className="w-full justify-start h-auto py-2 px-3 text-xs"
                                  data-testid={`button-suggestion-${idx}`}
                                >
                                  {suggestion}
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Action Items */}
                        {message.actionItems && message.actionItems.length > 0 && (
                          <div className="mt-3 space-y-2">
                            <div className="flex items-center space-x-1 text-xs text-neutral-600">
                              <CheckSquare className="w-3 h-3" />
                              <span>Action Items:</span>
                            </div>
                            <div className="space-y-1">
                              {message.actionItems.map((item, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {item}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>

              {chatMutation.isPending && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <Card className="bg-neutral-50">
                    <CardContent className="p-3">
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                          <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                        </div>
                        <span className="text-xs text-neutral-500">AI is thinking...</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t bg-white">
              <div className="flex space-x-2">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask me about marketing strategies..."
                  onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                  disabled={chatMutation.isPending}
                  data-testid="input-ai-message"
                />
                <Button
                  onClick={() => handleSendMessage()}
                  disabled={!inputMessage.trim() || chatMutation.isPending}
                  size="sm"
                  className="bg-primary-500 hover:bg-primary-600"
                  data-testid="button-send-message"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-neutral-500 mt-2">
                Get personalized marketing advice for your artisan business
              </p>
            </div>
          </SheetContent>
        </Sheet>
      </motion.div>

      {/* Badge indicator when closed */}
      {!isOpen && (
        <motion.div
          className="fixed bottom-20 right-8 z-40"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1 }}
        >
          <div className="bg-primary-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
            <MessageCircle className="w-3 h-3 inline mr-1" />
            Need help?
          </div>
        </motion.div>
      )}
    </>
  );
}

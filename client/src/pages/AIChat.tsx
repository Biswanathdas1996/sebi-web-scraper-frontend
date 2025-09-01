import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  Send,
  MessageSquare,
  Plus,
  Trash2,
  Bot,
  User,
  CheckCircle,
  AlertTriangle,
  FileText,
  Target,
  Clock,
  Users,
  ExternalLink,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { ChatConversation, ChatMessage } from "@shared/schema";

// Professional Markdown Renderer Component
const MarkdownRenderer = ({ content }: { content: string }) => {
  const parseTextWithComponents = (text: string): React.ReactNode[] => {
    const result: React.ReactNode[] = [];
    let remaining = text;
    let keyCounter = 0;

    // Process the text to find and replace URLs
    while (remaining.length > 0) {
      // Look for URL: pattern
      const urlMatch = remaining.match(/URL:\s*(https?:\/\/[^\s]+)/);
      if (urlMatch && urlMatch.index !== undefined) {
        // Add text before the URL
        if (urlMatch.index > 0) {
          result.push(remaining.slice(0, urlMatch.index));
        }

        // Create the link component
        const url = urlMatch[1];
        let linkText = "View Document";
        if (url.includes("sebi.gov.in")) {
          if (url.includes("circular")) linkText = "SEBI Circular";
          else if (url.includes("notification")) linkText = "SEBI Notification";
          else if (url.includes("order")) linkText = "SEBI Order";
          else if (url.includes("press-release")) linkText = "Press Release";
          else linkText = "SEBI Document";
        }

        result.push(
          <a
            key={`url-${keyCounter++}`}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg border border-blue-200 dark:border-blue-700/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors font-medium"
          >
            <FileText className="w-4 h-4" />
            {linkText}
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>
        );

        // Continue with remaining text
        remaining = remaining.slice(urlMatch.index + urlMatch[0].length);
      } else {
        // Look for markdown links [text](url)
        const markdownMatch = remaining.match(/\[([^\]]+)\]\(([^)]+)\)/);
        if (markdownMatch && markdownMatch.index !== undefined) {
          // Add text before the link
          if (markdownMatch.index > 0) {
            result.push(remaining.slice(0, markdownMatch.index));
          }

          // Create the markdown link component
          const linkText = markdownMatch[1];
          const url = markdownMatch[2];

          result.push(
            <a
              key={`markdown-${keyCounter++}`}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium underline decoration-blue-500/30 hover:decoration-blue-500/60 transition-colors"
            >
              {linkText}
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>
          );

          // Continue with remaining text
          remaining = remaining.slice(
            markdownMatch.index + markdownMatch[0].length
          );
        } else {
          // No more URLs found, add the rest of the text
          result.push(remaining);
          break;
        }
      }
    }

    return result;
  };

  const renderContent = (text: string) => {
    const lines = text.split("\n");
    const elements: React.ReactNode[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Main Headers (## with or without emoji)
      if (line.match(/^##\s*.+/)) {
        const emojiMatch = line.match(/^##\s*([🎯📊📈🔍⚠️💼📋])\s*(.+)/);
        if (emojiMatch) {
          const emoji = emojiMatch[1];
          const headerText = emojiMatch[2];
          elements.push(
            <div
              key={i}
              className="flex items-center gap-3 mb-6 mt-8 first:mt-0"
            >
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl">
                <span className="text-xl">{emoji}</span>
              </div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 border-b-2 border-blue-500/30 pb-1">
                {headerText}
              </h2>
            </div>
          );
        } else {
          // Header without emoji
          const headerText = line.replace(/^##\s*/, "");
          elements.push(
            <div
              key={i}
              className="flex items-center gap-3 mb-6 mt-8 first:mt-0"
            >
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl">
                <span className="text-xl">📋</span>
              </div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 border-b-2 border-blue-500/30 pb-1">
                {headerText}
              </h2>
            </div>
          );
        }
      }
      // Sub-headers (###)
      else if (line.match(/^###\s*.+/)) {
        const headerText = line.replace(/^###\s*/, "");
        elements.push(
          <div key={i} className="flex items-center gap-2 mb-4 mt-6">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">
              {headerText}
            </h3>
          </div>
        );
      }
      // Bold text (**text**)
      else if (line.match(/\*\*.*?\*\*/)) {
        const textComponents = parseTextWithComponents(line);

        elements.push(
          <div
            key={i}
            className="mb-3 text-gray-700 dark:text-gray-300 leading-relaxed"
          >
            {textComponents.map((component, idx) => {
              if (typeof component === "string") {
                // Process bold text
                return component.split(/(\*\*.*?\*\*)/).map((part, partIdx) => {
                  if (part.match(/^\*\*.*\*\*$/)) {
                    return (
                      <strong
                        key={`${idx}-${partIdx}`}
                        className="font-semibold text-gray-800 dark:text-gray-100"
                      >
                        {part.slice(2, -2)}
                      </strong>
                    );
                  }
                  return part;
                });
              }
              return component;
            })}
          </div>
        );
      }
      // List items starting with - or *
      else if (line.match(/^[\s]*[-*•]\s+/)) {
        const listItem = line.replace(/^[\s]*[-*•]\s+/, "");
        const indent = (line.match(/^[\s]*/)?.[0]?.length || 0) / 2;

        elements.push(
          <div
            key={i}
            className={`flex items-start gap-3 mb-2 ${
              indent > 0 ? "ml-6" : ""
            }`}
          >
            <div className="flex items-center justify-center w-5 h-5 bg-blue-500/20 rounded-full mt-1 flex-shrink-0">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            </div>
            <div className="text-gray-700 dark:text-gray-300 leading-relaxed flex-1">
              {parseTextWithComponents(listItem).map((component, idx) => {
                if (typeof component === "string") {
                  // Process bold text and colons
                  return component
                    .split(/(\*\*.*?\*\*)/)
                    .map((part, partIdx) => {
                      if (part.match(/^\*\*.*\*\*$/)) {
                        const boldText = part.slice(2, -2);
                        if (boldText.endsWith(":")) {
                          return (
                            <strong
                              key={`${idx}-${partIdx}`}
                              className="font-semibold text-blue-700 dark:text-blue-300"
                            >
                              {boldText}
                            </strong>
                          );
                        }
                        return (
                          <strong
                            key={`${idx}-${partIdx}`}
                            className="font-semibold text-gray-800 dark:text-gray-100"
                          >
                            {boldText}
                          </strong>
                        );
                      }
                      return part;
                    });
                }
                return component;
              })}
            </div>
          </div>
        );
      }
      // Numbered lists
      else if (line.match(/^[\s]*\d+\.\s+/)) {
        const listItem = line.replace(/^[\s]*\d+\.\s+/, "");
        const number = line.match(/\d+/)?.[0] || "1";
        const indent = (line.match(/^[\s]*/)?.[0]?.length || 0) / 2;

        elements.push(
          <div
            key={i}
            className={`flex items-start gap-3 mb-2 ${
              indent > 0 ? "ml-6" : ""
            }`}
          >
            <div className="flex items-center justify-center w-6 h-6 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full text-xs font-bold text-blue-700 dark:text-blue-300 flex-shrink-0 mt-1">
              {number}
            </div>
            <div className="text-gray-700 dark:text-gray-300 leading-relaxed flex-1">
              {parseTextWithComponents(listItem).map((component, idx) => {
                if (typeof component === "string") {
                  return component
                    .split(/(\*\*.*?\*\*)/)
                    .map((part, partIdx) => {
                      if (part.match(/^\*\*.*\*\*$/)) {
                        return (
                          <strong
                            key={`${idx}-${partIdx}`}
                            className="font-semibold text-gray-800 dark:text-gray-100"
                          >
                            {part.slice(2, -2)}
                          </strong>
                        );
                      }
                      return part;
                    });
                }
                return component;
              })}
            </div>
          </div>
        );
      }
      // Empty lines (spacing)
      else if (line.trim() === "") {
        if (elements.length > 0 && elements[elements.length - 1] !== "spacer") {
          elements.push(<div key={i} className="h-3" />);
          elements.push("spacer");
        }
      }
      // Regular paragraphs
      else if (line.trim()) {
        const textComponents = parseTextWithComponents(line);

        elements.push(
          <div
            key={i}
            className="mb-3 text-gray-700 dark:text-gray-300 leading-relaxed"
          >
            {textComponents.map((component, idx) => {
              if (typeof component === "string") {
                // Process bold text
                return component.split(/(\*\*.*?\*\*)/).map((part, partIdx) => {
                  if (part.match(/^\*\*.*\*\*$/)) {
                    return (
                      <strong
                        key={`${idx}-${partIdx}`}
                        className="font-semibold text-gray-800 dark:text-gray-100"
                      >
                        {part.slice(2, -2)}
                      </strong>
                    );
                  }
                  return part;
                });
              }
              return component;
            })}
          </div>
        );
      }
    }

    return elements.filter((el) => el !== "spacer");
  };

  return (
    <div className="max-w-none">
      <div className="space-y-2">{renderContent(content)}</div>
    </div>
  );
};

export default function AIChat() {
  const queryClient = useQueryClient();
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch conversations with caching to reduce calls
  const { data: conversations = [], isLoading: conversationsLoading } =
    useQuery<ChatConversation[]>({
      queryKey: ["/api/chat/conversations"],
      staleTime: 2 * 60 * 1000, // Consider data fresh for 2 minutes
      refetchInterval: false, // Don't auto-refetch
      refetchOnWindowFocus: false, // Don't refetch when window regains focus
    });

  // Fetch messages for selected conversation with stale time to reduce calls
  const { data: messages = [], isLoading: messagesLoading } = useQuery<
    ChatMessage[]
  >({
    queryKey: ["/api/chat/conversations", selectedConversationId, "messages"],
    enabled: !!selectedConversationId,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    refetchInterval: false, // Don't auto-refetch
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
    refetchOnReconnect: false, // Don't refetch on network reconnect
  });

  // Fetch first message for each conversation to show as preview
  const conversationPreviews = useQuery<Record<string, string>>({
    queryKey: ["/api/chat/conversation-previews"],
    queryFn: async () => {
      const previews: Record<string, string> = {};

      // For each conversation, get the first user message
      for (const conversation of conversations) {
        try {
          const response = await fetch(
            `/api/chat/conversations/${conversation.id}/messages`
          );
          if (response.ok) {
            const messages: ChatMessage[] = await response.json();
            const firstUserMessage = messages.find((m) => m.role === "user");

            if (firstUserMessage) {
              const preview =
                firstUserMessage.content.length > 80
                  ? firstUserMessage.content.substring(0, 77) + "..."
                  : firstUserMessage.content;
              previews[conversation.id] = preview;
            } else {
              previews[conversation.id] = "New conversation";
            }
          } else {
            previews[conversation.id] = "New conversation";
          }
        } catch (error) {
          previews[conversation.id] = "New conversation";
        }
      }

      return previews;
    },
    enabled: conversations.length > 0,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    refetchOnWindowFocus: false,
  });

  // Helper function to get preview text from first user message in a conversation
  const getConversationPreview = (conversation: ChatConversation): string => {
    const preview = conversationPreviews.data?.[conversation.id];
    return preview || "New conversation";
  };

  // Create new conversation
  const createConversationMutation = useMutation({
    mutationFn: async (title: string) => {
      const response = await apiRequest("POST", "/api/chat/conversations", {
        title,
      });
      return response.json();
    },
    onSuccess: (newConversation: ChatConversation) => {
      // Update cache directly instead of invalidating to reduce API calls
      queryClient.setQueryData(
        ["/api/chat/conversations"],
        (old: ChatConversation[] = []) => {
          return [newConversation, ...old];
        }
      );
      // Invalidate previews to include the new conversation
      queryClient.invalidateQueries({
        queryKey: ["/api/chat/conversation-previews"],
      });
      setSelectedConversationId(newConversation.id);
    },
  });

  // Send message
  const sendMessageMutation = useMutation({
    mutationFn: async ({
      conversationId,
      query,
    }: {
      conversationId: string;
      query: string;
    }) => {
      // Save user message first
      await apiRequest(
        "POST",
        `/api/chat/conversations/${conversationId}/messages`,
        {
          role: "user",
          content: query,
          apiResponse: null,
        }
      );

      // Call external chatbot API directly from frontend
      try {
        const chatbotResponse = await fetch(
          "https://etlab-projects.pwc.in/sebi-web-scraper-backend/api/chatbot/chat",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ query }),
          }
        );

        if (!chatbotResponse.ok) {
          throw new Error("External API failed");
        }

        const apiData = await chatbotResponse.json();
        const assistantContent =
          apiData.response ||
          apiData.message ||
          "I couldn't process your request.";

        // Save assistant message
        const assistantResponse = await apiRequest(
          "POST",
          `/api/chat/conversations/${conversationId}/messages`,
          {
            role: "assistant",
            content: assistantContent,
            apiResponse: apiData,
          }
        );

        return {
          success: true,
          apiData,
          assistantMessage: await assistantResponse.json(),
        };
      } catch (error) {
        console.error("External chatbot API error:", error);

        // Fallback response when external API fails
        const fallbackContent =
          "I'm sorry, but I'm currently unable to connect to the SEBI document analysis service. Please try again later or contact support if this issue persists.";

        const fallbackResponse = await apiRequest(
          "POST",
          `/api/chat/conversations/${conversationId}/messages`,
          {
            role: "assistant",
            content: fallbackContent,
            apiResponse: {
              error: error instanceof Error ? error.message : String(error),
              timestamp: new Date().toISOString(),
            },
          }
        );

        return {
          success: false,
          error: "Service temporarily unavailable",
          assistantMessage: await fallbackResponse.json(),
        };
      }
    },
    onSuccess: (_, { query }) => {
      // Only invalidate messages for the current conversation to avoid unnecessary refetches
      queryClient.invalidateQueries({
        queryKey: [
          "/api/chat/conversations",
          selectedConversationId,
          "messages",
        ],
        exact: true,
      });

      // Invalidate conversation previews to refresh with new message
      queryClient.invalidateQueries({
        queryKey: ["/api/chat/conversation-previews"],
        exact: true,
      });

      setNewMessage("");
    },
  });

  // Delete conversation
  const deleteConversationMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      const response = await apiRequest(
        "DELETE",
        `/api/chat/conversations/${conversationId}`
      );
      return response.json();
    },
    onSuccess: (_, deletedConversationId) => {
      // Update cache directly instead of invalidating
      queryClient.setQueryData(
        ["/api/chat/conversations"],
        (old: ChatConversation[] = []) => {
          return old.filter((conv) => conv.id !== deletedConversationId);
        }
      );
      // Remove from previews cache
      queryClient.setQueryData(
        ["/api/chat/conversation-previews"],
        (old: Record<string, string> = {}) => {
          const newPreviews = { ...old };
          delete newPreviews[deletedConversationId];
          return newPreviews;
        }
      );
      setSelectedConversationId(null);
    },
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversationId) return;

    sendMessageMutation.mutate({
      conversationId: selectedConversationId,
      query: newMessage.trim(),
    });
  };

  const handleCreateConversation = () => {
    const title = `Chat ${new Date().toLocaleString()}`;
    createConversationMutation.mutate(title);
  };

  const formatTimestamp = (timestamp: string | null) => {
    if (!timestamp) return "Unknown";
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="h-screen flex bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Sidebar - Conversations */}
      <div className="w-80 border-r border-white/10 dark:border-gray-700/30 bg-white/20 dark:bg-gray-900/80 backdrop-blur-xl shadow-2xl">
        <div className="p-4 border-b border-white/10 dark:border-gray-700/40 bg-gradient-to-r from-white/5 to-white/10 dark:from-gray-800/50 dark:to-gray-900/50">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
              <Bot className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              AI Assistant
            </h2>
            <Button
              onClick={handleCreateConversation}
              disabled={createConversationMutation.isPending}
              size="sm"
              variant="outline"
              className="bg-white/30 dark:bg-gray-800/60 border-white/20 dark:border-gray-600/50 hover:bg-white/50 dark:hover:bg-gray-700/70 shadow-lg"
            >
              {createConversationMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2 space-y-2">
            {conversationsLoading ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-blue-400" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="text-center p-8 text-gray-600 dark:text-gray-300">
                <div className="h-12 w-12 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                  <MessageSquare className="h-6 w-6 text-blue-600 dark:text-blue-400 opacity-60" />
                </div>
                <p className="text-sm font-medium">No conversations yet</p>
                <p className="text-xs mt-2 opacity-75">
                  Create your first chat to get started
                </p>
              </div>
            ) : (
              conversations.map((conversation) => (
                <Card
                  key={conversation.id}
                  className={`cursor-pointer transition-all duration-200 ${
                    selectedConversationId === conversation.id
                      ? "bg-blue-500/25 dark:bg-blue-500/30 border-blue-500/40 dark:border-blue-400/40 shadow-xl ring-1 ring-blue-500/20 dark:ring-blue-400/20"
                      : "bg-white/20 dark:bg-gray-800/60 border-white/15 dark:border-gray-600/40 hover:bg-white/40 dark:hover:bg-gray-700/70 hover:shadow-lg"
                  } backdrop-blur-sm`}
                  onClick={() => setSelectedConversationId(conversation.id)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-100 leading-tight">
                          {getConversationPreview(conversation)}
                        </h4>
                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 font-medium">
                          {formatTimestamp(
                            conversation.updatedAt?.toString() || null
                          )}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteConversationMutation.mutate(conversation.id);
                        }}
                        disabled={deleteConversationMutation.isPending}
                        className="opacity-0 group-hover:opacity-100 transition-all duration-200 h-8 w-8 p-0 hover:bg-red-500/30 hover:text-red-600 dark:hover:text-red-400 hover:scale-110"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedConversationId ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-white/20 dark:border-gray-800/50 bg-white/40 dark:bg-gray-900/40 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-200">
                    SEBI Document Assistant
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Ask me about SEBI documents and regulations
                  </p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="max-w-4xl mx-auto space-y-4">
                {messagesLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-blue-400" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center p-8 text-gray-500 dark:text-gray-400">
                    <Bot className="h-12 w-12 mx-auto mb-4 opacity-30" />
                    <h4 className="font-medium mb-2">Start a conversation</h4>
                    <p className="text-sm">
                      Ask me anything about SEBI documents, regulations, or
                      compliance requirements.
                    </p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.role === "user"
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`flex items-start gap-3 max-w-[80%] ${
                          message.role === "user" ? "flex-row-reverse" : ""
                        }`}
                      >
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            message.role === "user"
                              ? "bg-gradient-to-r from-green-500 to-teal-600"
                              : "bg-gradient-to-r from-blue-500 to-purple-600"
                          }`}
                        >
                          {message.role === "user" ? (
                            <User className="h-4 w-4 text-white" />
                          ) : (
                            <Bot className="h-4 w-4 text-white" />
                          )}
                        </div>

                        <Card
                          className={`${
                            message.role === "user"
                              ? "bg-gradient-to-r from-green-500/10 to-teal-500/10 border-green-500/20 dark:border-green-400/30"
                              : "bg-white/40 dark:bg-gray-800/40 border-white/20 dark:border-gray-700/50"
                          } backdrop-blur-sm`}
                        >
                          <CardContent className="p-4">
                            {message.role === "assistant" ? (
                              <MarkdownRenderer content={message.content} />
                            ) : (
                              <div className="prose prose-sm dark:prose-invert max-w-none">
                                <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                                  {message.content}
                                </p>
                              </div>
                            )}
                            <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/20 dark:border-gray-700/50">
                              <Badge
                                variant="outline"
                                className="text-xs bg-white/20 dark:bg-gray-800/20"
                              >
                                {formatTimestamp(
                                  message.timestamp?.toString() || null
                                )}
                              </Badge>
                              {message.role === "assistant" &&
                                message.apiResponse && (
                                  <Badge
                                    variant={
                                      (message.apiResponse as any)?.error
                                        ? "destructive"
                                        : "default"
                                    }
                                    className="text-xs"
                                  >
                                    {(message.apiResponse as any)?.error
                                      ? "Fallback"
                                      : "AI Response"}
                                  </Badge>
                                )}
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="p-4 border-t border-white/20 dark:border-gray-800/50 bg-white/40 dark:bg-gray-900/40 backdrop-blur-sm">
              <div className="max-w-4xl mx-auto flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Ask me about SEBI documents..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  disabled={sendMessageMutation.isPending}
                  className="bg-white/50 dark:bg-gray-800/50 border-white/20 dark:border-gray-700/50 focus:bg-white/70 dark:focus:bg-gray-800/70"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || sendMessageMutation.isPending}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0"
                >
                  {sendMessageMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </>
        ) : (
          /* No Conversation Selected */
          <div className="flex-1 flex items-center justify-center bg-white/20 dark:bg-gray-900/20">
            <div className="text-center p-8 max-w-md">
              <div className="h-20 w-20 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-600/20 flex items-center justify-center">
                <MessageSquare className="h-10 w-10 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                Welcome to SEBI AI Assistant
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                Start a new conversation to get help with SEBI documents,
                regulations, and compliance requirements.
              </p>
              <Button
                onClick={handleCreateConversation}
                disabled={createConversationMutation.isPending}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
              >
                {createConversationMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Start New Chat
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

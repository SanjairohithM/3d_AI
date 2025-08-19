"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Brain, Code, Play, Download, ArrowLeft, MessageSquare, History, Settings, FileText, Share2, Trash2, Zap } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { ModelDownloadManager } from "@/components/model-download-manager"
import { ConversationInterface } from "@/components/conversation-interface"
import { useProject } from "@/lib/project-context"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

interface ConversationMessage {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface ChatSession {
  id: string
  name: string
  timestamp: Date
  messageCount: number
  lastMessage: string
}

export default function GeneratorPage() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedCode, setGeneratedCode] = useState<string | null>(null)
  const [generatedTitle, setGeneratedTitle] = useState<string | null>(null)
  const [codeDescription, setCodeDescription] = useState<string | null>(null)
  const [conversationMessages, setConversationMessages] = useState<ConversationMessage[]>([])
  const [activeTab, setActiveTab] = useState("chat")
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([])
  const { state, dispatch, getDownloadedModel } = useProject()
  const { toast } = useToast()
  const router = useRouter()

  // Redirect if no model selected
  useEffect(() => {
    if (!state.selectedModel) {
      router.push("/")
    }
  }, [state.selectedModel, router])

  // Load existing conversation if project exists
  useEffect(() => {
    if (state.currentProject?.conversation) {
      const messages = state.currentProject.conversation.map((msg: any) => ({
        role: msg.role,
        content: msg.content,
        timestamp: new Date(msg.timestamp),
      }))
      setConversationMessages(messages)

      // Set the latest generated code
      if (state.currentProject.code) {
        setGeneratedCode(state.currentProject.code)
        setGeneratedTitle(state.currentProject.name)
        setCodeDescription(`AI-generated 3D scene for ${state.currentProject.model.name}`)
      }
    }
  }, [state.currentProject])

  // Initialize chat sessions from localStorage
  useEffect(() => {
    const savedSessions = localStorage.getItem(`chat-sessions-${state.selectedModel?.uid}`)
    if (savedSessions) {
      try {
        const sessions = JSON.parse(savedSessions).map((s: any) => ({
          ...s,
          timestamp: new Date(s.timestamp)
        }))
        setChatSessions(sessions)
      } catch (error) {
        console.error("Failed to load chat sessions:", error)
      }
    }
  }, [state.selectedModel?.uid])

  // Save chat sessions to localStorage
  const saveChatSession = (messages: ConversationMessage[]) => {
    if (messages.length === 0 || !state.selectedModel) return

    const session: ChatSession = {
      id: `session-${Date.now()}`,
      name: `Chat Session ${new Date().toLocaleDateString()}`,
      timestamp: new Date(),
      messageCount: messages.length,
      lastMessage: messages[messages.length - 1].content.substring(0, 50) + "..."
    }

    const updatedSessions = [session, ...chatSessions].slice(0, 10) // Keep last 10 sessions
    setChatSessions(updatedSessions)
    
    localStorage.setItem(`chat-sessions-${state.selectedModel.uid}`, JSON.stringify(updatedSessions))
  }

  // Load chat session
  const loadChatSession = (sessionId: string) => {
    // This would load a specific session - for now, we'll just show a placeholder
    toast({
      title: "Session Loading",
      description: "Chat session loading feature coming soon!",
    })
  }

  // Clear all chat sessions
  const clearAllSessions = () => {
    if (confirm("Are you sure you want to clear all chat sessions? This action cannot be undone.")) {
      setChatSessions([])
      localStorage.removeItem(`chat-sessions-${state.selectedModel?.uid}`)
      toast({
        title: "Sessions Cleared",
        description: "All chat sessions have been cleared",
      })
    }
  }

  if (!state.selectedModel) {
    return null
  }

  const downloadedModel = getDownloadedModel(state.selectedModel.uid)
  const hasDownloadedModel = !!downloadedModel

  const handleSendMessage = async (message: string) => {
    setIsGenerating(true)

    // Add user message immediately
    const userMessage: ConversationMessage = {
      role: "user",
      content: message,
      timestamp: new Date(),
    }
    setConversationMessages((prev) => [...prev, userMessage])

    try {
      const response = await fetch("/api/animate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: message,
          modelName: state.selectedModel.name,
          modelId: state.selectedModel.uid,
          hasDownloadedModel,
          conversationHistory: conversationMessages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Add assistant message
        const assistantMessage: ConversationMessage = {
          role: "assistant",
          content: data.code,
          timestamp: new Date(),
        }
        setConversationMessages((prev) => [...prev, assistantMessage])

        setGeneratedCode(data.code)
        setGeneratedTitle(data.title)
        setCodeDescription(data.description)

        // Save chat session
        saveChatSession([...conversationMessages, userMessage, assistantMessage])

        // Create or update project
        if (!state.currentProject && state.selectedModel) {
          dispatch({
            type: "CREATE_PROJECT",
            payload: {
              model: state.selectedModel,
              name: data.title || `${state.selectedModel.name} Project`,
            },
          })
        }

        // Update project with new code and conversation
        const projectId = state.currentProject?.id || Date.now().toString()
        dispatch({
          type: "UPDATE_PROJECT",
          payload: {
            id: projectId,
            code: data.code,
            conversation: [...conversationMessages, userMessage, assistantMessage].map((msg) => ({
              ...msg,
              timestamp: new Date(),
            })),
          },
        })

        toast({
          title: "Component Generated!",
          description: `Updated: ${data.title}`,
        })
      } else {
        throw new Error(data.error || "Failed to generate code")
      }
    } catch (error) {
      console.error("Generation error:", error)
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" onClick={() => router.push("/")} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Search
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Brain className="h-8 w-8 text-primary" />
              AI Code Generator
            </h1>
            <p className="text-muted-foreground mt-1">
              Chat with DeepSeek AI to create and refine your React Three Fiber applications
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content - 3 columns */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="chat" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Chat
                </TabsTrigger>
                <TabsTrigger value="history" className="flex items-center gap-2">
                  <History className="h-4 w-4" />
                  History
                </TabsTrigger>
                <TabsTrigger value="settings" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Settings
                </TabsTrigger>
              </TabsList>

              <TabsContent value="chat" className="mt-6">
                <div className="h-[700px]">
                  <ConversationInterface
                    messages={conversationMessages}
                    onSendMessage={handleSendMessage}
                    isLoading={isGenerating}
                    modelName={state.selectedModel.name}
                  />
                </div>
              </TabsContent>

              <TabsContent value="history" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <History className="h-5 w-5" />
                      Chat History
                    </CardTitle>
                    <CardDescription>Your previous chat sessions with this model</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {chatSessions.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No chat sessions yet</p>
                        <p className="text-sm">Start chatting to see your history here</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {chatSessions.map((session) => (
                          <div
                            key={session.id}
                            className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                            onClick={() => loadChatSession(session.id)}
                          >
                            <div className="flex-1">
                              <div className="font-medium">{session.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {session.messageCount} messages • {session.lastMessage}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {session.timestamp.toLocaleString()}
                              </div>
                            </div>
                            <Button variant="ghost" size="sm">
                              <FileText className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        <div className="pt-2">
                          <Button
                            variant="outline"
                            onClick={clearAllSessions}
                            className="w-full"
                            size="sm"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Clear All Sessions
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="settings" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      Chat Settings
                    </CardTitle>
                    <CardDescription>Customize your AI chat experience</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">AI Personality</label>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" className="justify-start">
                          <Brain className="h-4 w-4 mr-2" />
                          Creative
                        </Button>
                        <Button variant="outline" size="sm" className="justify-start">
                          <Code className="h-4 w-4 mr-2" />
                          Technical
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Code Style</label>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" className="justify-start">
                          <FileText className="h-4 w-4 mr-2" />
                          Verbose
                        </Button>
                        <Button variant="outline" size="sm" className="justify-start">
                          <Zap className="h-4 w-4 mr-2" />
                          Concise
                        </Button>
                      </div>
                    </div>
                    <div className="pt-2">
                      <Button variant="outline" className="w-full" size="sm">
                        <Share2 className="h-4 w-4 mr-2" />
                        Export Settings
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar - 1 column */}
          <div className="space-y-6">
            {/* Selected Model Info */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <img
                    src={state.selectedModel.thumbnails.images[0]?.url || "/placeholder.svg"}
                    alt={state.selectedModel.name}
                    className="w-12 h-12 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <CardTitle className="text-lg">{state.selectedModel.name}</CardTitle>
                    <CardDescription>by {state.selectedModel.user.displayName}</CardDescription>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {state.selectedModel.viewCount} views
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {state.selectedModel.likeCount} likes
                      </Badge>
                      {hasDownloadedModel && (
                        <Badge variant="default" className="bg-green-500 text-xs">
                          Downloaded
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Model Download Manager */}
            <ModelDownloadManager modelId={state.selectedModel.uid} />

            {/* Generated Code Actions */}
            {generatedCode && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code className="h-5 w-5 text-blue-500" />
                    Latest Generation
                  </CardTitle>
                  <CardDescription>{codeDescription}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm text-muted-foreground">
                    <strong>Component:</strong> {generatedTitle}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <strong>Conversations:</strong> {Math.floor(conversationMessages.length / 2)} exchanges
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        const params = new URLSearchParams({
                          modelId: state.selectedModel!.uid,
                          modelName: state.selectedModel!.name,
                          code: encodeURIComponent(generatedCode),
                          prompt: encodeURIComponent(
                            conversationMessages.filter((m) => m.role === "user").pop()?.content || "",
                          ),
                          description: encodeURIComponent(codeDescription || ""),
                        })
                        window.open(`/sandbox?${params.toString()}`, "_blank")
                      }}
                      className="flex-1"
                      size="sm"
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Sandbox
                    </Button>
                    <Button variant="outline" size="sm" className="px-3 bg-transparent">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Enhanced Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">💡 Enhanced Chat Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>• Use the <strong>Advanced</strong> mode for more creative suggestions</p>
                <p>• Export conversations to save your work</p>
                <p>• Switch between tabs to manage your chat experience</p>
                <p>• Try specific scene types for better results</p>
                <p>• Use the history tab to review past sessions</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

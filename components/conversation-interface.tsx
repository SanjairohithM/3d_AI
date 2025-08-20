"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { 
  Brain,
  User,
  Send,
  Loader2,
  Copy,
  Check,
  Sparkles,
  MessageCircle,
  RotateCcw,
  Zap,
  Palette,
  Cpu,
  Eye,
  Save,
  Download,
  Upload,
  Trash2,
  History,
  Lightbulb,
  Settings,
  BookOpen,
  Code2,
  Camera,
  Music,
  Globe,
  Star,
  Heart,
  Target,
  Layers,
  Box,
  Car,
  Trees,
  Building,
  Mountain,
  Sun,
  Moon,
  Cloud,
  Flame,
  Droplets,
  Leaf
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ConversationMessage {
  role: "user" | "assistant"
  content: string
  timestamp: Date
  isCode?: boolean
  sessionId?: string
}

interface ConversationInterfaceProps {
  messages: ConversationMessage[]
  onSendMessage: (message: string) => Promise<void>
  isLoading: boolean
  modelName: string
  onSaveConversation?: (messages: ConversationMessage[]) => void
  onLoadConversation?: () => void
}

export function ConversationInterface({ 
  messages, 
  onSendMessage, 
  isLoading, 
  modelName,
  onSaveConversation,
  onLoadConversation 
}: ConversationInterfaceProps) {
  const [input, setInput] = useState("")
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const [showAdvancedSuggestions, setShowAdvancedSuggestions] = useState(false)
  const [currentSessionId, setCurrentSessionId] = useState<string>(`session-${Date.now()}`)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { toast } = useToast()

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages])

  // Generate new session ID when starting fresh
  useEffect(() => {
    if (messages.length === 0) {
      setCurrentSessionId(`session-${Date.now()}`)
    }
  }, [messages.length])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const message = input.trim()
    setInput("")

    try {
      await onSendMessage(message)
    } catch (error) {
      console.error("Send message error:", error)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleCopy = async (content: string, index: number) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
      toast({
        title: "Copied to clipboard",
        description: "Code has been copied to your clipboard",
      })
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      })
    }
  }

  const handleExportConversation = () => {
    const conversationData = {
      modelName,
      sessionId: currentSessionId,
      timestamp: new Date().toISOString(),
      messages: messages.map(msg => ({
        ...msg,
        timestamp: msg.timestamp.toISOString()
      }))
    }
    
    const blob = new Blob([JSON.stringify(conversationData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `conversation-${modelName}-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    toast({
      title: "Conversation Exported",
      description: "Your chat history has been saved as a JSON file",
    })
  }

  const handleClearConversation = () => {
    if (messages.length > 0) {
      if (confirm("Are you sure you want to clear this conversation? This action cannot be undone.")) {
        setCurrentSessionId(`session-${Date.now()}`)
        // Note: You might want to add a prop to handle clearing messages from parent
        toast({
          title: "Conversation Cleared",
          description: "Starting a new conversation session",
        })
      }
    }
  }

  const basicQuickSuggestions = [
    { icon: Zap, text: "Make it faster", prompt: "Make the animation faster and more dynamic" },
    { icon: Palette, text: "Change colors", prompt: "Change the colors to a vibrant rainbow palette" },
    { icon: Cpu, text: "Add physics", prompt: "Add realistic physics and bouncing effects" },
    { icon: Eye, text: "Better lighting", prompt: "Improve the lighting with dramatic shadows and reflections" },
    { icon: RotateCcw, text: "Reverse motion", prompt: "Reverse the direction of the animation" },
    { icon: Sparkles, text: "Add particles", prompt: "Add particle effects and glowing elements" },
  ]

  const advancedSuggestions = [
    // Scene Types
    { icon: Box, text: "Abstract Scene", prompt: "Create an abstract geometric scene with floating shapes" },
    { icon: Car, text: "Vehicle Scene", prompt: "Create a scene with animated vehicles and traffic" },
    { icon: Trees, text: "Nature Scene", prompt: "Create a natural environment with trees, water, and wildlife" },
    { icon: Building, text: "City Scene", prompt: "Create an urban cityscape with buildings and streets" },
    { icon: Mountain, text: "Landscape", prompt: "Create a mountainous landscape with terrain and sky" },
    
    // Effects
    { icon: Sun, text: "Day Scene", prompt: "Set the scene during daytime with bright sunlight" },
    { icon: Moon, text: "Night Scene", prompt: "Create a nighttime scene with moonlight and stars" },
    { icon: Cloud, text: "Weather Effects", prompt: "Add weather effects like rain, snow, or fog" },
    { icon: Flame, text: "Fire Effects", prompt: "Add fire, smoke, and heat distortion effects" },
    { icon: Droplets, text: "Water Effects", prompt: "Add water, waves, and liquid animations" },
    
    // Interactions
    { icon: Target, text: "Interactive", prompt: "Make the scene interactive with mouse and keyboard controls" },
    { icon: Layers, text: "Multi-layered", prompt: "Create depth with multiple layers and parallax effects" },
    { icon: Camera, text: "Camera Movement", prompt: "Add smooth camera movements and transitions" },
    { icon: Music, text: "Audio Reactive", prompt: "Make the scene react to audio or music input" },
    { icon: Globe, text: "World Scale", prompt: "Create a scene that represents the entire world or universe" },
    
    // Styling
    { icon: Star, text: "Sci-fi Style", prompt: "Apply a futuristic sci-fi aesthetic to the scene" },
    { icon: Heart, text: "Romantic Style", prompt: "Create a romantic, dreamy atmosphere" },
    { icon: Leaf, text: "Organic Style", prompt: "Use organic, flowing shapes and natural forms" },
    { icon: Code2, text: "Digital Style", prompt: "Apply a digital, tech-inspired aesthetic" },
    { icon: BookOpen, text: "Storybook Style", prompt: "Create a whimsical, storybook-like scene" },
  ]

  const handleSuggestion = (prompt: string) => {
    setInput(prompt)
    textareaRef.current?.focus()
  }

  const getSessionStats = () => {
    const userMessages = messages.filter(m => m.role === 'user').length
    const aiMessages = messages.filter(m => m.role === 'assistant').length
    const codeGenerations = messages.filter(m => m.role === 'assistant' && m.content.includes('```')).length
    
    return { userMessages, aiMessages, codeGenerations }
  }

  const stats = getSessionStats()

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-primary" />
              AI Chat Assistant
            </CardTitle>
            <CardDescription>
              Chat with DeepSeek AI to create and refine your {modelName} scene
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <>
                <Badge variant="secondary" className="text-xs">
                  {stats.userMessages} messages
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {stats.codeGenerations} generations
                </Badge>
              </>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAdvancedSuggestions(!showAdvancedSuggestions)}
              className="h-8 px-2"
            >
              <Lightbulb className="h-3 w-3 mr-1" />
              {showAdvancedSuggestions ? "Basic" : "Advanced"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-4 p-0">
        {/* Messages */}
        <ScrollArea className="flex-1 px-6" ref={scrollAreaRef}>
          <div className="space-y-4 pb-4">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-2">Start a conversation to generate your 3D scene</p>
                <p className="text-xs text-muted-foreground">Session ID: {currentSessionId}</p>
              </div>
            ) : (
              <>
                {/* Session Header */}
                <div className="text-center py-2">
                  <Badge variant="outline" className="text-xs">
                    <History className="h-3 w-3 mr-1" />
                    Session: {currentSessionId}
                  </Badge>
                </div>
                
                {messages.map((message, index) => (
                  <div key={index} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                    {message.role === "assistant" && (
                      <Avatar className="w-8 h-8 bg-primary">
                        <AvatarFallback>
                          <Brain className="h-4 w-4 text-primary-foreground" />
                        </AvatarFallback>
                      </Avatar>
                    )}

                    <div className={`max-w-[80%] ${message.role === "user" ? "order-first" : ""}`}>
                      <div
                        className={`rounded-lg p-3 ${
                          message.role === "user" ? "bg-primary text-primary-foreground ml-auto" : "bg-muted"
                        }`}
                      >
                        {message.role === "assistant" && message.content.includes("```") ? (
                          <div className="space-y-2">
                            <p className="text-sm font-medium">Generated React Three Fiber Component:</p>
                            <div className="bg-gray-900 rounded p-3 overflow-x-auto">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-gray-400">TypeScript React Component</span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleCopy(message.content, index)}
                                  className="h-6 px-2"
                                >
                                  {copiedIndex === index ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                                </Button>
                              </div>
                              <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap">
                                {message.content.match(/```(?:tsx|typescript|jsx|javascript)?\n([\s\S]*?)\n```/)?.[1] ||
                                  message.content}
                              </pre>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 px-1">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>

                    {message.role === "user" && (
                      <Avatar className="w-8 h-8 bg-secondary">
                        <AvatarFallback>
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}
              </>
            )}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <Avatar className="w-8 h-8 bg-primary">
                  <AvatarFallback>
                    <Brain className="h-4 w-4 text-primary-foreground" />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-lg p-3 max-w-[80%]">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">DeepSeek AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <Separator />

        {/* Quick Suggestions */}
        {messages.length > 0 && (
          <div className="px-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium">Quick suggestions:</p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportConversation}
                  className="h-6 px-2 text-xs"
                >
                  <Download className="h-3 w-3 mr-1" />
                  Export
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearConversation}
                  className="h-6 px-2 text-xs"
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Clear
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(showAdvancedSuggestions ? advancedSuggestions : basicQuickSuggestions).map((suggestion, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleSuggestion(suggestion.prompt)}
                  className="flex items-center gap-1 text-xs h-8"
                  disabled={isLoading}
                >
                  <suggestion.icon className="h-3 w-3" />
                  {suggestion.text}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="px-6 pb-6">
          <div className="flex gap-2">
            <Textarea
              ref={textareaRef}
              placeholder={
                messages.length === 0
                  ? "Describe your 3D scene... (e.g., 'Create a spinning cube with rainbow colors')"
                  : "Ask for changes or improvements..."
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              rows={2}
              className="resize-none"
              disabled={isLoading}
            />
            <Button onClick={handleSend} disabled={!input.trim() || isLoading} size="sm" className="px-3 self-end">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
          <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground">
            <span>Press Enter to send, Shift+Enter for new line</span>
            <span className={`${input.length > 400 ? 'text-orange-500' : ''} ${input.length > 450 ? 'text-red-500' : ''}`}>
              {input.length}/500
            </span>
          </div>
          
          {/* Character count warning */}
          {input.length > 450 && (
            <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700">
              ⚠️ Message is getting long. Consider breaking it into smaller requests for better results.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

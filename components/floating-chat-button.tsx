"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { 
  MessageCircle, 
  X, 
  Send, 
  Loader2, 
  Brain, 
  Sparkles,
  Zap,
  Palette,
  Cpu,
  Eye,
  RotateCcw
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface FloatingChatButtonProps {
  modelName?: string
  modelId?: string
  hasDownloadedModel?: boolean
}

export function FloatingChatButton({ modelName, modelId, hasDownloadedModel }: FloatingChatButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [conversation, setConversation] = useState<Array<{ role: 'user' | 'assistant', content: string }>>([])
  const { toast } = useToast()

  const quickPrompts = [
    { icon: Zap, text: "Faster", prompt: "Make the animation faster and more dynamic" },
    { icon: Palette, text: "Colors", prompt: "Change the colors to a vibrant rainbow palette" },
    { icon: Cpu, text: "Physics", prompt: "Add realistic physics and bouncing effects" },
    { icon: Eye, text: "Lighting", prompt: "Improve the lighting with dramatic shadows" },
    { icon: RotateCcw, text: "Reverse", prompt: "Reverse the direction of the animation" },
    { icon: Sparkles, text: "Particles", prompt: "Add particle effects and glowing elements" },
  ]

  const handleSend = async () => {
    if (!input.trim() || isGenerating) return

    const userMessage = input.trim()
    setInput("")
    
    // Add user message
    setConversation(prev => [...prev, { role: 'user', content: userMessage }])
    setIsGenerating(true)

    try {
      const response = await fetch("/api/animate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: userMessage,
          modelName: modelName || "3D Model",
          modelId: modelId || "unknown",
          hasDownloadedModel: hasDownloadedModel || false,
          conversationHistory: conversation,
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Add AI response
        setConversation(prev => [...prev, { role: 'assistant', content: data.code }])
        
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

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <>
      {/* Floating Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 z-50"
        size="lg"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[500px] bg-background border rounded-lg shadow-2xl z-50">
          <Card className="h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" />
                  Quick AI Chat
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="h-6 w-6 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              {modelName && (
                <Badge variant="secondary" className="text-xs w-fit">
                  {modelName}
                </Badge>
              )}
            </CardHeader>
            
            <CardContent className="p-0 flex flex-col h-full">
              {/* Quick Prompts */}
              <div className="px-4 pb-3">
                <p className="text-sm font-medium mb-2">Quick suggestions:</p>
                <div className="grid grid-cols-3 gap-2">
                  {quickPrompts.map((prompt, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickPrompt(prompt.prompt)}
                      className="flex items-center gap-1 text-xs h-7"
                      disabled={isGenerating}
                    >
                      <prompt.icon className="h-3 w-3" />
                      {prompt.text}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Conversation */}
              <div className="flex-1 px-4 overflow-y-auto space-y-3 max-h-48">
                {conversation.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-2 text-sm ${
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      {msg.role === 'assistant' && msg.content.includes('```') ? (
                        <div className="text-xs">
                          <div className="font-medium mb-1">Generated Component:</div>
                          <div className="bg-gray-900 rounded p-2 text-green-400 font-mono">
                            {msg.content.match(/```(?:tsx|typescript|jsx|javascript)?\n([\s\S]*?)\n```/)?.[1]?.substring(0, 100) + "..." || msg.content.substring(0, 100) + "..."}
                          </div>
                        </div>
                      ) : (
                        <div className="whitespace-pre-wrap">
                          {msg.content.length > 100 ? msg.content.substring(0, 100) + "..." : msg.content}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                {isGenerating && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-lg p-2 max-w-[80%]">
                      <div className="flex items-center gap-2 text-sm">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>AI is thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Ask for changes or improvements..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    rows={2}
                    className="resize-none text-sm"
                    disabled={isGenerating}
                  />
                  <Button 
                    onClick={handleSend} 
                    disabled={!input.trim() || isGenerating} 
                    size="sm" 
                    className="px-3 self-end"
                  >
                    {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground mt-2 text-center">
                  Press Enter to send
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}

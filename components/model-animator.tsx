"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Loader2, Brain, Code, Play, MessageCircle, Download } from "lucide-react"
import { ModelViewer } from "@/components/model-viewer"
import { useToast } from "@/hooks/use-toast"

interface SketchfabModel {
  uid: string
  name: string
  description: string
  thumbnails: {
    images: Array<{
      url: string
      width: number
      height: number
    }>
  }
  user: {
    displayName: string
  }
  viewCount: number
  likeCount: number
  downloadUrl?: string
}

interface ModelAnimatorProps {
  model: SketchfabModel
  onBack: () => void
}

interface ConversationMessage {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export function ModelAnimator({ model, onBack }: ModelAnimatorProps) {
  const [animationPrompt, setAnimationPrompt] = useState("")
  const [isAnimating, setIsAnimating] = useState(false)
  const [currentAnimation, setCurrentAnimation] = useState<string | null>(null)
  const [generatedCode, setGeneratedCode] = useState<string | null>(null)
  const [codeDescription, setCodeDescription] = useState<string | null>(null)
  const [conversationHistory, setConversationHistory] = useState<ConversationMessage[]>([])
  const { toast } = useToast()
  const [isDownloading, setIsDownloading] = useState(false)

  const handleAnimate = async () => {
    if (!animationPrompt.trim()) {
      toast({
        title: "Please enter an animation prompt",
        description: "Describe how you want the model to move or pose",
        variant: "destructive",
      })
      return
    }

    setIsAnimating(true)
    setCurrentAnimation(animationPrompt)

    const newUserMessage: ConversationMessage = {
      role: "user",
      content: animationPrompt,
      timestamp: new Date(),
    }

    try {
      const response = await fetch("/api/animate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: animationPrompt,
          modelName: model.name,
          conversationHistory: conversationHistory.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
        }),
      })

      const data = await response.json()

      if (data.success) {
        setGeneratedCode(data.code)
        setCodeDescription(data.description)

        const assistantMessage: ConversationMessage = {
          role: "assistant",
          content: data.code,
          timestamp: new Date(),
        }

        setConversationHistory((prev) => [...prev, newUserMessage, assistantMessage])

        toast({
          title: "Complete Component Generated!",
          description: `DeepSeek created a full React Three Fiber component for: ${animationPrompt}`,
        })
      } else {
        throw new Error(data.error || "Failed to generate animation code")
      }
    } catch (error) {
      console.error("Animation error:", error)
      toast({
        title: "Animation Error",
        description: "Failed to generate AI animation code. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsAnimating(false)
      setAnimationPrompt("")
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAnimate()
    }
  }

  const predefinedAnimations = [
    "Create a spinning cube with rainbow colors",
    "Make the model bounce with elastic physics",
    "Add orbital camera movement around the model",
    "Create a pulsing glow effect with particles",
    "Make the model float and rotate slowly",
    "Add dramatic lighting changes over time",
    "Create a figure-8 movement pattern",
    "Add morphing geometry animations",
  ]

  const handlePredefinedAnimation = (animation: string) => {
    setAnimationPrompt(animation)
  }

  const followUpSuggestions = [
    "Make it faster",
    "Add more colors",
    "Change the lighting",
    "Make it smoother",
    "Add particle effects",
    "Reverse the direction",
  ]

  const handleDownloadProject = async () => {
    if (!generatedCode) {
      toast({
        title: "No code to download",
        description: "Generate a component first before downloading",
        variant: "destructive",
      })
      return
    }

    setIsDownloading(true)

    try {
      const response = await fetch("/api/download-project", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          modelId: model.uid,
          modelName: model.name,
          generatedCode,
          codeDescription,
          currentAnimation,
          modelThumbnail: model.thumbnails.images[0]?.url,
          modelAuthor: model.user.displayName,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to create download package")
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${model.name.replace(/[^a-zA-Z0-9]/g, "-")}-3d-project.zip`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: "Project Downloaded!",
        description: "Complete project structure with GLB model and React components",
      })
    } catch (error) {
      console.error("Download error:", error)
      toast({
        title: "Download Failed",
        description: "Failed to create project package. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" onClick={onBack} className="flex items-center gap-2 bg-transparent">
            <ArrowLeft className="h-4 w-4" />
            Back to Search
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <Brain className="h-8 w-8 text-purple-600" />
              AI Complete File Generator
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              DeepSeek AI generates complete React Three Fiber component files with follow-up conversations
            </p>
          </div>
        </div>

        {/* Selected Model Info */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center gap-4">
              <img
                src={model.thumbnails.images[0]?.url || "/placeholder.svg"}
                alt={model.name}
                className="w-16 h-16 object-cover rounded-lg"
              />
              <div>
                <CardTitle className="text-xl">{model.name}</CardTitle>
                <CardDescription className="text-base">by {model.user.displayName}</CardDescription>
                <div className="flex gap-2 mt-2">
                  <Badge variant="secondary">{model.viewCount} views</Badge>
                  <Badge variant="secondary">{model.likeCount} likes</Badge>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Animation Controls */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-purple-600" />
                  AI Component Generator
                </CardTitle>
                <CardDescription>
                  Describe your 3D scene - DeepSeek AI will generate a complete React Three Fiber component file
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., Create a spinning cube with particles, Add orbital camera movement..."
                      value={animationPrompt}
                      onChange={(e) => setAnimationPrompt(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="flex-1"
                    />
                    <Button onClick={handleAnimate} disabled={isAnimating}>
                      {isAnimating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Code className="h-4 w-4" />}
                      Generate
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {predefinedAnimations.slice(0, 4).map((animation, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => handlePredefinedAnimation(animation)}
                        className="text-xs"
                      >
                        {animation.split(" ").slice(0, 4).join(" ")}...
                      </Button>
                    ))}
                  </div>

                  {conversationHistory.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                        <MessageCircle className="h-4 w-4" />
                        Follow-up questions:
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {followUpSuggestions.map((suggestion, index) => (
                          <Button
                            key={index}
                            variant="ghost"
                            size="sm"
                            onClick={() => setAnimationPrompt(suggestion)}
                            className="text-xs border border-dashed"
                          >
                            {suggestion}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentAnimation && (
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <p className="text-sm text-green-800 dark:text-green-200">
                        <strong>Latest Prompt:</strong> {currentAnimation}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {generatedCode && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code className="h-5 w-5 text-blue-600" />
                    Complete React Three Fiber Component
                  </CardTitle>
                  <CardDescription>{codeDescription}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto max-h-96 overflow-y-auto">
                      <pre className="text-sm text-green-400 font-mono">
                        <code>{generatedCode}</code>
                      </pre>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Play className="h-4 w-4" />
                      Complete component file ready for execution
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          const params = new URLSearchParams({
                            modelId: model.uid,
                            modelName: model.name,
                            code: encodeURIComponent(generatedCode),
                            prompt: encodeURIComponent(currentAnimation || ""),
                            description: encodeURIComponent(codeDescription || ""),
                          })
                          window.open(`/sandbox?${params.toString()}`, "_blank")
                        }}
                        className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                        size="lg"
                      >
                        <Play className="h-5 w-5 mr-2" />
                        View in Sandbox
                      </Button>
                      <Button
                        onClick={handleDownloadProject}
                        disabled={isDownloading}
                        variant="outline"
                        size="lg"
                        className="px-4 bg-transparent"
                      >
                        {isDownloading ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <Download className="h-5 w-5" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {conversationHistory.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageCircle className="h-5 w-5 text-green-600" />
                    Conversation History ({conversationHistory.length / 2} exchanges)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {conversationHistory
                      .filter((msg) => msg.role === "user")
                      .map((msg, index) => (
                        <div
                          key={index}
                          className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded border-l-4 border-blue-400"
                        >
                          <p className="text-sm text-blue-800 dark:text-blue-200">
                            <strong>You:</strong> {msg.content}
                          </p>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {isAnimating && (
              <Card>
                <CardContent className="py-8">
                  <div className="flex items-center justify-center">
                    <Brain className="h-8 w-8 animate-pulse text-purple-600 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        DeepSeek AI Generating Complete File...
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Creating full React Three Fiber component for "{animationPrompt}"
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* 3D Model Viewer */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Live Component Preview</CardTitle>
                <CardDescription>Watch the complete generated component execute in real-time</CardDescription>
              </CardHeader>
              <CardContent>
                <ModelViewer modelId={model.uid} animationCode={generatedCode} />
                {currentAnimation && (
                  <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-blue-800 dark:text-blue-200 text-center">
                      🚀 Executing complete AI-generated component: <strong>{currentAnimation}</strong>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

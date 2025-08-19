"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CuboidIcon as Cube, ArrowRight, Sparkles, Eye, Heart, MessageCircle, Calendar, Tag } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { ModelSearch } from "@/components/model-search"
import { ModelDownloadManager } from "@/components/model-download-manager"
import { useProject } from "@/lib/project-context"
import { useRouter } from "next/navigation"

export default function Home() {
  const { state } = useProject()
  const router = useRouter()

  const proceedToGenerator = () => {
    if (state.selectedModel) {
      router.push("/generator")
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <Cube className="h-7 w-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-4xl font-bold">3D AI Studio</h1>
              <p className="text-muted-foreground">Search • Download • Generate • Create</p>
            </div>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Search Sketchfab's vast collection of 3D models, download GLB files, and generate complete React Three Fiber
            applications using AI
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Search Interface - Takes 2 columns */}
          <div className="lg:col-span-2">
            <ModelSearch />
          </div>

          {/* Selected Model Preview - Takes 1 column */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <Cube className="h-6 w-6" />
              Selected Model
            </h2>

            {state.selectedModel ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{state.selectedModel.name}</CardTitle>
                  <CardDescription className="flex items-center gap-2">
                    {state.selectedModel.user.avatar && (
                      <img
                        src={state.selectedModel.user.avatar || "/placeholder.svg"}
                        alt={state.selectedModel.user.displayName}
                        className="w-4 h-4 rounded-full"
                      />
                    )}
                    by {state.selectedModel.user.displayName}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <img
                    src={state.selectedModel.thumbnails.images[0]?.url || "/placeholder.svg"}
                    alt={state.selectedModel.name}
                    className="w-full h-48 object-cover rounded-lg"
                  />

                  {/* Model Stats */}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {state.selectedModel.viewCount.toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      {state.selectedModel.likeCount.toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle className="h-3 w-3" />
                      {state.selectedModel.commentCount?.toLocaleString() || 0}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {state.selectedModel.publishedAt
                        ? new Date(state.selectedModel.publishedAt).toLocaleDateString()
                        : "N/A"}
                    </div>
                  </div>

                  {/* Technical Details */}
                  {((state.selectedModel.faceCount && state.selectedModel.faceCount > 0) ||
                    (state.selectedModel.vertexCount && state.selectedModel.vertexCount > 0)) && (
                    <div className="text-xs text-muted-foreground space-y-1">
                      {state.selectedModel.faceCount && state.selectedModel.faceCount > 0 && (
                        <div>Faces: {state.selectedModel.faceCount.toLocaleString()}</div>
                      )}
                      {state.selectedModel.vertexCount && state.selectedModel.vertexCount > 0 && (
                        <div>Vertices: {state.selectedModel.vertexCount.toLocaleString()}</div>
                      )}
                    </div>
                  )}

                  {/* Tags */}
                  {state.selectedModel.tags && state.selectedModel.tags.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1 text-sm font-medium">
                        <Tag className="h-3 w-3" />
                        Tags
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {state.selectedModel.tags.slice(0, 6).map((tag: any) => (
                          <Badge key={tag.slug} variant="outline" className="text-xs">
                            {tag.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="text-sm text-muted-foreground line-clamp-3">{state.selectedModel.description}</p>

                  <Button onClick={proceedToGenerator} className="w-full flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    Generate AI Application
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Cube className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Select a model from the search results to preview it</p>
                </CardContent>
              </Card>
            )}

            {/* Model Download Manager */}
            {state.selectedModel && <ModelDownloadManager modelId={state.selectedModel.uid} />}
          </div>
        </div>
      </div>
    </div>
  )
}

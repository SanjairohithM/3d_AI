"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Search, Filter, Grid, List } from "lucide-react"
import { useProject } from "@/lib/project-context"
import { useToast } from "@/hooks/use-toast"

interface SearchFilters {
  category: string
  sortBy: string
  animated: boolean
  viewMode: "grid" | "list"
}

export function ModelSearch() {
  const [prompt, setPrompt] = useState("")
  const [filters, setFilters] = useState<SearchFilters>({
    category: "all",
    sortBy: "-likeCount",
    animated: false,
    viewMode: "grid",
  })
  const [currentPage, setCurrentPage] = useState(1)
  const { state, dispatch } = useProject()
  const { toast } = useToast()

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "animals-pets", label: "Animals & Pets" },
    { value: "architecture", label: "Architecture" },
    { value: "art-abstract", label: "Art & Abstract" },
    { value: "cars-vehicles", label: "Cars & Vehicles" },
    { value: "characters-creatures", label: "Characters & Creatures" },
    { value: "cultural-heritage-history", label: "Cultural Heritage" },
    { value: "electronics-gadgets", label: "Electronics & Gadgets" },
    { value: "fashion-style", label: "Fashion & Style" },
    { value: "food-drink", label: "Food & Drink" },
    { value: "furniture-home", label: "Furniture & Home" },
    { value: "music", label: "Music" },
    { value: "nature-plants", label: "Nature & Plants" },
    { value: "people", label: "People" },
    { value: "places-travel", label: "Places & Travel" },
    { value: "science-technology", label: "Science & Technology" },
    { value: "sports-fitness", label: "Sports & Fitness" },
    { value: "weapons-military", label: "Weapons & Military" },
  ]

  const sortOptions = [
    { value: "-likeCount", label: "Most Liked" },
    { value: "-viewCount", label: "Most Viewed" },
    { value: "-publishedAt", label: "Newest" },
    { value: "publishedAt", label: "Oldest" },
    { value: "name", label: "Name A-Z" },
    { value: "-name", label: "Name Z-A" },
  ]

  const searchModels = async (page = 1) => {
    if (!prompt.trim()) {
      toast({
        title: "Please enter a search prompt",
        description: "Describe what kind of 3D model you're looking for",
        variant: "destructive",
      })
      return
    }

    dispatch({ type: "SET_LOADING", payload: true })
    try {
      const params = new URLSearchParams({
        q: prompt,
        page: page.toString(),
        sort: filters.sortBy,
        category: filters.category,
        animated: filters.animated.toString(),
      })

      const response = await fetch(`/api/search-models?${params}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to search models")
      }

      dispatch({ type: "SET_SEARCH_RESULTS", payload: data.results || [] })
      dispatch({ type: "SET_SELECTED_MODEL", payload: null })
      setCurrentPage(page)

      if (data.results?.length === 0) {
        toast({
          title: "No models found",
          description: "Try a different search term or adjust your filters",
        })
      }
    } catch (error) {
      console.error("Search error:", error)
      toast({
        title: "Search failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      })
    } finally {
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      searchModels(1)
    }
  }

  const selectModel = (model: any) => {
    dispatch({ type: "SET_SELECTED_MODEL", payload: model })
  }

  return (
    <div className="space-y-6">
      {/* Search Interface */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search 3D Models
          </CardTitle>
          <CardDescription>Search Sketchfab's collection of downloadable 3D models</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Enter your search prompt..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
            />
            <Button onClick={() => searchModels(1)} disabled={state.isLoading}>
              {state.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Search
            </Button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <span className="text-sm font-medium">Filters:</span>
            </div>

            <Select value={filters.category} onValueChange={(value) => setFilters({ ...filters, category: value })}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.sortBy} onValueChange={(value) => setFilters({ ...filters, sortBy: value })}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="animated"
                checked={filters.animated}
                onCheckedChange={(checked) => setFilters({ ...filters, animated: checked as boolean })}
              />
              <label htmlFor="animated" className="text-sm">
                Animated only
              </label>
            </div>

            <div className="flex items-center gap-1 ml-auto">
              <Button
                variant={filters.viewMode === "grid" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setFilters({ ...filters, viewMode: "grid" })}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={filters.viewMode === "list" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setFilters({ ...filters, viewMode: "list" })}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">
            Search Results {state.searchResults.length > 0 && `(${state.searchResults.length})`}
          </h3>
        </div>

        {state.isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Searching models...</span>
          </div>
        ) : state.searchResults.length > 0 ? (
          <div
            className={
              filters.viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-4"
            }
          >
            {state.searchResults.map((model: any) => (
              <Card
                key={model.uid}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  state.selectedModel?.uid === model.uid ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => selectModel(model)}
              >
                <CardContent className="p-4">
                  {filters.viewMode === "grid" ? (
                    <div className="space-y-3">
                      <img
                        src={model.thumbnails.images[0]?.url || "/placeholder.svg"}
                        alt={model.name}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <div>
                        <h4 className="font-semibold text-sm truncate">{model.name}</h4>
                        <p className="text-xs text-muted-foreground">by {model.user.displayName}</p>
                        <div className="flex gap-1 mt-2 flex-wrap">
                          <Badge variant="secondary" className="text-xs">
                            {model.viewCount} views
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {model.likeCount} likes
                          </Badge>
                          {model.isAnimated && (
                            <Badge variant="outline" className="text-xs">
                              Animated
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-4">
                      <img
                        src={model.thumbnails.images[0]?.url || "/placeholder.svg"}
                        alt={model.name}
                        className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm truncate">{model.name}</h4>
                        <p className="text-xs text-muted-foreground mb-1">by {model.user.displayName}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{model.description}</p>
                        <div className="flex gap-1 flex-wrap">
                          <Badge variant="secondary" className="text-xs">
                            {model.viewCount} views
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {model.likeCount} likes
                          </Badge>
                          {model.isAnimated && (
                            <Badge variant="outline" className="text-xs">
                              Animated
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No models found. Try searching for something!</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

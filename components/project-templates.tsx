"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FolderOpen, FileCode, ShoppingCart, Zap, Download, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ProjectTemplate {
  id: string
  name: string
  description: string
  category: string
  files: { [filePath: string]: string }
}

interface ProjectTemplatesProps {
  onSelectTemplate: (template: ProjectTemplate) => void
  onClose: () => void
}

export function ProjectTemplates({ onSelectTemplate, onClose }: ProjectTemplatesProps) {
  const [templates, setTemplates] = useState<ProjectTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTemplate, setSelectedTemplate] = useState<ProjectTemplate | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    fetchTemplates()
  }, [])

  const fetchTemplates = async () => {
    try {
      const response = await fetch("/api/project-templates")
      if (response.ok) {
        const data = await response.json()
        setTemplates(data.templates)
      }
    } catch (error) {
      console.error("Failed to fetch templates:", error)
      toast({
        title: "Failed to load templates",
        description: "Please try again later",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Full Stack":
        return <FolderOpen className="h-5 w-5 text-blue-500" />
      case "Component":
        return <FileCode className="h-5 w-5 text-green-500" />
      case "E-commerce":
        return <ShoppingCart className="h-5 w-5 text-purple-500" />
      default:
        return <Zap className="h-5 w-5 text-orange-500" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Full Stack":
        return "bg-blue-100 text-blue-800"
      case "Component":
        return "bg-green-100 text-green-800"
      case "E-commerce":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleTemplateSelect = (template: ProjectTemplate) => {
    setSelectedTemplate(template)
  }

  const handleUseTemplate = () => {
    if (selectedTemplate) {
      onSelectTemplate(selectedTemplate)
      onClose()
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Project Templates</h2>
          <p className="text-muted-foreground">
            Choose from pre-built project templates to get started quickly
          </p>
        </div>
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="full-stack">Full Stack</TabsTrigger>
          <TabsTrigger value="component">Component</TabsTrigger>
          <TabsTrigger value="ecommerce">E-commerce</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onSelect={handleTemplateSelect}
                isSelected={selectedTemplate?.id === template.id}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="full-stack" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates
              .filter((t) => t.category === "Full Stack")
              .map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onSelect={handleTemplateSelect}
                  isSelected={selectedTemplate?.id === template.id}
                />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="component" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates
              .filter((t) => t.category === "Component")
              .map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onSelect={handleTemplateSelect}
                  isSelected={selectedTemplate?.id === template.id}
                />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="ecommerce" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates
              .filter((t) => t.category === "E-commerce")
              .map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onSelect={handleTemplateSelect}
                  isSelected={selectedTemplate?.id === template.id}
                />
              ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Selected Template Actions */}
      {selectedTemplate && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getCategoryIcon(selectedTemplate.category)}
              {selectedTemplate.name}
            </CardTitle>
            <CardDescription>{selectedTemplate.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              <Badge className={getCategoryColor(selectedTemplate.category)}>
                {selectedTemplate.category}
              </Badge>
              <Badge variant="secondary">
                {Object.keys(selectedTemplate.files).length} files
              </Badge>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleUseTemplate} className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                Use This Template
              </Button>
              <Button
                variant="outline"
                onClick={() => setSelectedTemplate(null)}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

interface TemplateCardProps {
  template: ProjectTemplate
  onSelect: (template: ProjectTemplate) => void
  isSelected: boolean
}

function TemplateCard({ template, onSelect, isSelected }: TemplateCardProps) {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Full Stack":
        return <FolderOpen className="h-5 w-5 text-blue-500" />
      case "Component":
        return <FileCode className="h-5 w-5 text-green-500" />
      case "E-commerce":
        return <ShoppingCart className="h-5 w-5 text-purple-500" />
      default:
        return <Zap className="h-5 w-5 text-orange-500" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Full Stack":
        return "bg-blue-100 text-blue-800"
      case "Component":
        return "bg-green-100 text-green-800"
      case "E-commerce":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Card
      className={`cursor-pointer transition-all hover:shadow-md ${
        isSelected ? "ring-2 ring-primary" : ""
      }`}
      onClick={() => onSelect(template)}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            {getCategoryIcon(template.category)}
            <div>
              <CardTitle className="text-lg">{template.name}</CardTitle>
              <Badge className={`text-xs ${getCategoryColor(template.category)}`}>
                {template.category}
              </Badge>
            </div>
          </div>
          <Eye className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <CardDescription className="mb-4">{template.description}</CardDescription>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{Object.keys(template.files).length} files</span>
          <span>Click to preview</span>
        </div>
      </CardContent>
    </Card>
  )
}

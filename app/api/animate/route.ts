import { type NextRequest, NextResponse } from "next/server"

const DEEPSEEK_API_KEY = "sk-f1ff59dc5a8c42fb850267e784b1864a"
const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions"

export async function POST(request: NextRequest) {
  try {
    const { prompt, modelName, modelId, hasDownloadedModel, conversationHistory = [], projectType = "full" } = await request.json()

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 })
    }

    // Enhanced system prompt for full project generation
    const systemPrompt = `You are an expert Next.js and React Three Fiber developer. Generate a COMPLETE Next.js project structure based on user prompts.

Context:
- Model: ${modelName} (ID: ${modelId})
- Downloaded GLB: ${hasDownloadedModel ? "Available" : "Not available"}
- Project Type: ${projectType}
- This is ${conversationHistory.length === 0 ? "a new" : "a follow-up"} conversation

Generate a COMPLETE Next.js project with the following structure:

1. **Main Component** (app/page.tsx or components/Scene.tsx):
   - React Three Fiber scene with proper imports
   - ${hasDownloadedModel ? `Load the GLB model from "/models/${modelName.replace(/[^a-zA-Z0-9]/g, "-")}.glb"` : "Use placeholder geometry"}
   - Proper lighting, camera controls, and environment
   - Animations with useFrame, useRef, useSpring

2. **Additional Components** (components/):
   - UI components (buttons, controls, panels)
   - Scene-specific components
   - Reusable utility components

3. **Page Structure** (app/):
   - Main page with proper layout
   - Additional pages if needed
   - API routes if required

4. **Styling** (app/globals.css):
   - Modern CSS with Tailwind or custom styles
   - Responsive design
   - Dark/light theme support

5. **Configuration** (next.config.js, package.json):
   - Next.js configuration
   - Dependencies and scripts
   - Environment setup

6. **Documentation** (README.md):
   - Project description
   - Setup instructions
   - Usage examples

CRITICAL: You MUST respond with ONLY a valid JSON object in this EXACT format. Do NOT include any markdown formatting, code blocks, or additional text:

{
  "files": {
    "app/page.tsx": "import React from 'react'...",
    "components/Scene.tsx": "import { Canvas } from '@react-three/fiber'...",
    "app/globals.css": "@tailwind base;...",
    "next.config.js": "/** @type {import('next').NextConfig} */...",
    "package.json": "{ \"name\": \"project-name\"...",
    "README.md": "# Project Name..."
  },
  "projectName": "Your Project Name",
  "description": "Project description",
  "instructions": "Setup instructions"
}

Make sure each file is complete and executable. The project should be production-ready and follow Next.js 13+ best practices.`

    const messages = [
      { role: "system", content: systemPrompt },
      ...conversationHistory,
      { role: "user", content: prompt },
    ]

    const response = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages,
        max_tokens: 8000, // Increased for full project generation
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      throw new Error(`DeepSeek API error: ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content

    // Parse the JSON response to extract files
    let projectFiles = {}
    let projectName = `${modelName} - 3D Project`
    let description = `Generated Next.js project for ${modelName}: "${prompt}"`
    let instructions = ""

    try {
      // Try multiple parsing strategies
      let jsonContent = null
      
      console.log("Raw AI response length:", content.length)
      console.log("Raw AI response preview:", content.substring(0, 200) + "...")
      
      // Strategy 1: Look for JSON code blocks
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
      if (jsonMatch) {
        console.log("Found JSON code block, attempting to parse...")
        try {
          jsonContent = JSON.parse(jsonMatch[1])
          console.log("Successfully parsed JSON from code block")
        } catch (e) {
          console.log("Failed to parse JSON from code block:", e instanceof Error ? e.message : String(e))
        }
      }
      
      // Strategy 2: Look for JSON object directly in content
      if (!jsonContent) {
        console.log("Trying to find JSON object directly in content...")
        const jsonObjectMatch = content.match(/\{[\s\S]*\}/)
        if (jsonObjectMatch) {
          try {
            jsonContent = JSON.parse(jsonObjectMatch[0])
            console.log("Successfully parsed JSON object directly")
          } catch (e) {
            console.log("Failed to parse JSON object directly:", e instanceof Error ? e.message : String(e))
          }
        }
      }
      
      // Strategy 3: Try to extract and clean the content
      if (!jsonContent) {
        console.log("Trying to clean and extract JSON content...")
        // Remove any markdown formatting and try to parse
        let cleanedContent = content
          .replace(/```json/g, '')
          .replace(/```/g, '')
          .trim()
        
        // Find the first { and last } to extract JSON
        const firstBrace = cleanedContent.indexOf('{')
        const lastBrace = cleanedContent.lastIndexOf('}')
        
        if (firstBrace !== -1 && lastBrace !== -1) {
          try {
            const extractedJson = cleanedContent.substring(firstBrace, lastBrace + 1)
            console.log("Extracted JSON preview:", extractedJson.substring(0, 200) + "...")
            jsonContent = JSON.parse(extractedJson)
            console.log("Successfully parsed cleaned content")
          } catch (e) {
            console.log("Failed to parse cleaned content:", e instanceof Error ? e.message : String(e))
          }
        }
      }

      if (jsonContent && jsonContent.files) {
        projectFiles = jsonContent.files
        projectName = jsonContent.projectName || projectName
        description = jsonContent.description || description
        instructions = jsonContent.instructions || ""
        
        console.log("Successfully parsed project files:", Object.keys(projectFiles).length, "files")
        console.log("File names:", Object.keys(projectFiles))
      } else {
        // Fallback: create a single component file
        console.log("Failed to parse project structure, creating fallback component")
        projectFiles = {
          "components/Scene.tsx": content
        }
      }
    } catch (parseError) {
      console.error("Failed to parse project files:", parseError)
      console.log("Content received:", content.substring(0, 500) + "...")
      
      // Final fallback: try to extract individual files from the content
      try {
        console.log("Attempting to extract individual files from malformed content...")
        
        // Look for common file patterns in the content
        const filePatterns = [
          { pattern: /app\/page\.tsx["\s]*:["\s]*"([^"]+)"/g, name: "app/page.tsx" },
          { pattern: /components\/Scene\.tsx["\s]*:["\s]*"([^"]+)"/g, name: "components/Scene.tsx" },
          { pattern: /app\/globals\.css["\s]*:["\s]*"([^"]+)"/g, name: "app/globals.css" },
          { pattern: /next\.config\.js["\s]*:["\s]*"([^"]+)"/g, name: "next.config.js" },
          { pattern: /package\.json["\s]*:["\s]*"([^"]+)"/g, name: "package.json" },
          { pattern: /README\.md["\s]*:["\s]*"([^"]+)"/g, name: "README.md" }
        ]
        
        const extractedFiles: { [key: string]: string } = {}
        
        filePatterns.forEach(({ pattern, name }) => {
          const matches = content.match(pattern)
          if (matches && matches[1]) {
            // Clean up the extracted content (remove escaped quotes and newlines)
            let fileContent = matches[1]
              .replace(/\\"/g, '"')
              .replace(/\\n/g, '\n')
              .replace(/\\t/g, '\t')
            
            extractedFiles[name] = fileContent
            console.log(`Extracted file: ${name}`)
          }
        })
        
        if (Object.keys(extractedFiles).length > 0) {
          projectFiles = extractedFiles
          console.log("Successfully extracted", Object.keys(extractedFiles).length, "files from malformed content")
        } else {
          // Ultimate fallback: create a single component file
          projectFiles = {
            "components/Scene.tsx": content
          }
        }
      } catch (extractError) {
        console.error("Failed to extract individual files:", extractError)
        // Ultimate fallback: create a single component file
        projectFiles = {
          "components/Scene.tsx": content
        }
      }
    }

    const isFollowUp = conversationHistory.length > 0
    if (isFollowUp) {
      projectName = `${modelName} - Updated Project`
      description = `Updated Next.js project based on: "${prompt}"`
    }

    return NextResponse.json({
      success: true,
      files: projectFiles,
      projectName,
      description,
      instructions,
      conversationHistory: [
        ...conversationHistory,
        { role: "user", content: prompt },
        { role: "assistant", content: content },
      ],
    })
  } catch (error) {
    console.error("Animation API error:", error)
    return NextResponse.json({ error: "Failed to generate project code" }, { status: 500 })
  }
}

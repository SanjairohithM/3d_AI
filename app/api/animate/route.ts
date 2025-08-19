import { type NextRequest, NextResponse } from "next/server"

const DEEPSEEK_API_KEY = "sk-f1ff59dc5a8c42fb850267e784b1864a"
const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions"

export async function POST(request: NextRequest) {
  try {
    const { prompt, modelName, modelId, hasDownloadedModel, conversationHistory = [] } = await request.json()

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 })
    }

    const systemPrompt = `You are an expert React Three Fiber developer like v0. Generate complete, executable React Three Fiber component files based on user prompts.

Context:
- Model: ${modelName} (ID: ${modelId})
- Downloaded GLB: ${hasDownloadedModel ? "Available" : "Not available"}
- This is ${conversationHistory.length === 0 ? "a new" : "a follow-up"} conversation

Generate a COMPLETE React component file that can be directly used. The component should:
- Be a complete functional React component with proper imports
- Use React Three Fiber (@react-three/fiber) and drei (@react-three/drei)
- Include proper TypeScript types
- Handle animations with useFrame, useRef, useSpring
- Include proper lighting, camera controls, and environment
- Be production-ready and follow best practices
- ${hasDownloadedModel ? `Load the GLB model from "/models/${modelName.replace(/[^a-zA-Z0-9]/g, "-")}.glb"` : "Use placeholder geometry"}

For follow-up prompts, modify the existing code based on the user's request while maintaining the overall structure.

Return ONLY the complete component file, properly formatted with imports and exports.`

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
        max_tokens: 3000,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      throw new Error(`DeepSeek API error: ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content

    const codeMatch = content.match(/```(?:tsx|typescript|jsx|javascript)?\n([\s\S]*?)\n```/)
    const code = codeMatch ? codeMatch[1] : content

    const isFollowUp = conversationHistory.length > 0
    const title = isFollowUp ? `${modelName} - Updated Scene` : `${modelName} - 3D Scene`

    const description = isFollowUp
      ? `Updated React Three Fiber component based on: "${prompt}"`
      : `Generated React Three Fiber component for ${modelName}: "${prompt}"`

    return NextResponse.json({
      success: true,
      code: code.trim(),
      title,
      description,
      conversationHistory: [
        ...conversationHistory,
        { role: "user", content: prompt },
        { role: "assistant", content: content },
      ],
    })
  } catch (error) {
    console.error("Animation API error:", error)
    return NextResponse.json({ error: "Failed to generate animation code" }, { status: 500 })
  }
}

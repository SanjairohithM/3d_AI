import { type NextRequest, NextResponse } from "next/server"

const SKETCHFAB_API_TOKEN = "27835b275bc1465e80f0e824188ebf61"
const SKETCHFAB_API_BASE = "https://api.sketchfab.com/v3"

export async function POST(request: NextRequest) {
  console.log("[v0] Download model API called")
  
  try {
    const body = await request.json()
    console.log("[v0] Request body:", body)
    
    const { modelId, modelName } = body

    if (!modelId) {
      console.log("[v0] Missing modelId")
      return NextResponse.json({ error: "Model ID is required" }, { status: 400 })
    }

    console.log("[v0] Fetching model details for ID:", modelId)

    // First, get the model details to find the download URL
    const modelResponse = await fetch(`${SKETCHFAB_API_BASE}/models/${modelId}`, {
      headers: {
        Authorization: `Token ${SKETCHFAB_API_TOKEN}`,
        "Content-Type": "application/json",
      },
    })

    if (!modelResponse.ok) {
      console.log("[v0] Model details fetch failed:", modelResponse.status, modelResponse.statusText)
      return NextResponse.json({ error: "Failed to fetch model details" }, { status: modelResponse.status })
    }

    const modelData = await modelResponse.json()
    console.log("[v0] Model data received:", { 
      name: modelData.name, 
      isDownloadable: modelData.isDownloadable,
      uid: modelData.uid 
    })

    // Check if model is downloadable
    if (!modelData.isDownloadable) {
      console.log("[v0] Model is not downloadable")
      return NextResponse.json({ error: "This model is not available for download" }, { status: 403 })
    }

    console.log("[v0] Getting download URL")

    // Get the download URL
    const downloadResponse = await fetch(`${SKETCHFAB_API_BASE}/models/${modelId}/download`, {
      headers: {
        Authorization: `Token ${SKETCHFAB_API_TOKEN}`,
        "Content-Type": "application/json",
      },
    })

    if (!downloadResponse.ok) {
      console.log("[v0] Download URL fetch failed:", downloadResponse.status, downloadResponse.statusText)
      return NextResponse.json({ error: "Failed to get download URL" }, { status: downloadResponse.status })
    }

    const downloadData = await downloadResponse.json()
    console.log("[v0] Download data structure:", downloadData)

    // Check if glb data exists directly (new API structure)
    if (downloadData.glb && downloadData.glb.url) {
      console.log("[v0] Found direct GLB format:", downloadData.glb)
      const selectedDownload = downloadData.glb
    } else if (downloadData.gltf && downloadData.gltf.url) {
      console.log("[v0] Found GLTF format:", downloadData.gltf)
      const selectedDownload = downloadData.gltf
    } else if (downloadData.gltf && Array.isArray(downloadData.gltf)) {
      // Fallback to old array format
      console.log("[v0] Using legacy array format")
      const glbDownload = downloadData.gltf.find(
        (format: any) => format.format === "gltf" && format.textureFormat === "jpg",
      )

      const alternativeDownload = !glbDownload ? downloadData.gltf.find((format: any) => format.format === "gltf") : null

      const selectedDownload = glbDownload || alternativeDownload

      if (!selectedDownload) {
        console.log(
          "[v0] Available formats:",
          downloadData.gltf.map((f: any) => ({ format: f.format, textureFormat: f.textureFormat })),
        )
        return NextResponse.json(
          {
            error: "GLB format not available for this model",
            availableFormats: downloadData.gltf.map((f: any) => f.format),
          },
          { status: 404 },
        )
      }
    } else {
      console.log("[v0] No supported format found in:", downloadData)
      return NextResponse.json(
        {
          error: "Model download format not supported",
          details: "GLB/GLTF format not available",
          availableFormats: Object.keys(downloadData).filter(key => downloadData[key] && downloadData[key].url),
        },
        { status: 404 },
      )
    }

    // Determine which format to use
    let selectedDownload: any = null
    
    if (downloadData.glb && downloadData.glb.url) {
      selectedDownload = downloadData.glb
      console.log("[v0] Using GLB format")
    } else if (downloadData.gltf && downloadData.gltf.url) {
      selectedDownload = downloadData.gltf
      console.log("[v0] Using GLTF format")
    } else if (downloadData.gltf && Array.isArray(downloadData.gltf)) {
      // Legacy array format
      const glbDownload = downloadData.gltf.find(
        (format: any) => format.format === "gltf" && format.textureFormat === "jpg",
      )
      const alternativeDownload = !glbDownload ? downloadData.gltf.find((format: any) => format.format === "gltf") : null
      selectedDownload = glbDownload || alternativeDownload
    }

    if (!selectedDownload || !selectedDownload.url) {
      console.log("[v0] No valid download URL found")
      return NextResponse.json(
        {
          error: "No valid download URL found",
          availableFormats: Object.keys(downloadData).filter(key => downloadData[key] && downloadData[key].url),
        },
        { status: 404 },
      )
    }

    console.log("[v0] Selected download format:", selectedDownload)

    // Download the file
    const fileResponse = await fetch(selectedDownload.url)

    if (!fileResponse.ok) {
      console.log("[v0] File download failed:", fileResponse.status, fileResponse.statusText)
      return NextResponse.json({ error: "Failed to download file" }, { status: fileResponse.status })
    }

    const fileBuffer = await fileResponse.arrayBuffer()
    console.log("[v0] File downloaded, size:", fileBuffer.byteLength)

    // Determine content type based on format
    const contentType = selectedDownload === downloadData.glb ? "model/gltf-binary" : "model/gltf+json"
    const fileExtension = selectedDownload === downloadData.glb ? "glb" : "gltf"

    // Return the file as a blob
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${modelName?.replace(/[^a-zA-Z0-9]/g, "-") || "model"}.${fileExtension}"`,
        "X-Model-Id": modelId,
        "X-Model-Name": modelName || "Unknown",
        "Content-Length": fileBuffer.byteLength.toString(),
      },
    })
  } catch (error) {
    console.error("[v0] Model download error:", error)
    return NextResponse.json({ error: "Failed to download model", details: error instanceof Error ? error.message : "Unknown error" }, { status: 500 })
  }
}

// Add GET method for testing
export async function GET() {
  return NextResponse.json({ message: "Download model API is working" })
}

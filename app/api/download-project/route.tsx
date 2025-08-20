import { type NextRequest, NextResponse } from "next/server"
import JSZip from "jszip"

export async function POST(request: NextRequest) {
  try {
    const { files, projectName } = await request.json()

    if (!files || Object.keys(files).length === 0) {
      return NextResponse.json({ error: "No files to download" }, { status: 400 })
    }

    const zip = new JSZip()

    // Add all files to the ZIP
    Object.entries(files).forEach(([filePath, content]) => {
      zip.file(filePath, content as string)
    })

    // Generate ZIP file
    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" })

    // Create response with ZIP file
    const response = new NextResponse(zipBuffer as any)
    response.headers.set("Content-Type", "application/zip")
    response.headers.set("Content-Disposition", `attachment; filename="${projectName || 'nextjs-project'}.zip"`)
    response.headers.set("Content-Length", zipBuffer.length.toString())

    return response
  } catch (error) {
    console.error("Download project error:", error)
    return NextResponse.json({ error: "Failed to create project download" }, { status: 500 })
  }
}

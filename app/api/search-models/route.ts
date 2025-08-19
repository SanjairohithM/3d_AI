import { type NextRequest, NextResponse } from "next/server"

const SKETCHFAB_API_TOKEN = "27835b275bc1465e80f0e824188ebf61"
const SKETCHFAB_API_BASE = "https://api.sketchfab.com/v3"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get("q")
  const page = searchParams.get("page") || "1"
  const sortBy = searchParams.get("sort") || "-likeCount"
  const category = searchParams.get("category")
  const animated = searchParams.get("animated")

  if (!query) {
    return NextResponse.json({ error: "Search query is required" }, { status: 400 })
  }

  try {
    const searchUrl = new URL(`${SKETCHFAB_API_BASE}/search`)
    searchUrl.searchParams.set("type", "models")
    searchUrl.searchParams.set("q", query)
    searchUrl.searchParams.set("downloadable", "true")
    searchUrl.searchParams.set("sort_by", sortBy)
    searchUrl.searchParams.set("count", "12")
    searchUrl.searchParams.set("cursor", ((Number.parseInt(page) - 1) * 12).toString())

    // Add category filter if specified
    if (category && category !== "all") {
      searchUrl.searchParams.set("categories", category)
    }

    // Add animation filter if specified
    if (animated === "true") {
      searchUrl.searchParams.set("animated", "true")
    }

    const response = await fetch(searchUrl.toString(), {
      headers: {
        Authorization: `Token ${SKETCHFAB_API_TOKEN}`,
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("Sketchfab API error:", response.status, errorText)

      if (response.status === 401) {
        return NextResponse.json(
          { error: "Invalid API token. Please check your Sketchfab credentials." },
          { status: 401 },
        )
      }

      return NextResponse.json({ error: `Sketchfab API error: ${response.status}` }, { status: response.status })
    }

    const data = await response.json()

    const transformedResults =
      data.results?.map((model: any) => ({
        uid: model.uid,
        name: model.name,
        description: model.description || "",
        thumbnails: model.thumbnails,
        user: {
          displayName: model.user?.displayName || "Unknown",
          username: model.user?.username || "",
          avatar: model.user?.avatar?.images?.[0]?.url || "",
        },
        viewCount: model.viewCount || 0,
        likeCount: model.likeCount || 0,
        commentCount: model.commentCount || 0,
        publishedAt: model.publishedAt,
        tags: model.tags || [],
        categories: model.categories || [],
        isAnimated: model.isAnimated || false,
        faceCount: model.faceCount || 0,
        vertexCount: model.vertexCount || 0,
        license: model.license || {},
        embedUrl: `https://sketchfab.com/models/${model.uid}/embed`,
      })) || []

    return NextResponse.json({
      results: transformedResults,
      next: data.next,
      previous: data.previous,
      cursors: data.cursors,
      totalCount: data.totalCount || 0,
    })
  } catch (error) {
    console.error("Search error:", error)
    return NextResponse.json({ error: "Failed to search models. Please try again." }, { status: 500 })
  }
}

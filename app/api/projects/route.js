import { list } from "@vercel/blob";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const { blobs } = await list({ prefix: "submissions/", limit: 100 });
    const records = await Promise.all(blobs.map(async (blob) => {
      try {
        const response = await fetch(blob.url, { cache: "no-store" });
        if (!response.ok) return null;
        return await response.json();
      } catch { return null; }
    }));
    const projects = records.filter(Boolean).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return Response.json({ projects }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Gallery fetch failed:", error);
    return Response.json({ projects: [], error: "Gallery storage is not configured yet." }, { status: 200 });
  }
}

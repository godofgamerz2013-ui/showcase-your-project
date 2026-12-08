import { put } from "@vercel/blob";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    const title = String(body.title || "").trim().slice(0, 80);
    const description = String(body.description || "").trim().slice(0, 500);
    const readme = String(body.readme || "").slice(0, 12000);
    const files = Array.isArray(body.files) ? body.files : [];
    if (!title || !description || !files.length) return Response.json({ error: "Project name, description and at least one file are required." }, { status: 400 });
    if (files.length > 30) return Response.json({ error: "Maximum 30 files per project." }, { status: 400 });
    if (files.some(f => !f.url || !f.name || !Number.isFinite(f.size) || f.size > 20 * 1024 * 1024)) return Response.json({ error: "One or more files are invalid or over 20 MB." }, { status: 400 });
    const id = crypto.randomUUID();
    const record = { id, title, description, readme, files, createdAt: new Date().toISOString() };
    const blob = await put(`submissions/${id}.json`, JSON.stringify(record), {
      access: "public",
      addRandomSuffix: false,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
    return Response.json({ ok: true, id, url: blob.url });
  } catch (error) {
    console.error("Project submission failed:", error);
    return Response.json({ error: "Could not publish your project. Check that the Vercel Blob store is connected, then try again." }, { status: 500 });
  }
}

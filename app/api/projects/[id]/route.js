import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const OWNER = "godofgamerz2013-ui";
const REPO = "showcase-your-project";
const BRANCH = "main";

function digest(value) { return createHash("sha256").update(value).digest("hex"); }
function ipDigest(ip) { return createHmac("sha256", process.env.GITHUB_TOKEN || "missing").update(ip || "unknown").digest("hex"); }
function clientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return (forwarded || request.headers.get("x-real-ip") || "unknown").split(",")[0].trim();
}
function cookieValue(request, name) {
  const raw = request.headers.get("cookie") || "";
  const item = raw.split(";").map(v => v.trim()).find(v => v.startsWith(name + "="));
  return item ? decodeURIComponent(item.slice(name.length + 1)) : "";
}
function safeEqual(a, b) {
  const aa = Buffer.from(String(a || ""));
  const bb = Buffer.from(String(b || ""));
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}
async function github(path, options = {}) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GitHub storage is not configured.");
  const response = await fetch("https://api.github.com" + path, {
    ...options, cache: "no-store",
    headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28", ...(options.body ? { "Content-Type": "application/json" } : {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `GitHub API error (${response.status})`);
  return data;
}
async function authorize(request, id) {
  const cookie = cookieValue(request, `showcase_edit_${id}`);
  if (!cookie) return { ok: false, status: 401, error: "This browser does not have the project edit key." };
  const path = `/repos/${OWNER}/${REPO}/contents/Showcased?ref=${BRANCH}`;
  const dirs = await github(path);
  const folder = (Array.isArray(dirs) ? dirs : []).find(x => x.type === "dir" && x.name.endsWith("-" + id.slice(0, 8)));
  if (!folder) return { ok: false, status: 404, error: "Project not found." };
  const meta = await github(`/repos/${OWNER}/${REPO}/contents/${encodeURIComponent(folder.path).replace(/%2F/g,"/")}/project.json?ref=${BRANCH}`);
  const record = JSON.parse(Buffer.from(meta.content, "base64").toString("utf8"));
  if (!safeEqual(digest(cookie), record.editTokenHash)) return { ok: false, status: 403, error: "Invalid project edit key." };
  if (!safeEqual(ipDigest(clientIp(request)), record.ipHash)) return { ok: false, status: 403, error: "This project is bound to the original network IP. Access from this IP is required." };
  return { ok: true, meta, record };
}
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const auth = await authorize(request, id);
    if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
    const body = await request.json();
    const title = String(body.title || "").trim().slice(0, 80);
    const description = String(body.description || "").trim().slice(0, 500);
    const readme = String(body.readme || "").slice(0, 12000);
    if (!title || !description) return Response.json({ error: "Project name and description are required." }, { status: 400 });
    const updated = { ...auth.record, title, description, readme, updatedAt: new Date().toISOString() };
    await github(`/repos/${OWNER}/${REPO}/contents/${encodeURIComponent(auth.record.folder).replace(/%2F/g,"/")}/project.json`, {
      method: "PUT",
      body: JSON.stringify({ message: `Edit showcased project: ${title}`, content: Buffer.from(JSON.stringify(updated, null, 2)).toString("base64"), sha: auth.meta.sha, branch: BRANCH })
    });
    return Response.json({ ok: true, project: { id, title, description, readme, updatedAt: updated.updatedAt } });
  } catch (error) {
    console.error("Project edit failed:", error);
    return Response.json({ error: error.message || "Could not edit project." }, { status: 500 });
  }
}
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const auth = await authorize(request, id);
    if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
    const updated = { ...auth.record, deletedAt: new Date().toISOString() };
    await github(`/repos/${OWNER}/${REPO}/contents/${encodeURIComponent(auth.record.folder).replace(/%2F/g,"/")}/project.json`, {
      method: "PUT",
      body: JSON.stringify({ message: `Remove showcased project: ${auth.record.title}`, content: Buffer.from(JSON.stringify(updated, null, 2)).toString("base64"), sha: auth.meta.sha, branch: BRANCH })
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Project delete failed:", error);
    return Response.json({ error: error.message || "Could not remove project." }, { status: 500 });
  }
}

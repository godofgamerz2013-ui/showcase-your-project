import { put } from "@vercel/blob";
import { createHash, createHmac, randomBytes } from "node:crypto";

export const runtime = "nodejs";
export const maxDuration = 300;

const OWNER = "godofgamerz2013-ui";
const REPO = "showcase-your-project";
const BRANCH = "main";
const API = "https://api.github.com";

function slugify(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 55) || "project";
}

async function github(path, token, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `GitHub API failed (${response.status})`);
  return data;
}

export async function POST(request) {
  try {
    const token = process.env.GITHUB_TOKEN;
    if (!token) return Response.json({ error: "GitHub storage is not configured. Add GITHUB_TOKEN to the Vercel project environment variables, then redeploy." }, { status: 503 });

    const body = await request.json();
    const title = String(body.title || "").trim().slice(0, 80);
    const description = String(body.description || "").trim().slice(0, 500);
    const readme = String(body.readme || "").slice(0, 12000);
    const files = Array.isArray(body.files) ? body.files : [];
    if (!title || !description || !files.length) return Response.json({ error: "Project name, description and at least one file are required." }, { status: 400 });
    if (files.length > 30) return Response.json({ error: "Maximum 30 files per project." }, { status: 400 });
    if (files.some(f => !f.url || !f.name || !Number.isFinite(f.size) || f.size > 20 * 1024 * 1024)) return Response.json({ error: "One or more files are invalid or over 20 MB." }, { status: 400 });

    const id = crypto.randomUUID();
    const editKey = randomBytes(32).toString("hex");
    const ip = (request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown").split(",")[0].trim();
    const editTokenHash = createHash("sha256").update(editKey).digest("hex");
    const ipHash = createHmac("sha256", token).update(ip).digest("hex");
    const folder = `Showcased/${slugify(title)}-${id.slice(0, 8)}`;
    const tree = [];
    const savedFiles = [];

    for (let index = 0; index < files.length; index++) {
      const file = files[index];
      const response = await fetch(file.url, { cache: "no-store" });
      if (!response.ok) throw new Error(`Could not retrieve uploaded file: ${file.name}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > 20 * 1024 * 1024) throw new Error(`${file.name} exceeds the 20 MB limit.`);
      const safeName = String(file.name).split(/[\\/]/).pop().replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0, 150) || `file-${index + 1}`;
      const path = `${folder}/${String(index + 1).padStart(2, "0")}-${safeName}`;
      const blob = await github(`/repos/${OWNER}/${REPO}/git/blobs`, token, {
        method: "POST",
        body: JSON.stringify({ content: bytes.toString("base64"), encoding: "base64" }),
      });
      tree.push({ path, mode: "100644", type: "blob", sha: blob.sha });
      savedFiles.push({ name: file.name, size: bytes.length, path, url: `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${encodeURI(path).replace(/#/g, "%23")}` });
    }

    const projectUrl = `https://github.com/${OWNER}/${REPO}/tree/${BRANCH}/${folder}`;
    const record = {
      id, title, description, readme, files: savedFiles,
      createdAt: new Date().toISOString(),
      githubUrl: projectUrl,
      folder, editTokenHash, ipHash,
    };
    const metadataBlob = await github(`/repos/${OWNER}/${REPO}/git/blobs`, token, {
      method: "POST",
      body: JSON.stringify({ content: JSON.stringify(record, null, 2), encoding: "utf-8" }),
    });
    tree.push({ path: `${folder}/project.json`, mode: "100644", type: "blob", sha: metadataBlob.sha });

    const ref = await github(`/repos/${OWNER}/${REPO}/git/ref/heads/${BRANCH}`, token);
    const parent = await github(`/repos/${OWNER}/${REPO}/git/commits/${ref.object.sha}`, token);
    const newTree = await github(`/repos/${OWNER}/${REPO}/git/trees`, token, {
      method: "POST",
      body: JSON.stringify({ base_tree: parent.tree.sha, tree }),
    });
    const commit = await github(`/repos/${OWNER}/${REPO}/git/commits`, token, {
      method: "POST",
      body: JSON.stringify({ message: `Add showcased project: ${title}`, tree: newTree.sha, parents: [ref.object.sha] }),
    });
    await github(`/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, token, {
      method: "PATCH",
      body: JSON.stringify({ sha: commit.sha }),
    });

    // Keep a lightweight Blob index as a fallback/cache for existing gallery consumers.
    await put(`submissions/${id}.json`, JSON.stringify(record), {
      access: "public", addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 60,
    }).catch(error => console.warn("Optional Blob index write failed:", error));

    return Response.json({ ok: true, id, githubUrl: projectUrl, url: projectUrl }, { headers: { "Set-Cookie": "showcase_edit_" + id + "=" + editKey + "; HttpOnly; Secure; SameSite=Strict; Path=/api/projects/" + id + "; Max-Age=31536000" } });
  } catch (error) {
    console.error("Project submission failed:", error);
    return Response.json({ error: error.message || "Could not publish your project to GitHub." }, { status: 500 });
  }
}

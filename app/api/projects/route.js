import { list } from "@vercel/blob";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const OWNER = "godofgamerz2013-ui";
const REPO = "showcase-your-project";
const BRANCH = "main";

async function getGitHubProjects() {
  const response = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/Showcased?ref=${BRANCH}&per_page=100`, {
    headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    cache: "no-store",
  });
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`GitHub gallery request failed (${response.status})`);
  const entries = await response.json();
  const folders = Array.isArray(entries) ? entries.filter(item => item.type === "dir") : [];
  const records = await Promise.all(folders.map(async folder => {
    try {
      const metadata = await fetch(`https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${encodeURI(folder.path)}/project.json`, { cache: "no-store" });
      if (!metadata.ok) return null;
      return await metadata.json();
    } catch { return null; }
  }));
  return records.filter(record => record && !record.deletedAt);
}

async function getLegacyBlobProjects() {
  try {
    const { blobs } = await list({ prefix: "submissions/", limit: 100 });
    const records = await Promise.all(blobs.map(async blob => {
      try {
        const response = await fetch(blob.url, { cache: "no-store" });
        return response.ok ? await response.json() : null;
      } catch { return null; }
    }));
    return records.filter(record => record && !record.deletedAt);
  } catch { return []; }
}

export async function GET() {
  try {
    const [githubProjects, legacyProjects] = await Promise.all([getGitHubProjects(), getLegacyBlobProjects()]);
    const byId = new Map();
    for (const project of legacyProjects) byId.set(project.id, project);
    for (const project of githubProjects) byId.set(project.id, project);
    const projects = [...byId.values()].filter(p => !p.deletedAt).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(({ editTokenHash, ipHash, ...publicProject }) => ({ ...publicProject, ownerControlsAvailable: Boolean(editTokenHash) }));
    return Response.json({ projects }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("GitHub gallery fetch failed:", error);
    return Response.json({ projects: [], error: "Could not load projects from GitHub." }, { status: 200, headers: { "Cache-Control": "no-store" } });
  }
}

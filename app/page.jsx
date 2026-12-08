"use client";

import { useEffect, useMemo, useState } from "react";
import { upload } from "@vercel/blob/client";

const MAX_FILE = 20 * 1024 * 1024;
const prettySize = (bytes) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [readme, setReadme] = useState("");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");

  async function refresh() {
    setLoading(true);
    try {
      const response = await fetch("/api/projects", { cache: "no-store" });
      const data = await response.json();
      setProjects(data.projects || []);
    } catch { setProjects([]); }
    finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, []);

  const filtered = useMemo(() => projects.filter(p => (p.title + " " + p.description).toLowerCase().includes(query.toLowerCase())), [projects, query]);

  function selectFiles(list) {
    const chosen = Array.from(list || []);
    const tooBig = chosen.find(f => f.size > MAX_FILE);
    if (tooBig) { setMessage(`“${tooBig.name}” is over the 20 MB per-file limit.`); return; }
    setFiles(chosen);
    setMessage("");
  }

  async function submit(e) {
    e.preventDefault();
    setMessage("");
    if (!title.trim() || !description.trim()) return setMessage("Add a project name and a short description.");
    if (!files.length) return setMessage("Add at least one project file.");
    if (files.some(f => f.size > MAX_FILE)) return setMessage("Every file must be 20 MB or smaller.");
    setBusy(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const blob = await upload(`projects/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`, file, {
          access: "public",
          handleUploadUrl: "/api/upload",
          clientPayload: JSON.stringify({ project: title.trim() }),
        });
        uploaded.push({ name: file.name, size: file.size, url: blob.url });
      }
      const response = await fetch("/api/submit", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), description: description.trim(), readme, files: uploaded, website: "" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Submission failed.");
      setTitle(""); setDescription(""); setReadme(""); setFiles([]);
      e.target.reset();
      setMessage(result.githubUrl ? `Project published! This browser keeps its private edit key. ${result.githubUrl}` : "Project published! It’s now visible in the public gallery.");
      await refresh();
    } catch (err) { setMessage(err.message || "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }


  async function manageProject(project, action) {
    if (action === "delete" && !window.confirm("Remove this project from the public gallery?")) return;
    let payload = {};
    if (action === "edit") {
      const nextTitle = window.prompt("Project name", project.title);
      if (nextTitle === null) return;
      const nextDescription = window.prompt("Short description", project.description);
      if (nextDescription === null) return;
      const nextReadme = window.prompt("README / extra details", project.readme || "");
      if (nextReadme === null) return;
      payload = { title: nextTitle, description: nextDescription, readme: nextReadme };
    }
    try {
      const response = await fetch("/api/projects/" + encodeURIComponent(project.id), {
        method: action === "delete" ? "DELETE" : "PATCH",
        headers: { "Content-Type": "application/json" },
        ...(action === "edit" ? { body: JSON.stringify(payload) } : {})
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update project.");
      setMessage(action === "delete" ? "Project removed from the gallery." : "Project updated.");
      await refresh();
    } catch (error) { setMessage(error.message); }
  }

  return <main>
    <nav className="nav wrap"><a className="brand" href="#"><span className="brand-mark">S</span> showcase<span className="dot">.</span></a><div className="nav-right"><a href="#gallery">Explore projects</a><a className="nav-cta" href="#submit">Submit a project <span>↗</span></a></div></nav>
    <section className="hero wrap">
      <div className="eyebrow"><span className="pulse"></span> THE COMMUNITY PROJECT WALL</div>
      <h1>Make something.<br/><span>Put it out there.</span></h1>
      <p className="hero-copy">A home for the things you build. Share your apps, experiments, tools and ideas with the world — no account, no gatekeeping.</p>
      <div className="hero-actions"><a className="primary" href="#submit">＋ Share your project</a><a className="secondary" href="#gallery">Browse the gallery <span>↓</span></a></div>
      <div className="hero-meta"><span><b>{projects.length}</b> projects shared</span><i></i><span>No login required</span><i></i><span>20 MB per file</span></div>
      <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="orbit-core"><span>✳</span></div><div className="float-card card-a"><span className="mini-icon purple">⌘</span><div><b>Build</b><small>Something cool</small></div></div><div className="float-card card-b"><span className="mini-icon green">↗</span><div><b>Share</b><small>With everyone</small></div></div><div className="spark spark-a">✦</div><div className="spark spark-b">✧</div></div>
    </section>
    <section className="submit-section" id="submit"><div className="wrap submit-grid">
      <div className="section-intro"><div className="eyebrow">01 / YOUR TURN</div><h2>Got a project?<br/><span>Let’s see it.</span></h2><p>Drop your project details and files. Your submission goes straight into the public gallery.</p><div className="rules"><div><span>01</span><p><b>No account needed</b><small>Submit in seconds, anonymously.</small></p></div><div><span>02</span><p><b>20 MB per file</b><small>Upload multiple files at once.</small></p></div><div><span>03</span><p><b>Public by default</b><small>Only upload files you’re happy to share.</small></p></div></div></div>
      <form className="form-card" onSubmit={submit}>
        <div className="form-top"><div><span className="step-label">NEW SUBMISSION</span><h3>Project details</h3></div><span className="form-count">01 — 04</span></div>
        <label>PROJECT NAME <span>*</span><input value={title} onChange={e=>setTitle(e.target.value)} maxLength={80} placeholder="e.g. NovaOS, My Portfolio..." required /></label>
        <label>SHORT DESCRIPTION <span>*</span><textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={500} rows={3} placeholder="What does it do? What makes it interesting?" required /></label>
        <label>README / EXTRA DETAILS <small>OPTIONAL · MARKDOWN SUPPORTED</small><textarea className="readme" value={readme} onChange={e=>setReadme(e.target.value)} maxLength={12000} rows={4} placeholder="# About this project&#10;&#10;How to use it, features, setup instructions..." /></label>
        <div className="upload-label">PROJECT FILES <span>*</span><small>UP TO 20 MB EACH</small></div>
        <label className="dropzone"><input type="file" multiple onChange={e=>selectFiles(e.target.files)} /><span className="upload-icon">↑</span><b>Drop files here or <u>browse</u></b><small>ZIP, PDF, images, source code and more</small><em>Maximum 20 MB per file</em></label>
        {files.length > 0 && <div className="file-list">{files.map((f,i)=><div className="file-row" key={i}><span>▧</span><b>{f.name}</b><small>{prettySize(f.size)}</small><button type="button" onClick={()=>setFiles(files.filter((_,j)=>j!==i))}>×</button></div>)}</div>}
        <div className="privacy-note"><span>ⓘ</span> Your submission and uploaded files will be publicly accessible. Don’t upload secrets, passwords or private data.</div>
        <button className="submit-btn" disabled={busy}>{busy ? "Uploading your project…" : "Publish project"} <span>↗</span></button>
        {message && <p className="status" role="status">{message}</p>}
        <p className="form-foot">By submitting, you confirm you have the right to share these files.</p>
      </form>
    </div></section>
    <section className="gallery wrap" id="gallery"><div className="gallery-head"><div><div className="eyebrow">02 / THE WALL</div><h2>Made by the <span>community.</span></h2><p>Fresh ideas, experiments and creations from everyone.</p></div><div className="gallery-tools"><label className="search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a project..." /></label><button className="refresh" onClick={refresh} aria-label="Refresh gallery">↻</button></div></div>
      {loading ? <div className="empty">Loading projects…</div> : filtered.length === 0 ? <div className="empty"><div className="empty-symbol">✳</div><h3>{query ? "No matches yet." : "The wall is yours to start."}</h3><p>{query ? "Try another search." : "Be the first to share something you’ve made."}</p><a href="#submit" className="secondary">Submit the first project ↗</a></div> : <div className="project-grid">{filtered.map((p,i)=><article className="project-card" key={p.id}><div className="project-card-top"><span className={`project-symbol tone-${i%4}`}>{["✳","⌘","◈","✦"][i%4]}</span><span className="project-date">{new Date(p.createdAt).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}</span></div><h3>{p.title}</h3><p>{p.description}</p>{p.readme && <details><summary>Read more</summary><pre>{p.readme}</pre></details>}<div className="project-files">{(p.files||[]).map((f,j)=><a href={f.url} target="_blank" rel="noreferrer" key={j}>↗ {f.name} <small>{prettySize(f.size)}</small></a>)}</div>{p.ownerControlsAvailable && <div className="project-owner-tools"><button type="button" onClick={()=>manageProject(p,"edit")}>Edit</button><button type="button" onClick={()=>manageProject(p,"delete")}>Remove</button></div>}<div className="project-card-foot"><a href={p.githubUrl} target="_blank" rel="noreferrer">↗ View GitHub project</a><span>#{String(i+1).padStart(3,"0")}</span></div></article>)}</div>}
    </section>
    <footer className="footer"><div className="wrap footer-inner"><a className="brand" href="#"><span className="brand-mark">S</span> showcase<span className="dot">.</span></a><span>Built to put good projects out into the world.</span><a href="#submit">Share yours ↑</a></div></footer>
  </main>;
}

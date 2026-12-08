# Showcase Your Project

A public project wall with no visitor login or signup.

## Features
- Public project gallery with search
- Anonymous project submissions
- Every submission is committed to this repository under `Showcased/<project-name>-<id>/`
- Original uploaded files are stored in GitHub, not only in temporary upload storage
- Each gallery card links directly to its GitHub project folder
- Multiple files per submission, maximum **20 MB per file**
- README / Markdown details
- Direct browser-to-Vercel-Blob uploads before GitHub commit
- Responsive dark UI

## Required Vercel environment variables

The app uses Vercel Blob for temporary browser uploads and GitHub for permanent project storage.

1. Keep the Vercel Blob store `showcase-project-uploads` connected so `BLOB_READ_WRITE_TOKEN` is available.
2. Create a **fine-grained GitHub personal access token** for this repository only, with **Contents: Read and write** permission.
3. In Vercel → Project `showcase-your-project` → Settings → Environment Variables, add:
   - Name: `GITHUB_TOKEN`
   - Value: your fine-grained token
   - Environments: Production, Preview, Development
4. Redeploy the project after adding the variable.

Do not put the token in frontend code or commit it to this repository. Visitors do not need a GitHub account or login; the server uses this token to publish submissions.

## GitHub folder layout

```
Showcased/
  project-name-xxxxxxxx/
    01-source.zip
    02-screenshot.png
    project.json
```

The gallery reads each `project.json` from the public repository and displays its GitHub folder URL.

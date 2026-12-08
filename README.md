# Showcase Your Project

A public project wall with no visitor login or signup.

## Features
- Public project gallery with search
- Anonymous project submissions
- Multiple files per submission, maximum **20 MB per file**
- README / Markdown details
- Direct browser-to-Vercel-Blob uploads
- Responsive dark UI

## Deploy
This app uses Next.js and Vercel Blob. The Vercel Blob store `showcase-project-uploads` is connected to the Vercel project and provisions `BLOB_READ_WRITE_TOKEN` for production, preview, and development.

No visitor authentication is used. Uploaded files and project details are public.

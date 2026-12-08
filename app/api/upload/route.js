import { handleUpload } from "@vercel/blob/client";

export async function POST(request) {
  try {
    const body = await request.json();
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        let project = "community";
        try { project = JSON.parse(clientPayload || "{}").project || project; } catch {}
        return {
          allowedContentTypes: ["image/*", "application/zip", "application/x-zip-compressed", "application/pdf", "text/*", "application/json", "application/octet-stream", "application/x-7z-compressed", "application/x-rar-compressed"],
          maximumSizeInBytes: 20 * 1024 * 1024,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ project }),
        };
      },
      onUploadCompleted: async () => {},
    });
    return Response.json(jsonResponse);
  } catch (error) {
    return Response.json({ error: error.message || "Upload could not be authorized." }, { status: 400 });
  }
}

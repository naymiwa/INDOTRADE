import { getSessionUser } from "@/lib/auth/session";
import { getFileForViewer } from "@/lib/services/files";

export async function GET(_req: Request, ctx: RouteContext<"/api/files/[id]">) {
  const { id } = await ctx.params;
  const user = await getSessionUser();
  const file = await getFileForViewer(
    id,
    user ? { userId: user.id, role: user.role, supplierId: user.supplierProfile?.id } : null,
  );
  // 404 (not 403) so a stranger cannot even learn that a private file exists.
  if (!file) return new Response("Not found", { status: 404 });

  const isDocument = file.purpose === "DOCUMENT";
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(file.size),
      "Content-Disposition": `inline; filename="${encodeURIComponent(file.filename)}"`,
      "X-Content-Type-Options": "nosniff",
      // Private documents must never sit in a shared cache.
      "Cache-Control": isDocument ? "private, no-store" : "public, max-age=3600",
    },
  });
}

import type { APIRoute } from "astro";
import { generateOgImage } from "../utils/og-image";

export const GET: APIRoute = async function get({ url }): Promise<Response> {
  const webp = await generateOgImage(url, "Blog");

  return new Response(Buffer.from(webp), {
    headers: {
      "Content-Type": "image/webp",
    },
  });
};

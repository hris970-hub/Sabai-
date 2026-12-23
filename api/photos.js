import { readPhoto } from "../server/reviews.js";

export async function GET(request) {
  const id = new URL(request.url).searchParams.get("id") || "";
  return readPhoto(id);
}

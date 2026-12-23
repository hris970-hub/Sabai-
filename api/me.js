import { json, readViewer } from "../server/reviews.js";

export async function GET(request) {
  const viewer = await readViewer(request);
  return json({ signedIn: viewer.signedIn, name: viewer.name });
}

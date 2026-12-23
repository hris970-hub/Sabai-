import { createReview, json, listReviews, placeIdFrom, readViewer } from "../server/reviews.js";

export async function GET(request) {
  const placeId = placeIdFrom(request);
  if (!placeId) return json({ error: "invalid_place" }, 400);
  const viewer = await readViewer(request);
  const listing = await listReviews(placeId, viewer.stage);
  return json({
    viewer: { signedIn: viewer.signedIn, name: viewer.name },
    ...listing,
  });
}

export async function POST(request) {
  return createReview(request);
}

import { createClient } from "next-sanity";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

export const sanityConfigured = Boolean(projectId);

export const client = createClient({
  projectId: projectId ?? "missing",
  dataset,
  apiVersion: "2024-01-01",
  useCdn: true,
});

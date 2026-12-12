import { expect, it } from "vitest";
import { profile, SAMPLE_VALUES } from "./profile";

function findSamplePaths(value: unknown, path: string): string[] {
  if (typeof value === "string") {
    return SAMPLE_VALUES.some((sample) => value.includes(sample)) ? [path] : [];
  }

  if (typeof value === "object" && value !== null) {
    const entries: [string, unknown][] = Object.entries(value);
    return entries.flatMap(([key, child]) => findSamplePaths(child, `${path}.${key}`));
  }

  return [];
}

it("has replaced the sample profile before a production build", () => {
  if (process.env.VERCEL_ENV !== "production") {
    return;
  }

  expect(
    findSamplePaths(profile, "profile"),
    "These values are still the sample. Replace them in src/data/profile.ts.",
  ).toEqual([]);
});

it("gives every link group an id, a heading and at least one link", () => {
  for (const group of profile.linkGroups) {
    expect(group.id).toMatch(/^[a-z0-9-]+$/);
    expect(group.heading.length).toBeGreaterThan(0);
    expect(group.links.length).toBeGreaterThan(0);
  }
});

it("uses a JPEG or PNG for the photo, or none", () => {
  expect(profile.photoPath === "" || /\.(jpe?g|png)$/i.test(profile.photoPath)).toBe(true);
});

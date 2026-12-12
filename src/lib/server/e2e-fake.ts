/**
 * End-to-end tests set E2E_FAKE_SERVICES=1 so the form can be submitted
 * without calling Notion or Resend. Production refuses to run with it set.
 */
export function isE2eFake(): boolean {
  if (process.env.E2E_FAKE_SERVICES !== "1") return false;
  if (process.env.VERCEL_ENV === "production") {
    throw new Error("E2E_FAKE_SERVICES must not be set in production.");
  }
  return true;
}

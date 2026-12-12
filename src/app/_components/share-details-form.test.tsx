// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ShareResult } from "@/app/actions/share-details";
import { ShareDetailsForm } from "./share-details-form";

const shareDetails = vi.fn<(input: unknown) => Promise<ShareResult>>();

vi.mock("@/app/actions/share-details", () => ({
  shareDetails: (input: unknown) => shareDetails(input),
}));

const CONTACT_EMAIL = "owner@example.com";

function setup() {
  render(<ShareDetailsForm contactEmail={CONTACT_EMAIL} />);
  return userEvent.setup();
}

describe("ShareDetailsForm", () => {
  beforeEach(() => {
    shareDetails.mockReset();
  });
  afterEach(cleanup);

  it("shows errors on name and email and sends nothing when submitted empty", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Send details" }));
    expect(await screen.findByText("Enter your name.")).toBeTruthy();
    expect(screen.getByText("Enter a valid email address.")).toBeTruthy();
    expect(shareDetails).not.toHaveBeenCalled();
  });

  it("sends the typed values once on a valid submit", async () => {
    shareDetails.mockResolvedValue({ ok: true });
    const user = setup();
    await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Add a note" }));
    await user.type(screen.getByLabelText("Note"), "Met at the spring workshop");
    await user.click(screen.getByRole("button", { name: "Send details" }));
    await waitFor(() => expect(shareDetails).toHaveBeenCalledTimes(1));
    expect(shareDetails.mock.calls[0][0]).toMatchObject({
      name: "Ada Lovelace",
      email: "ada@example.com",
      note: "Met at the spring workshop",
    });
  });

  it("disables the button while sending so a second tap does not send again", async () => {
    let finish: (result: ShareResult) => void = () => {};
    shareDetails.mockReturnValue(
      new Promise<ShareResult>((resolve) => {
        finish = resolve;
      }),
    );
    const user = setup();
    await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Send details" }));
    const pending = await screen.findByRole("button", { name: "Sending" });
    expect((pending as HTMLButtonElement).disabled).toBe(true);
    await user.click(pending);
    expect(shareDetails).toHaveBeenCalledTimes(1);
    finish({ ok: true });
    expect(await screen.findByText("I have your details.")).toBeTruthy();
  });

  it("replaces the form with a confirmation on success", async () => {
    shareDetails.mockResolvedValue({ ok: true });
    const user = setup();
    await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Send details" }));
    expect(await screen.findByText("I have your details.")).toBeTruthy();
    expect(screen.queryByLabelText("Name")).toBeNull();
  });

  it("shows an error with a mailto link and keeps the typed values when both services fail", async () => {
    shareDetails.mockResolvedValue({ ok: false, reason: "unavailable" });
    const user = setup();
    await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Send details" }));
    const link = await screen.findByRole("link", { name: CONTACT_EMAIL });
    expect(link.getAttribute("href")).toBe(`mailto:${CONTACT_EMAIL}`);
    expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("Ada Lovelace");
  });

  it("shows field errors returned by the server", async () => {
    shareDetails.mockResolvedValue({
      ok: false,
      reason: "invalid",
      fieldErrors: { email: "Enter a valid email address." },
    });
    const user = setup();
    await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Send details" }));
    expect(await screen.findByText("Enter a valid email address.")).toBeTruthy();
  });

  it("uses a trap field name that contact autofill does not recognise", () => {
    const { container } = render(<ShareDetailsForm contactEmail={CONTACT_EMAIL} />);
    const names = Array.from(container.querySelectorAll("input, textarea")).map((el) => el.getAttribute("name"));
    expect(names).toContain("leaveBlank");
    expect(names).not.toContain("website");
  });

  it("marks name and email as required for assistive technology", () => {
    setup();
    expect(screen.getByLabelText("Name").getAttribute("aria-required")).toBe("true");
    expect(screen.getByLabelText("Email").getAttribute("aria-required")).toBe("true");
  });

  it("moves focus to the confirmation so it is announced", async () => {
    shareDetails.mockResolvedValue({ ok: true });
    const user = setup();
    await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Send details" }));
    await screen.findByText("I have your details.");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("status")));
  });

  it("shows only name and email until Add a note is pressed", async () => {
    const user = setup();
    expect(screen.queryByLabelText(/Phone/)).toBeNull();
    expect(screen.queryByLabelText(/Company/)).toBeNull();
    expect(screen.queryByLabelText("Note")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Add a note" }));
    const note = screen.getByLabelText("Note");
    expect(document.activeElement).toBe(note);
    expect(screen.queryByRole("button", { name: "Add a note" })).toBeNull();
  });
});

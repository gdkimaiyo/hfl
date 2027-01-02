import { afterEach, describe, expect, it, vi } from "vitest";
import { Inquiry } from "../../../db";
import EmailService from "../../../utils/email.service";
import InquiryController from "../inquiry.controller";

const details = {
  name: "Directory visitor",
  email: "visitor@example.com",
  topic: "support",
  county: "Nairobi",
  message: "I have a question about the directory.",
};

async function submit(body) {
  const response = { status: vi.fn().mockReturnThis(), json: vi.fn() };
  await InquiryController.create({ body }, response);
  return { status: response.status.mock.calls[0][0], body: response.json.mock.calls[0][0] };
}

describe("Contact inquiries", () => {
  afterEach(() => vi.restoreAllMocks());

  it("persists a valid inquiry and emails a receipt to the sender", async () => {
    const save = vi.spyOn(Inquiry, "create").mockResolvedValue({});
    const send = vi.spyOn(EmailService, "sendEmail").mockResolvedValue({});

    const response = await submit({ ...details, name: "  Directory visitor  " });

    expect(save).toHaveBeenCalledWith(details);
    expect(save.mock.invocationCallOrder[0]).toBeLessThan(send.mock.invocationCallOrder[0]);
    expect(send.mock.calls[0].slice(1)).toEqual([
      details.email,
      "HFL received your inquiry",
      expect.stringContaining("We received your inquiry"),
    ]);
    expect(response).toEqual({
      status: 201,
      body: { message: "Inquiry received", data: { confirmationEmailSent: true } },
    });
  });

  it("rejects invalid inquiries without saving or sending mail", async () => {
    const save = vi.spyOn(Inquiry, "create").mockResolvedValue({});
    const send = vi.spyOn(EmailService, "sendEmail").mockResolvedValue({});

    const response = await submit({ ...details, email: "invalid", message: " " });

    expect(response.status).toBe(400);
    expect(response.body.data).toMatchObject({ email: expect.any(String), message: expect.any(String) });
    expect(save).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("reports email failure separately from a successful save", async () => {
    vi.spyOn(Inquiry, "create").mockResolvedValue({});
    vi.spyOn(EmailService, "sendEmail").mockRejectedValue(new Error("SMTP unavailable"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await submit(details);

    expect(response.status).toBe(201);
    expect(response.body.data).toEqual({ confirmationEmailSent: false });
  });
});

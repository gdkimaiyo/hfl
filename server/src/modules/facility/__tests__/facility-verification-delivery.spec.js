import { afterEach, describe, expect, it, vi } from "vitest";
import FacilityController from "../facility.controller";
import facilityService from "../facility.service";
import EmailService from "../../../utils/email.service";

const details = {
  name: "General Clinic",
  type: "Health Centre",
  level: 3,
  state: "Nairobi",
  city: "Nairobi",
  address: "Hospital Rd",
  contactEmail: "Owner@example.com",
};
const verificationId = "507f1f77bcf86cd799439011";

describe("Facility verification email delivery", () => {
  afterEach(() => vi.restoreAllMocks());

  it.each(["getEmailTemplate", "sendEmail"])("cleans up and returns 503 when %s fails", async (method) => {
    vi.spyOn(facilityService, "saveEmailVerificationCode").mockResolvedValue(verificationId);
    const deleteCode = vi.spyOn(facilityService, "deleteEmailVerificationCode").mockResolvedValue();
    const response = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    vi.spyOn(console, "error").mockImplementation(() => {});
    const sendEmail = vi.spyOn(EmailService, "sendEmail").mockResolvedValue();
    const failingMethod = method === "sendEmail" ? sendEmail : vi.spyOn(EmailService, "getEmailTemplate");
    failingMethod.mockRejectedValue(new Error("Simulated delivery failure"));

    await FacilityController.requestSubmissionCode({ body: details }, response);

    expect(deleteCode).toHaveBeenCalledWith("owner@example.com", verificationId);
    expect(response.status).toHaveBeenCalledOnce();
    expect(response.status).toHaveBeenCalledWith(503);
    expect(response.json).toHaveBeenCalledWith({
      message: "Unable to send a verification code. Please try again.",
      data: undefined,
    });
  });

  it("renders and sends the code before returning the verification ID", async () => {
    const saveCode = vi.spyOn(facilityService, "saveEmailVerificationCode").mockResolvedValue(verificationId);
    const sendEmail = vi.spyOn(EmailService, "sendEmail").mockResolvedValue();
    const response = { status: vi.fn().mockReturnThis(), json: vi.fn() };

    await FacilityController.requestSubmissionCode({ body: details }, response);

    const [, code] = saveCode.mock.calls[0];
    expect(sendEmail).toHaveBeenCalledOnce();
    const [, recipient, subject, html] = sendEmail.mock.calls[0];
    expect(recipient).toBe(details.contactEmail);
    expect(subject).toBe("Verify your HFL facility listing request");
    expect(html).toContain(code);
    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({
      message: "Verification code sent",
      data: { verificationId },
    });
  });
});

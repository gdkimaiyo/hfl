import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { FacilityEmailVerification, FacilitySubmission } from "../../../db";
import mockdb from "../../../test-db";

import facilityService from "../facility.service";
import EmailService from "../../../utils/email.service";

const facilityDetails = {
  name: "General Clinic",
  type: "Health Centre",
  level: 3,
  state: "Nairobi",
  city: "Nairobi",
  address: "Hospital Rd",
  contactEmail: "owner@example.com",
};

describe("Facility Submission Email Verification Service", () => {
  beforeAll(async () => {
    await mockdb.connect();
  });

  afterEach(async () => {
    await mockdb.clearDatabase();
  });

  afterAll(async () => {
    await mockdb.closeDatabase();
  });

  it("saves a verification code, throttles repeats, and creates an unconfirmed submission once verified", async () => {
    const code = "123456";
    const recipient = facilityDetails.contactEmail.toLowerCase();

    const verificationId = await facilityService.saveEmailVerificationCode(recipient, code);
    expect(verificationId).toBeTruthy();
    expect(await FacilitySubmission.countDocuments()).toBe(0);

    // Repeat request within cooldown window is throttled
    const throttledId = await facilityService.saveEmailVerificationCode(recipient, "654321");
    expect(throttledId).toBeFalsy();

    // Wrong code and wrong email are rejected
    expect(await EmailService.verifyFacilityEmailCode("other@example.com", verificationId, code)).toBe(false);
    expect(await EmailService.verifyFacilityEmailCode(recipient, verificationId, "000000")).toBe(false);

    // Valid verification followed by submission
    expect(await EmailService.verifyFacilityEmailCode(recipient, verificationId, code)).toBe(true);
    await facilityService.submitFacility(facilityDetails, verificationId);

    expect(await FacilitySubmission.countDocuments()).toBe(1);
    const saved = await FacilitySubmission.findById(verificationId).lean();
    expect(saved).toMatchObject({
      ...facilityDetails,
      isConfirmed: false,
    });
  });

  it("rejects verification after attempt limit is exceeded or code is expired", async () => {
    const code = "123456";
    const recipient = facilityDetails.contactEmail.toLowerCase();
    const verificationId = await facilityService.saveEmailVerificationCode(recipient, code);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect(await EmailService.verifyFacilityEmailCode(recipient, verificationId, "000000")).toBe(false);
    }
    expect(await EmailService.verifyFacilityEmailCode(recipient, verificationId, code)).toBe(false);

    await FacilityEmailVerification.updateOne(
      { _id: recipient, verificationId },
      { $set: { attempts: 0, expiresAt: new Date(0) } },
    );
    expect(await EmailService.verifyFacilityEmailCode(recipient, verificationId, code)).toBe(false);
    expect(await FacilitySubmission.countDocuments()).toBe(0);
  });
});

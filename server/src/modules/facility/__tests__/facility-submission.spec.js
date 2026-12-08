import mongoose from "mongoose";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { FacilitySubmission as facilitySubmissionModel } from "../../../db";
import mockdb from "../../../test-db";
import facilityService from "../facility.service";

const submissionComplete = {
  name: "General Clinic",
  type: "Health Centre",
  level: 3,
  state: "Nairobi County",
  city: "Nairobi",
  address: "Hospital Rd",
  contactEmail: "owner@example.com",
};

const submissionWithOptionalEmail = {
  ...submissionComplete,
  email: "info@exampleclinic.com",
};

const submissionMissingRequiredField = {
  name: "Incomplete Clinic",
  type: "Health Centre",
  level: 3,
  city: "Nairobi",
  address: "Hospital Rd",
  contactEmail: "owner@example.com",
  // state is missing
};

describe("Facility Submission Service", () => {
  beforeAll(async () => {
    await mockdb.connect();
  });

  afterEach(async () => {
    await mockdb.clearDatabase();
  });

  afterAll(async () => {
    await mockdb.closeDatabase();
  });

  describe("Submit Facility", () => {
    it("creates a submission and leaves it unconfirmed by default", async () => {
      await expect(facilityService.submitFacility(submissionComplete)).resolves.not.toThrow();

      const saved = await facilitySubmissionModel.findOne({ name: "General Clinic" });
      expect(saved).not.toBeNull();
      expect(saved.isConfirmed).toBe(false);
      expect(saved.created).toBeInstanceOf(Date);
    });

    it("persists all required and optional fields accurately", async () => {
      await facilityService.submitFacility(submissionWithOptionalEmail);
      const saved = await facilitySubmissionModel.findOne({ name: "General Clinic" });

      expect(saved.type).toBe("Health Centre");
      expect(saved.level).toBe(3);
      expect(saved.state).toBe("Nairobi County");
      expect(saved.city).toBe("Nairobi");
      expect(saved.address).toBe("Hospital Rd");
      expect(saved.contactEmail).toBe("owner@example.com");
      expect(saved.email).toBe("info@exampleclinic.com");
    });

    it("forces isConfirmed to false even if true is passed in data", async () => {
      await facilityService.submitFacility({ ...submissionComplete, isConfirmed: true });
      const saved = await facilitySubmissionModel.findOne({ name: "General Clinic" });

      expect(saved.isConfirmed).toBe(false);
    });

    it("throws a validation error when required fields like state are missing", async () => {
      await expect(facilityService.submitFacility(submissionMissingRequiredField)).rejects.toThrow(
        mongoose.Error.ValidationError,
      );
    });

    it("throws a validation error when level is not a valid number", async () => {
      const invalidLevel = { ...submissionComplete, level: "not-a-number" };
      await expect(facilityService.submitFacility(invalidLevel)).rejects.toThrow(mongoose.Error.ValidationError);
    });
  });
});

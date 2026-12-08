import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import app from "../../../app";
import { FacilitySubmission } from "../../../db";

const endpoint = "/api/v1/facilities/submissions";
const submission = {
  name: "Example Clinic",
  type: "Health Centre",
  city: "Nairobi",
  address: "Example Road",
  contactEmail: "owner@example.com",
};

describe("Facility listing requests", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("saves the request privately and leaves it unconfirmed", async () => {
    const create = vi.spyOn(FacilitySubmission, "create").mockResolvedValue(submission);

    const response = await request(app)
      .post(endpoint)
      .send({ ...submission, name: `  ${submission.name}  ` });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ message: "Facility listing request received", data: null });
    expect(create).toHaveBeenCalledOnce();
    expect(create).toHaveBeenCalledWith({ ...submission, isConfirmed: false });
  });

  it("rejects invalid email addresses and attempts to set confirmation", async () => {
    const create = vi.spyOn(FacilitySubmission, "create").mockResolvedValue(submission);

    const invalidEmail = await request(app)
      .post(endpoint)
      .send({ ...submission, contactEmail: "invalid" });
    const spoofedConfirmation = await request(app)
      .post(endpoint)
      .send({ ...submission, isConfirmed: true });

    expect(invalidEmail.status).toBe(400);
    expect(invalidEmail.body.data).toHaveProperty("contactEmail");
    expect(spoofedConfirmation.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });
});

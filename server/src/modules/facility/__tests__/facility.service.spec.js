import mongoose from "mongoose";
import request from "supertest";
import facilityService from "../facility.service";
import mockdb from "../../../test-db";
import app from "../../../app";
import { Facility as facilityModel, ServiceModel } from "../../../db";

import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";

const facilityComplete = {
  name: "General Hospital",
  type: "Feature",
  geometry: {
    coordinates: [36.8219, -1.2921], // Longitude, Latitude
  },
  properties: {
    name: "General Hospital",
    address: "123 Health St",
    city: "Nairobi",
    country: "Kenya",
    state: "Nairobi County",
    // type and level will use defaults
  },
};

const facilityMissingGeometry = {
  name: "Incomplete Facility",
  properties: {
    name: "No Map Data",
    address: "123 Health St",
    city: "Nairobi",
    country: "Kenya",
    state: "Nairobi County",
  },
};

const facilityMissingRequiredProps = {
  name: "Missing Address Facility",
  geometry: {
    coordinates: [36.8219, -1.2921],
  },
  properties: {
    name: "Missing Address",
    city: "Nairobi",
    country: "Kenya",
    state: "Nairobi County",
    // address is missing
  },
};

describe("Facility Service", () => {
  beforeAll(async () => {
    await mockdb.connect();
  });

  afterEach(async () => {
    await mockdb.clearDatabase();
  });

  afterAll(async () => {
    await mockdb.closeDatabase();
  });

  describe("Add Facility", () => {
    it("can be created correctly with nested objects", async () => {
      await expect(facilityService.addFacility(facilityComplete)).resolves.not.toThrow();
    });

    it("applies default values for geometry.type, properties.type, and level", async () => {
      await facilityService.addFacility(facilityComplete);
      const saved = await facilityModel.findOne({ name: "General Hospital" });

      expect(saved.geometry.type).toBe("Point"); // Default from geometrySchema
      expect(saved.properties.type).toBe("Hospital"); // Default from propertiesSchema
      expect(saved.properties.level).toBe(2);
    });

    it("exists after being created", async () => {
      await facilityService.addFacility(facilityComplete);
      const createdFacility = await facilityModel.findOne({ name: "General Hospital" });
      expect(createdFacility.properties.city).toBe("Nairobi");
    });

    it("requires geometry coordinates", async () => {
      await expect(facilityService.addFacility(facilityMissingGeometry)).rejects.toThrow(
        mongoose.Error.ValidationError,
      );
    });

    it("requires essential property fields like address", async () => {
      // Should fail because propertiesSchema requires address
      await expect(facilityService.addFacility(facilityMissingRequiredProps)).rejects.toThrow(
        mongoose.Error.ValidationError,
      );
    });

    it("enforces enum for geometry.type", async () => {
      const invalidType = {
        ...facilityComplete,
        geometry: { type: "NotAPoint", coordinates: [36.8219, -1.2921] },
      };
      await expect(facilityService.addFacility(invalidType)).rejects.toThrow(mongoose.Error.ValidationError);
    });
  });

  describe("Facility details", () => {
    it("returns capacity and insurance with only the facility's public service fields", async () => {
      const facility = await facilityModel.create({
        ...facilityComplete,
        properties: {
          ...facilityComplete.properties,
          capacity: { inpatient: 0, outpatient: 85 },
          insurances: ["Example Health"],
        },
      });
      await ServiceModel.create([
        { facilityId: facility._id, name: "Radiology", description: "Diagnostic imaging", offers: ["X-rays"] },
        { facilityId: facility._id, name: "Laboratory", description: "Lab tests" },
        { facilityId: new mongoose.Types.ObjectId(), name: "Dental", description: "Dental care" },
      ]);

      const response = await request(app).get(`/api/v1/facilities/${facility._id}`);

      expect(response.status).toBe(200);
      expect(response.body.data).toMatchObject({
        _id: facility.id,
        properties: { capacity: { inpatient: 0, outpatient: 85 }, insurances: ["Example Health"] },
      });
      expect(response.body.data.services).toEqual([
        { name: "Laboratory", description: "Lab tests" },
        { name: "Radiology", description: "Diagnostic imaging", offers: ["X-rays"] },
      ]);
    });

    it("keeps legacy facilities readable with no services or capacity", async () => {
      const facility = await facilityModel.create(facilityComplete);
      const response = await request(app).get(`/api/v1/facilities/${facility._id}`);

      expect(response.status).toBe(200);
      expect(response.body.data.services).toEqual([]);
      expect(response.body.data.properties).not.toHaveProperty("capacity");
      expect(response.body.data.properties).not.toHaveProperty("insurances");
    });

    it("distinguishes invalid IDs, unknown IDs, and private submission IDs", async () => {
      const submission = await facilityService.submitFacility({
        name: "Example Clinic",
        type: "Health Centre",
        level: 3,
        state: "Nairobi County",
        city: "Nairobi",
        address: "Hospital Road",
        contactEmail: "owner@example.com",
      });

      await request(app).get("/api/v1/facilities/malformed").expect(400);
      await request(app).get(`/api/v1/facilities/${new mongoose.Types.ObjectId()}`).expect(404);
      await request(app).get(`/api/v1/facilities/${submission._id}`).expect(404);
    });
  });

  describe("Similar facilities", () => {
    it("returns up to three other facilities of the same type, nearest first", async () => {
      await facilityModel.createIndexes();
      const source = await facilityModel.create(facilityComplete);
      const response = await request(app).get(`/api/v1/facilities/${source.id}/similar`).expect(200);
      expect(response.body.data).toEqual([]);

      const candidates = [
        { name: "Farthest", type: "Hospital", longitudeOffset: 0.04 },
        { name: "Closest", type: "hospital", longitudeOffset: 0.01 },
        { name: "Third", type: "Hospital", longitudeOffset: 0.03 },
        { name: "Different type", type: "Dispensary", longitudeOffset: 0.005 },
        { name: "Second", type: "Hospital", longitudeOffset: 0.02 },
      ];
      const facilities = await facilityModel.create(
        candidates.map(({ name, type, longitudeOffset }) => ({
          ...facilityComplete,
          name,
          properties: { ...facilityComplete.properties, name, type },
          geometry: { coordinates: [36.8219 + longitudeOffset, -1.2921] },
        })),
      );

      const matches = await request(app).get(`/api/v1/facilities/${source.id}/similar`).expect(200);
      expect(matches.body.data.map((facility) => facility._id)).toEqual([
        facilities[1].id,
        facilities[4].id,
        facilities[2].id,
      ]);
    });

    it("rejects malformed and unknown source facility IDs", async () => {
      await request(app).get("/api/v1/facilities/malformed/similar").expect(400);
      await request(app).get(`/api/v1/facilities/${new mongoose.Types.ObjectId()}/similar`).expect(404);
    });
  });
});

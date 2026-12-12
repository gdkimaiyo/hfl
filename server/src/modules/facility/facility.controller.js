import { orderBy } from "lodash";
import Joi from "@hapi/joi";
import { randomInt } from "crypto";
import mongoose from "mongoose";

import facilityService from "./facility.service";
import JoiHelper from "../../helpers/joi.helper";
import ResponseHelper from "../../helpers/response.helper";
import EmailService from "../../utils/email.service";
import environment from "../../config/environment";

const facilityDetailsSchema = Joi.object({
  name: Joi.string().trim().max(150).required(),
  type: Joi.string().trim().max(80).required(),
  level: Joi.number().integer().min(1).max(6).required(),
  state: Joi.string().trim().max(100).required(),
  city: Joi.string().trim().max(100).required(),
  address: Joi.string().trim().max(250).required(),
  contactEmail: Joi.string()
    .trim()
    .max(254)
    .email({ tlds: { allow: false } })
    .required(),
  email: Joi.string()
    .trim()
    .max(254)
    .email({ tlds: { allow: false } })
    .optional()
    .allow("", null),
}).required();

const facilitySubmissionSchema = facilityDetailsSchema.keys({
  verificationId: Joi.string().hex().length(24).required(),
  code: Joi.string()
    .pattern(/^\d{6}$/)
    .required(),
});

const { GMAIL_USER } = environment;

/**
 * FacilityController.
 */
class FacilityController {
  static async requestSubmissionCode(req, res) {
    const { error, value } = facilityDetailsSchema.validate(req.body);
    if (error) {
      const { errorMessage, ...fieldErrors } = JoiHelper.handleError(error.details);
      return ResponseHelper.sendResponse(res, 400, errorMessage, fieldErrors);
    }

    try {
      const code = String(randomInt(0, 1000000)).padStart(6, "0");
      const recipient = value.contactEmail.toLowerCase();

      const verificationId = await facilityService.saveEmailVerificationCode(recipient, code);
      if (!verificationId) {
        return ResponseHelper.sendResponse(res, 429, "Wait at least one minute before requesting another code.");
      }

      const from = GMAIL_USER;
      const to = value.contactEmail;
      const subject = "Verify your HFL facility listing request";
      const emailTemplate = "facility-email-verification";

      try {
        const emailBody = await EmailService.getEmailTemplate({ code }, emailTemplate);
        await EmailService.sendEmail(from, to, subject, emailBody);
      } catch (error) {
        await facilityService.deleteEmailVerificationCode(recipient, verificationId);
        throw error;
      }

      return ResponseHelper.sendResponse(res, 200, "Verification code sent", { verificationId });
    } catch (error) {
      console.error("Error sending facility verification code:", error.code || error.name);
      return ResponseHelper.sendResponse(res, 503, "Unable to send a verification code. Please try again.");
    }
  }

  static async submitFacility(req, res) {
    const submission = JoiHelper.validateSubmission(req.body, facilitySubmissionSchema);
    if (submission.errorMessage) {
      const { errorMessage, ...fieldErrors } = submission;
      return ResponseHelper.sendResponse(res, 400, errorMessage, fieldErrors);
    }

    const { verificationId, code, ...details } = submission;
    try {
      if (!(await EmailService.verifyFacilityEmailCode(details.contactEmail, verificationId, code))) {
        return ResponseHelper.sendResponse(
          res,
          422,
          "The code is incorrect, expired, or has reached its attempt limit.",
        );
      }
      await facilityService.submitFacility(details, verificationId);
      return ResponseHelper.sendResponse(res, 201, "Facility listing request received", null);
    } catch (error) {
      console.error("Error saving facility listing request:", error.name);
      return ResponseHelper.sendResponse(res, 500, "Unable to save the facility listing request", null);
    }
  }

  /**
   * Get all facilities with pagination support
   * @param {Object} req - The HTTP request object.
   * @param {Object} res - The HTTP response object.
   * @returns {Object} JSON response with paginated facilities metadata and data.
   */
  static async getFacilities(req, res) {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 20;
      const search = (req.query.search || "").trim().toLowerCase();
      const ownership = req.query.ownership || "both";
      const city = req.query.city || "All";
      const type = req.query.type || "";
      const skip = (page - 1) * limit;

      const allFacilities = await facilityService.getAll();
      const grandTotal = allFacilities ? allFacilities.length : 0;

      let filteredFacilities = allFacilities;

      if (filteredFacilities) {
        filteredFacilities = filteredFacilities.filter((f) => {
          const props = f.properties || {};

          const matchesOwnership =
            ownership === "both" ||
            (ownership === "private" && props.isPrivate === true) ||
            (ownership === "public" && props.isPrivate === false);

          const matchesType = !type || (props.type || "").toLowerCase() === type.toLowerCase();
          const matchesCity = city === "All" || (props.city || "").toLowerCase() === city.toLowerCase();

          let matchesSearch = true;
          if (search) {
            const name = (props.name || "").toLowerCase();
            const address = (props.address || "").toLowerCase();
            const fCity = (props.city || "").toLowerCase();
            const state = (props.state || "").toLowerCase();
            const fType = (props.type || "").toLowerCase();
            const postal = (props.postalCode || "").toString().toLowerCase();
            const ownText = props.isPrivate ? "private" : "public";

            matchesSearch =
              name.includes(search) ||
              address.includes(search) ||
              fCity.includes(search) ||
              state.includes(search) ||
              fType.includes(search) ||
              postal.includes(search) ||
              ownText.includes(search);
          }

          return matchesOwnership && matchesType && matchesCity && matchesSearch;
        });

        const facilitiesOrder = orderBy(filteredFacilities, ["created"], ["desc"]);
        const totalItems = facilitiesOrder.length;
        const paginatedItems = facilitiesOrder.slice(skip, skip + limit);

        return ResponseHelper.sendResponse(res, 200, "facilities fetched successfully", {
          data: paginatedItems,
          pagination: {
            currentPage: page,
            perPage: limit,
            totalItems, // Filtered count
            grandTotal, // Absolute database total
            totalPages: Math.ceil(totalItems / limit) || 1,
          },
        });
      }
    } catch (error) {
      console.log("Error", error);
      return ResponseHelper.sendResponse(res, 500, "Internal server error", null);
    }
  }

  /**
   * Retrieves a facility by ID.
   * @param {Object} req - The HTTP request object.
   * @param {Object} res - The HTTP response object.
   * @returns {Object} JSON response with the facility data or error.
   */
  static async getFacility(req, res) {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return ResponseHelper.sendResponse(res, 400, "Invalid facility ID", null);
    }

    try {
      const facility = await facilityService.getOne(id);
      if (facility) {
        return ResponseHelper.sendResponse(res, 200, "facility fetched successfully", facility);
      }
      return ResponseHelper.sendResponse(res, 404, "facility not found");
    } catch (error) {
      console.error("Error fetching facility:", error);
      return ResponseHelper.sendResponse(res, 500, "Unable to fetch facility details", null);
    }
  }

  static async getSimilarFacilities(req, res) {
    const { id } = req.params;
    if (!mongoose.isObjectIdOrHexString(id)) {
      return ResponseHelper.sendResponse(res, 400, "Invalid facility ID", null);
    }

    try {
      const facilities = await facilityService.getSimilar(id);
      if (!facilities) return ResponseHelper.sendResponse(res, 404, "Facility not found", null);
      return ResponseHelper.sendResponse(res, 200, "Similar facilities fetched successfully", facilities);
    } catch (error) {
      console.error("Error fetching similar facilities:", error);
      return ResponseHelper.sendResponse(res, 500, "Unable to fetch similar facilities", null);
    }
  }

  /**
   * Gets suggested facilities by user location: [longitude, latitude].
   * @param {Object} req - The HTTP request object.
   * @param {Object} res - The HTTP response object.
   */
  static async getSuggestedFacilities(req, res) {
    try {
      const { longitude, latitude } = req.query;

      const lng = longitude ? parseFloat(longitude) : null;
      const lat = latitude ? parseFloat(latitude) : null;

      // Service returns raw facilities array directly
      const facilities = await facilityService.getSuggestedFacilities(lng, lat, 5);

      return ResponseHelper.sendResponse(res, 200, "Suggested facilities fetched successfully", facilities);
    } catch (error) {
      console.error("Error fetching suggested facilities:", error);
      return ResponseHelper.sendError(res, 500, "Failed to fetch suggested facilities");
    }
  }

  /**
   * Gets facilities near the user using distance query.
   * @param {Object} req - The HTTP request object.
   * @param {Object} res - The HTTP response object.
   */
  static async getFacilitiesNearMe(req, res) {
    try {
      const { distance, longitude, latitude } = req.query;

      const dist = distance ? parseFloat(distance) : 15;
      const lng = longitude ? parseFloat(longitude) : null;
      const lat = latitude ? parseFloat(latitude) : null;

      // Service returns raw facilities array directly
      const facilities = await facilityService.getFacilitiesNearMe(dist, lng, lat);

      return ResponseHelper.sendResponse(res, 200, "Facilities near me fetched successfully", facilities);
    } catch (error) {
      console.error("Error fetching facilities near me:", error);
      return ResponseHelper.sendError(res, 500, "Failed to fetch facilities near me");
    }
  }
}

export default FacilityController;

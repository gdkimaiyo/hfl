import Joi from "@hapi/joi";
import environment from "../../config/environment";
import JoiHelper from "../../helpers/joi.helper";
import ResponseHelper from "../../helpers/response.helper";
import EmailService from "../../utils/email.service";
import inquiryService from "./inquiry.service";

const inquirySchema = Joi.object({
  name: Joi.string().trim().max(150).required(),
  email: Joi.string()
    .trim()
    .max(254)
    .email({ tlds: { allow: false } })
    .required(),
  topic: Joi.string().valid("listing-update", "provider-onboarding", "support", "partnership").required(),
  county: Joi.string().trim().max(100).empty("").optional(),
  facilityName: Joi.string().trim().max(150).empty("").optional(),
  message: Joi.string().trim().max(5000).required(),
}).required();

export default class InquiryController {
  static async create(req, res) {
    const details = JoiHelper.validateSubmission(req.body, inquirySchema);
    if (details.errorMessage) {
      const { errorMessage, ...fieldErrors } = details;
      return ResponseHelper.sendResponse(res, 400, errorMessage, fieldErrors);
    }

    try {
      await inquiryService.create(details);
    } catch (error) {
      console.error("Error saving contact inquiry:", error.name);
      return ResponseHelper.sendResponse(res, 500, "Unable to save your inquiry", null);
    }

    let confirmationEmailSent = false;
    try {
      const html = await EmailService.getEmailTemplate({}, "inquiry-received");
      await EmailService.sendEmail(environment.GMAIL_USER, details.email, "HFL received your inquiry", html);
      confirmationEmailSent = true;
    } catch (error) {
      console.error("Error sending inquiry confirmation:", error.code || error.name);
    }

    return ResponseHelper.sendResponse(res, 201, "Inquiry received", { confirmationEmailSent });
  }
}

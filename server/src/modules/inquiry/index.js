import express from "express";
import InquiryController from "./inquiry.controller";

const inquiryRouter = express.Router();

inquiryRouter.post("/inquiries", InquiryController.create);

export default inquiryRouter;

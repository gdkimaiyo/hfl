import { Inquiry } from "../../db";

class InquiryService {
  async create(details) {
    return Inquiry.create(details);
  }
}

export default new InquiryService();

import axios from "axios";
import { BACKEND_API } from "../secrets.config";

export type InquiryTopic = "listing-update" | "provider-onboarding" | "support" | "partnership";

export interface ContactFormState {
  name: string;
  email: string;
  topic: InquiryTopic;
  county: string | null;
  facilityName: string;
  message: string;
}

type InquiryReceipt = { confirmationEmailSent: boolean };

export const submitInquiry = async (form: ContactFormState): Promise<InquiryReceipt> => {
  const facilityTopic = form.topic === "listing-update" || form.topic === "provider-onboarding";
  const { data } = await axios.post<{ data: InquiryReceipt }>(
    `${BACKEND_API}/api/v1/inquiries`,
    {
      name: form.name,
      email: form.email,
      topic: form.topic,
      county: form.county ?? undefined,
      facilityName: facilityTopic ? form.facilityName : undefined,
      message: form.message,
    },
    { timeout: 60000 },
  );

  return data.data;
};

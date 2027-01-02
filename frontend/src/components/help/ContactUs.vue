<template>
  <section class="contact-us-section">
    <div class="main-page">
      <div class="contact-layout">
        <div class="info-section">
          <div class="eyebrow text-uppercase text-weight-bold q-mb-xs">Contact Us</div>
          <h2 class="section-heading text-weight-bold text-grey-9 q-mt-none q-mb-md">
            Start a conversation with HFL.
          </h2>
          <p class="text-body1 text-grey-8 q-mb-lg">
            Share a bit of context up front so your message reaches the right queue: facility
            verification, coordinate updates, directory feedback, or partnership inquiries.
          </p>

          <div>
            <div class="text-subtitle1 text-grey-9 text-weight-bold q-mb-sm">What happens next</div>

            <div v-for="step in intakeSteps" :key="step.title" class="q-mb-xs">
              <div class="what-next-group-card bg-grey-1">
                <q-expansion-item
                  group="what-next-item"
                  dense
                  header-class="q-py-sm q-px-md text-grey-9"
                  expand-icon-class="text-primary"
                >
                  <template #header>
                    <q-item-section class="col-auto q-pr-sm">
                      <q-icon :name="step.icon" color="primary" size="18px" />
                    </q-item-section>
                    <q-item-section>
                      <span class="text-body2 text-weight-medium text-grey-9">
                        {{ step.title }}
                      </span>
                    </q-item-section>
                  </template>

                  <div class="q-px-md q-pb-sm text-caption text-grey-8 what-next-answer">
                    {{ step.detail }}
                  </div>
                </q-expansion-item>
              </div>
            </div>
          </div>
        </div>

        <div class="form-section rounded-borders">
          <q-card v-if="submitted" flat bordered class="bg-white rounded-borders q-pa-lg">
            <q-icon name="check_circle" color="positive" size="36px" class="q-mb-sm" />
            <div class="text-h6 text-weight-bold text-grey-9 q-mb-xs">Inquiry received</div>
            <p class="text-body2 text-grey-8 q-mb-md">
              Thanks, <strong>{{ form.name }}</strong
              >. We’ve logged your <strong>{{ selectedTopicLabel }}</strong> note and will follow up
              via <strong>{{ form.email }}</strong
              >.
            </p>
            <p class="text-body2 text-grey-8 q-mb-md" role="status">
              {{
                confirmationEmailSent
                  ? "We sent a confirmation email."
                  : "We couldn’t send the confirmation email. Your inquiry is saved."
              }}
            </p>
            <q-btn
              color="primary"
              outline
              rounded
              no-caps
              label="Send another message"
              @click="resetForm"
            />
          </q-card>

          <div v-else class="stepper-card bg-white rounded-borders">
            <div class="current-step-header">
              <div class="text-caption text-uppercase text-weight-bold current-step-meta">
                Step {{ currentStep }} of 2
              </div>
              <div class="text-subtitle1 text-weight-bold text-grey-9">
                {{ currentStep === 1 ? "Contact Details" : "Inquiry & Submission" }}
              </div>
            </div>

            <q-stepper
              v-model="currentStep"
              color="primary"
              flat
              animated
              class="hfl-stepper bg-white"
            >
              <q-step :name="1" title="Contact Details" icon="person" :done="currentStep > 1">
                <q-form
                  ref="stepOneFormRef"
                  class="q-gutter-md"
                  @submit.prevent="handleStepOneNext"
                >
                  <q-input
                    v-model.trim="form.name"
                    outlined
                    dense
                    label="Your name *"
                    :maxlength="150"
                    :rules="[requiredRule]"
                  />
                  <q-input
                    v-model.trim="form.email"
                    outlined
                    dense
                    type="email"
                    label="Email address *"
                    :maxlength="254"
                    :rules="[requiredRule, emailRule]"
                  />
                  <q-select
                    v-model="form.county"
                    outlined
                    dense
                    clearable
                    label="County (optional)"
                    :options="counties"
                  />

                  <q-stepper-navigation class="step-nav">
                    <span class="text-caption text-grey-6">
                      <!-- You can send a direct email: hfl.info.ke@gmail.com -->
                    </span>
                    <q-btn
                      type="submit"
                      color="primary"
                      unelevated
                      rounded
                      no-caps
                      icon-right="arrow_forward"
                      label="Continue"
                    />
                  </q-stepper-navigation>
                </q-form>
              </q-step>

              <q-step :name="2" title="Inquiry & Submission" icon="mail_outline">
                <q-form ref="stepTwoFormRef" class="q-gutter-md" @submit.prevent="onSubmit">
                  <q-select
                    v-model="form.topic"
                    outlined
                    dense
                    emit-value
                    map-options
                    label="How can we help? *"
                    :disable="submitting"
                    :options="topicOptions"
                    :rules="[requiredRule]"
                  />

                  <q-input
                    v-if="showFacilityField"
                    v-model.trim="form.facilityName"
                    outlined
                    dense
                    label="Facility name (if applicable)"
                    :disable="submitting"
                    :maxlength="150"
                    hint="Helps our team verify coordinates or listing changes faster"
                  />

                  <q-input
                    v-model.trim="form.message"
                    outlined
                    type="textarea"
                    autogrow
                    :input-style="{ minHeight: '96px' }"
                    label="Details *"
                    :disable="submitting"
                    :maxlength="5000"
                    hint="Include URLs, coordinates, or what you’d like to review"
                    :rules="[requiredRule]"
                  />

                  <q-stepper-navigation class="step-nav">
                    <q-btn
                      flat
                      no-caps
                      color="grey-8"
                      icon="arrow_back"
                      label="Back"
                      :disable="submitting"
                      @click="currentStep = 1"
                    />
                    <q-btn
                      type="submit"
                      color="primary"
                      unelevated
                      rounded
                      no-caps
                      label="Submit Inquiry"
                      :loading="submitting"
                    />
                  </q-stepper-navigation>
                </q-form>
              </q-step>
            </q-stepper>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { type QForm, useQuasar } from "quasar";
import { computed, defineComponent, reactive, ref } from "vue";

import {
  type ContactFormState,
  type InquiryTopic,
  submitInquiry,
} from "../../services/inquiry.service";
import { COUNTIES } from "../../utils/constants";

export default defineComponent({
  name: "ContactUs",

  setup() {
    const $q = useQuasar();
    const stepOneFormRef = ref<QForm | null>(null);
    const stepTwoFormRef = ref<QForm | null>(null);
    const currentStep = ref<1 | 2>(1);
    const submitting = ref<boolean>(false);
    const submitted = ref<boolean>(false);
    const confirmationEmailSent = ref(false);

    const topicOptions: { label: string; value: InquiryTopic }[] = [
      { label: "Update an existing facility listing", value: "listing-update" },
      { label: "Provider registration & verification", value: "provider-onboarding" },
      { label: "Search, map, or location help", value: "support" },
      { label: "County, NGO, or data partnership", value: "partnership" },
    ];

    const counties = COUNTIES;

    const intakeSteps = [
      {
        icon: "route",
        title: "Triage by Request Type",
        detail:
          "Listing corrections and verification questions are grouped separately from general feedback.",
      },
      {
        icon: "verified",
        title: "Coordinate & Details Check",
        detail:
          "Changes to facility names, levels, services, or map pins are reviewed before publishing.",
      },
      {
        icon: "mail_outline",
        title: "Direct Follow-Up",
        detail: "We reply to your email if clarification or supporting documentation is needed.",
      },
    ];

    const form = reactive<ContactFormState>({
      name: "",
      email: "",
      topic: "support",
      county: null,
      facilityName: "",
      message: "",
    });

    const showFacilityField = computed(
      () => form.topic === "listing-update" || form.topic === "provider-onboarding",
    );

    const selectedTopicLabel = computed(
      () => topicOptions.find((t) => t.value === form.topic)?.label ?? "inquiry",
    );

    const requiredRule = (val: unknown): true | string =>
      (typeof val === "string" ? val.trim().length > 0 : Boolean(val)) || "This field is required";

    const emailRule = (val: string): true | string =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || "Enter a valid email address";

    const handleStepOneNext = async (): Promise<void> => {
      const valid = await stepOneFormRef.value?.validate();
      if (!valid) return;
      currentStep.value = 2;
    };

    const onSubmit = async (): Promise<void> => {
      const valid = await stepTwoFormRef.value?.validate();
      if (!valid || submitting.value) return;

      submitting.value = true;
      try {
        const receipt = await submitInquiry(form);
        confirmationEmailSent.value = receipt.confirmationEmailSent;
        submitted.value = true;
      } catch {
        $q.notify({
          type: "negative",
          message: "Could not send your inquiry. Try emailing hfl.info.ke@gmail.com.",
        });
      } finally {
        submitting.value = false;
      }
    };

    const resetForm = (): void => {
      submitted.value = false;
      confirmationEmailSent.value = false;
      currentStep.value = 1;
      form.facilityName = "";
      form.message = "";
    };

    return {
      stepOneFormRef,
      stepTwoFormRef,
      currentStep,
      form,
      topicOptions,
      counties,
      intakeSteps,
      showFacilityField,
      selectedTopicLabel,
      submitting,
      submitted,
      confirmationEmailSent,
      requiredRule,
      emailRule,
      handleStepOneNext,
      onSubmit,
      resetForm,
    };
  },
});
</script>

<style lang="scss" scoped>
.contact-us-section {
  width: 100%;
  min-width: 0;
  padding: 56px 16px;
  overflow-x: clip;

  @media (min-width: 768px) {
    padding: 80px 24px;
  }
}

.main-page {
  width: 100%;
  min-width: 0;
  max-width: 1162px;
  margin: 0 auto;
  overflow-wrap: anywhere;
}

.contact-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 32px;
  align-items: start;

  @media (min-width: 1024px) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 48px;
  }
}

.info-section,
.form-section {
  min-width: 0;
}

.eyebrow {
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  color: #2233a1;
}

.section-heading {
  font-size: clamp(1.5rem, 3vw, 2.125rem);
  line-height: 1.2;
}

.what-next-group-card {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;

  :deep(.q-item) {
    min-height: 44px;
  }
}

.what-next-answer {
  line-height: 1.5;
}

.form-section {
  background-color: #f1f5f9;
  border: 1px solid #e2e8f0;
  padding: 16px;

  @media (min-width: 600px) {
    padding: 24px;
  }
}

.stepper-card {
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.current-step-header {
  padding: 16px 20px 12px;
  border-bottom: 1px solid #e2e8f0;
}

.current-step-meta {
  color: #2233a1;
  letter-spacing: 0.08em;
}

.hfl-stepper {
  width: 100%;
  min-width: 0;

  /* Hide the full multi-step overview header so only current step heading shows */
  :deep(.q-stepper__header) {
    display: none;
  }

  :deep(.q-stepper__step-inner) {
    padding: 20px;
  }
}

.step-nav {
  display: flex;
  flex-direction: column-reverse;
  align-items: stretch;
  gap: 12px;
  padding: 8px 0 0;

  @media (min-width: 600px) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}
</style>

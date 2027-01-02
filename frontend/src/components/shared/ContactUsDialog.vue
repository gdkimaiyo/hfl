<template>
  <q-dialog
    v-model="dialogOpen"
    :maximized="isMobile"
    :persistent="submitting"
    :aria-labelledby="dialogTitleId"
    @show="handleDialogShow"
    @update:model-value="handleDialogUpdate"
  >
    <q-card class="contact-dialog flex column">
      <q-card-section class="contact-dialog-header">
        <div class="row items-start justify-between no-wrap q-gutter-sm">
          <div class="min-w-0">
            <h3 :id="dialogTitleId" class="text-h6 text-weight-bold q-my-none">
              Start a conversation with HFL Team
            </h3>
            <p v-if="!submitted" class="contact-dialog-subtitle q-mb-none q-mt-xs">
              Share a bit of context up front so your message reaches the right queue: facility
              verification, coordinate updates, directory feedback, or partnership inquiries.
            </p>
          </div>
          <q-btn
            v-close-popup
            icon="close"
            flat
            round
            dense
            aria-label="Close dialog"
            class="contact-close-btn"
            :disable="submitting"
          />
        </div>
      </q-card-section>

      <q-card-section class="contact-dialog-body col">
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
            @click="resetForm(true)"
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
              <q-form ref="stepOneFormRef" class="q-gutter-md" @submit.prevent="handleStepOneNext">
                <q-input
                  v-model.trim="form.name"
                  outlined
                  dense
                  label="Your name *"
                  :maxlength="150"
                  :disable="submitting"
                  :rules="[requiredRule]"
                />
                <q-input
                  v-model.trim="form.email"
                  outlined
                  dense
                  type="email"
                  label="Email address *"
                  :maxlength="254"
                  :disable="submitting"
                  :rules="[requiredRule, emailRule]"
                />
                <q-select
                  v-model="form.county"
                  outlined
                  dense
                  clearable
                  label="County (optional)"
                  :options="counties"
                  :disable="submitting"
                />

                <q-stepper-navigation class="step-nav">
                  <span class="text-caption text-grey-6">
                    <!-- Direct email: hfl.info.ke@gmail.com -->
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
                  :options="topicOptions"
                  :disable="submitting"
                  :rules="[requiredRule]"
                />

                <q-input
                  v-if="showFacilityField"
                  v-model.trim="form.facilityName"
                  outlined
                  dense
                  label="Facility name (if applicable)"
                  :maxlength="150"
                  hint="Helps our team verify coordinates or listing changes faster"
                  :disable="submitting"
                />

                <q-input
                  v-model.trim="form.message"
                  outlined
                  type="textarea"
                  autogrow
                  :input-style="{ minHeight: '96px' }"
                  label="Details *"
                  :maxlength="5000"
                  hint="Include URLs, coordinates, or what you’d like to review"
                  :disable="submitting"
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
      </q-card-section>

      <q-card-actions v-if="submitted" align="right" class="contact-dialog-actions">
        <q-btn v-close-popup unelevated rounded no-caps color="primary" label="Done" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script lang="ts">
import { type QForm, useQuasar } from "quasar";
import { computed, defineComponent, reactive, ref, useId, watch } from "vue";
import {
  type ContactFormState,
  type InquiryTopic,
  submitInquiry,
} from "../../services/inquiry.service";
import { COUNTIES } from "../../utils/constants";

const TOPIC_OPTIONS: { label: string; value: InquiryTopic }[] = [
  { label: "Update an existing facility listing", value: "listing-update" },
  { label: "Provider registration & verification", value: "provider-onboarding" },
  { label: "Search, map, or location help", value: "support" },
  { label: "County, NGO, or data partnership", value: "partnership" },
];

const createEmptyForm = (): ContactFormState => ({
  name: "",
  email: "",
  topic: "support",
  county: null,
  facilityName: "",
  message: "",
});

export default defineComponent({
  name: "ContactUsDialog",

  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
  },

  emits: ["update:modelValue"],

  setup(props, { emit }) {
    const $q = useQuasar();
    const dialogTitleId = useId();
    const stepOneFormRef = ref<QForm | null>(null);
    const stepTwoFormRef = ref<QForm | null>(null);

    const dialogOpen = ref<boolean>(props.modelValue);
    const currentStep = ref<1 | 2>(1);
    const submitting = ref<boolean>(false);
    const submitted = ref<boolean>(false);
    const confirmationEmailSent = ref(false);

    const counties = COUNTIES;
    const form = reactive<ContactFormState>(createEmptyForm());

    const isMobile = computed<boolean>(() => $q.screen.lt.sm);

    const showFacilityField = computed<boolean>(
      () => form.topic === "listing-update" || form.topic === "provider-onboarding",
    );

    const selectedTopicLabel = computed<string>(
      () => TOPIC_OPTIONS.find((t) => t.value === form.topic)?.label ?? "inquiry",
    );

    watch(
      () => props.modelValue,
      (newVal) => {
        dialogOpen.value = newVal;
      },
    );

    const handleDialogUpdate = (val: boolean): void => {
      dialogOpen.value = val;
      emit("update:modelValue", val);
    };

    const requiredRule = (val: unknown): true | string =>
      (typeof val === "string" ? val.trim().length > 0 : Boolean(val)) || "This field is required";

    const emailRule = (val: string): true | string =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) || "Enter a valid email address";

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

    const resetForm = (clearContactInfo = false): void => {
      submitted.value = false;
      confirmationEmailSent.value = false;
      currentStep.value = 1;
      if (clearContactInfo) {
        Object.assign(form, createEmptyForm());
      } else {
        form.facilityName = "";
        form.message = "";
      }
    };

    const handleDialogShow = (): void => {
      if (submitted.value) {
        resetForm(true);
      }
    };

    return {
      dialogTitleId,
      dialogOpen,
      isMobile,
      stepOneFormRef,
      stepTwoFormRef,
      currentStep,
      submitting,
      submitted,
      confirmationEmailSent,
      topicOptions: TOPIC_OPTIONS,
      counties,
      form,
      showFacilityField,
      selectedTopicLabel,
      requiredRule,
      emailRule,
      handleStepOneNext,
      onSubmit,
      resetForm,
      handleDialogShow,
      handleDialogUpdate,
    };
  },
});
</script>

<style lang="scss" scoped>
$primary-navy: var(--q-primary, #0d1441);

.contact-dialog {
  width: 700px;
  max-width: 92vw;
  max-height: calc(100dvh - 48px);
  border-radius: 16px;
  overflow: hidden;
  background-color: #ffffff;
}

.min-w-0 {
  min-width: 0;
}

.contact-dialog-header {
  flex: 0 0 auto;
  background:
    radial-gradient(420px 160px at 95% 0%, rgba(13, 20, 65, 0.08), transparent 70%),
    linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  border-bottom: 1px solid #cbd5e1;
  color: #1e293b;
  padding: 18px 20px;
}

.contact-dialog-subtitle {
  font-size: 0.875rem;
  line-height: 1.45;
  color: #475569;
}

.contact-close-btn {
  color: #475569;
  flex: 0 0 auto;

  &:hover {
    background-color: rgba(13, 20, 65, 0.08);
    color: $primary-navy;
  }
}

.contact-dialog-body {
  flex: 1 1 auto;
  min-height: 0;
  padding: 20px;
  overflow-y: auto;
  overflow-x: clip;
  -webkit-overflow-scrolling: touch;
  background-color: #f8fafc;
}

.contact-dialog-actions {
  flex: 0 0 auto;
  padding: 12px 20px 16px;
  background-color: #f8fafc;
  border-top: 1px solid #e2e8f0;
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

  :deep(.q-stepper__header) {
    display: none;
  }

  :deep(.q-stepper__step-inner) {
    padding: 16px;

    @media (min-width: 600px) {
      padding: 20px;
    }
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

@media (max-width: 599px) {
  .contact-dialog {
    width: 100vw;
    max-width: 100vw;
    height: 100dvh;
    max-height: 100dvh;
    border-radius: 0;
  }

  .contact-dialog-body {
    padding: 16px;
  }
}
</style>

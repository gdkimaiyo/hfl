<template>
  <q-dialog
    v-model="dialogOpen"
    :maximized="isMobile"
    :persistent="isSubmitting"
    :aria-labelledby="dialogTitleId"
    @show="resetDialogState"
    @update:model-value="handleDialogUpdate"
  >
    <q-card class="facility-dialog flex column">
      <q-card-section class="facility-dialog-header">
        <div class="row items-start justify-between no-wrap q-gutter-sm">
          <div>
            <h3 :id="dialogTitleId" class="text-h6 text-weight-bold q-my-none">Add Facility</h3>
            <p
              v-if="!submitted && !verificationId"
              class="facility-dialog-subtitle q-mb-none q-mt-xs"
            >
              Enter the facility’s details and a contact email address so we can follow up on this
              request.
            </p>
          </div>
          <q-btn
            v-close-popup
            icon="close"
            flat
            round
            dense
            aria-label="Close dialog"
            class="facility-close-btn"
            :disable="isSubmitting"
          />
        </div>
      </q-card-section>

      <!-- Step 3: Submitted -->
      <template v-if="submitted">
        <q-card-section class="q-pt-lg q-pb-md col" role="status">
          <p class="text-body1 text-weight-bold text-grey-9 q-mb-xs">Request submitted</p>
          <p class="text-body2 text-grey-8 q-mb-none">
            We’ve received your facility details for admin review and approval.
          </p>
        </q-card-section>
        <q-card-actions align="right" class="facility-dialog-actions">
          <q-btn v-close-popup autofocus unelevated rounded no-caps color="primary" label="Done" />
        </q-card-actions>
      </template>

      <!-- Step 2: Email Verification -->
      <q-form
        v-else-if="isVerifyingStep && verificationId"
        @submit="verifyAndSubmit"
        class="facility-form flex column no-wrap"
      >
        <q-card-section class="facility-dialog-body col">
          <h4 class="text-subtitle1 text-weight-bold text-grey-9 q-my-none">
            Verify your contact email
          </h4>
          <p class="text-body2 text-grey-8 q-mt-xs q-mb-md">
            Enter the 6-digit code sent to
            <strong>{{ form.contactEmail.trim() }}</strong
            >. It expires in 10 minutes.
          </p>

          <div class="otp-grid" role="group" aria-label="Six-digit verification code">
            <input
              v-for="(_, index) in 6"
              :key="index"
              :ref="(el) => setOtpInputRef(el, index)"
              :value="codeDigits[index]"
              type="text"
              inputmode="numeric"
              pattern="[0-9]*"
              maxlength="6"
              :autocomplete="index === 0 ? 'one-time-code' : 'off'"
              :aria-label="`Verification digit ${index + 1} of 6`"
              :disabled="isSubmitting"
              :class="[
                'otp-box',
                { 'otp-box--filled': !!codeDigits[index], 'otp-box--error': !!submissionError },
              ]"
              @input="onOtpInput(index, $event)"
              @keydown="onOtpKeydown(index, $event)"
              @paste="onOtpPaste($event)"
            />
          </div>

          <div v-if="submissionError" class="facility-alert q-mt-md" role="alert">
            <q-icon
              name="error_outline"
              size="18px"
              class="facility-alert-icon"
              aria-hidden="true"
            />
            <span>{{ submissionError }}</span>
          </div>

          <div class="otp-resend-row q-mt-md">
            <q-btn
              flat
              dense
              no-caps
              color="primary"
              icon="refresh"
              label="Resend Verification Code"
              class="otp-resend-btn"
              :disable="isSubmitting"
              @click="requestCode(true)"
            />
          </div>
        </q-card-section>

        <q-card-actions align="between" class="facility-dialog-actions">
          <q-btn
            flat
            no-caps
            color="grey-8"
            icon="arrow_back"
            label="Edit Details"
            class="facility-secondary-btn"
            :disable="isSubmitting"
            @click="editDetails"
          />
          <q-btn
            unelevated
            rounded
            no-caps
            color="primary"
            type="submit"
            class="facility-action-btn"
            :loading="isSubmitting"
          >
            <span class="q-pl-sm">Verify & Submit Request</span>
            <template #loading>
              <q-spinner-dots class="on-left" />
              Submitting...
            </template>
          </q-btn>
        </q-card-actions>
      </q-form>

      <!-- Step 1: Facility Details Form -->
      <q-form v-else @submit="handleStepOneSubmit" class="facility-form flex column no-wrap">
        <q-card-section class="facility-dialog-body col">
          <div v-for="field in fields" :key="field.key">
            <q-select
              v-if="field.control === 'select-type'"
              v-model="form[field.key]"
              :options="facilityTypeOptions"
              :label="field.label"
              :rules="requiredRules"
              :error="!!fieldErrors[field.key]"
              :error-message="fieldErrors[field.key]"
              :disable="isSubmitting"
              @update:model-value="delete fieldErrors[field.key]"
              lazy-rules
              standout="bg-primary text-white"
              dense
              options-dense
              class="q-mb-sm"
            />

            <q-select
              v-else-if="field.control === 'select-county'"
              v-model="form[field.key]"
              :options="kenyanCounties"
              :label="field.label"
              :autocomplete="field.autocomplete"
              :rules="requiredRules"
              :error="!!fieldErrors[field.key]"
              :error-message="fieldErrors[field.key]"
              :disable="isSubmitting"
              @update:model-value="delete fieldErrors[field.key]"
              lazy-rules
              standout="bg-primary text-white"
              dense
              options-dense
              class="q-mb-sm"
            />

            <q-select
              v-else-if="field.control === 'select-level'"
              v-model="form[field.key]"
              :options="facilityLevelOptions"
              :label="field.label"
              :rules="levelRules"
              :error="!!fieldErrors[field.key]"
              :error-message="fieldErrors[field.key]"
              :disable="isSubmitting"
              emit-value
              map-options
              @update:model-value="delete fieldErrors[field.key]"
              lazy-rules
              standout="bg-primary text-white"
              dense
              options-dense
              class="q-mb-sm"
            />

            <q-input
              v-else
              v-model="form[field.key]"
              :label="field.label"
              :type="field.key === 'contactEmail' || field.key === 'email' ? 'email' : 'text'"
              :autocomplete="field.autocomplete"
              :maxlength="field.maxLength"
              :rules="getFieldRules(field.key)"
              :error="!!fieldErrors[field.key]"
              :error-message="fieldErrors[field.key]"
              :disable="isSubmitting"
              :placeholder="field.placeholder"
              @update:model-value="delete fieldErrors[field.key]"
              lazy-rules
              standout="bg-primary text-white"
              dense
              class="q-mb-sm"
            />
          </div>

          <div v-if="submissionError" class="facility-alert q-mt-xs" role="alert">
            <q-icon
              name="error_outline"
              size="18px"
              class="facility-alert-icon"
              aria-hidden="true"
            />
            <span>{{ submissionError }}</span>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="facility-dialog-actions">
          <q-btn
            unelevated
            rounded
            no-caps
            color="primary"
            type="submit"
            class="facility-action-btn"
            :loading="isSubmitting"
          >
            <span class="q-pl-sm">{{
              hasPendingVerificationForCurrentEmail ? "Continue" : "Next"
            }}</span>
            <template #loading>
              <q-spinner-dots class="on-left" />
            </template>
          </q-btn>
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script lang="ts">
import { isAxiosError } from "axios";
import { useQuasar } from "quasar";
import { computed, defineComponent, nextTick, ref, useId, watch } from "vue";
import { requestFacilityVerification, submitFacility } from "../../services/facility.service";
import type { FacilitySubmission } from "../../types/facility.types";
import { COUNTIES, FACILITY_LEVEL_OPTIONS, FACILITY_TYPE_OPTIONS } from "../../utils/constants";

type ExtendedFacilityForm = FacilitySubmission & {
  state: string;
  level: number | null;
};

type FieldErrors = Partial<Record<keyof ExtendedFacilityForm, string>>;
type FieldControl = "input" | "select-type" | "select-county" | "select-level";

interface FormFieldConfig {
  key: keyof ExtendedFacilityForm;
  label: string;
  control: FieldControl;
  maxLength?: number;
  autocomplete?: string;
  placeholder?: string;
}

const fields: FormFieldConfig[] = [
  {
    key: "name",
    label: "Facility name",
    control: "input",
    maxLength: 150,
    autocomplete: "organization",
  },
  {
    key: "type",
    label: "Facility type",
    control: "select-type",
  },
  {
    key: "level",
    label: "Facility level",
    control: "select-level",
  },
  {
    key: "state",
    label: "State / County",
    control: "select-county",
    autocomplete: "address-level1",
  },
  {
    key: "city",
    label: "Town or city",
    control: "input",
    maxLength: 100,
    autocomplete: "address-level2",
  },
  {
    key: "address",
    label: "Facility address",
    control: "input",
    maxLength: 250,
    autocomplete: "street-address",
    placeholder: "e.g. Naivasha Road",
  },
  {
    key: "email",
    label: "Facility email (optional)",
    control: "input",
    maxLength: 254,
    autocomplete: "email",
  },
  {
    key: "contactEmail",
    label: "Contact email",
    control: "input",
    maxLength: 254,
    autocomplete: "email",
  },
];

const requiredRules = [
  (value: string | null | undefined) => !!value?.trim() || "This field is required.",
];

const levelRules = [
  (value: number | null | undefined) =>
    (typeof value === "number" && value >= 1 && value <= 6) || "Facility level is required.",
];

const emailRules = [
  ...requiredRules,
  (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) || "Enter a valid email address.",
];

const optionalEmailRules = [
  (value: string | null | undefined) => {
    const trimmed = value?.trim() ?? "";
    if (!trimmed) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) || "Enter a valid email address.";
  },
];

const createEmptyForm = (): ExtendedFacilityForm => ({
  name: "",
  type: "",
  level: null,
  state: "",
  city: "",
  email: "",
  address: "",
  contactEmail: "",
});

const createEmptyDigits = (): string[] => ["", "", "", "", "", ""];

export default defineComponent({
  name: "AddFacilityDialog",

  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
  },

  emits: ["update:modelValue"],

  setup(props, { emit }) {
    const dialogTitleId = useId();
    const facilityTypeOptions = FACILITY_TYPE_OPTIONS;
    const kenyanCounties = COUNTIES;
    const facilityLevelOptions = FACILITY_LEVEL_OPTIONS;

    const dialogOpen = ref<boolean>(props.modelValue);
    const form = ref<ExtendedFacilityForm>(createEmptyForm());
    const isSubmitting = ref(false);
    const submitted = ref(false);
    const verificationId = ref("");
    const verifiedEmail = ref("");
    const isVerifyingStep = ref(false);
    const codeDigits = ref<string[]>(createEmptyDigits());
    const otpInputs = ref<(HTMLInputElement | null)[]>([]);
    const submissionError = ref("");
    const fieldErrors = ref<FieldErrors>({});

    const $q = useQuasar();
    const isMobile = computed(() => $q.screen.lt.sm);
    const code = computed(() => codeDigits.value.join(""));

    const hasPendingVerificationForCurrentEmail = computed(() => {
      const currentEmail = form.value.contactEmail.trim().toLowerCase();
      return Boolean(
        verificationId.value && verifiedEmail.value && currentEmail === verifiedEmail.value,
      );
    });

    watch(
      () => props.modelValue,
      (newVal) => {
        dialogOpen.value = newVal;
      },
    );

    const handleDialogUpdate = (val: boolean) => {
      dialogOpen.value = val;
      emit("update:modelValue", val);
    };

    const resetDialogState = () => {
      form.value = createEmptyForm();
      submitted.value = false;
      verificationId.value = "";
      verifiedEmail.value = "";
      isVerifyingStep.value = false;
      codeDigits.value = createEmptyDigits();
      submissionError.value = "";
      fieldErrors.value = {};
    };

    const setOtpInputRef = (el: unknown, index: number) => {
      otpInputs.value[index] = el instanceof HTMLInputElement ? el : null;
    };

    const focusOtpIndex = (index: number) => {
      const clamped = Math.max(0, Math.min(5, index));
      void nextTick(() => {
        otpInputs.value[clamped]?.focus();
      });
    };

    const clearCodeDigits = () => {
      codeDigits.value = createEmptyDigits();
    };

    const onOtpInput = (index: number, event: Event) => {
      const input = event.target as HTMLInputElement;
      const digitsOnly = input.value.replace(/\D/g, "");

      if (!digitsOnly) {
        codeDigits.value[index] = "";
        submissionError.value = "";
        return;
      }

      if (digitsOnly.length > 1) {
        const chars = digitsOnly.slice(0, 6 - index).split("");
        chars.forEach((char, offset) => {
          codeDigits.value[index + offset] = char;
        });
        submissionError.value = "";
        focusOtpIndex(Math.min(5, index + chars.length));
        return;
      }

      codeDigits.value[index] = digitsOnly;
      submissionError.value = "";
      if (index < 5) {
        focusOtpIndex(index + 1);
      }
    };

    const onOtpKeydown = (index: number, event: KeyboardEvent) => {
      if (event.key === "Backspace") {
        if (!codeDigits.value[index] && index > 0) {
          codeDigits.value[index - 1] = "";
          submissionError.value = "";
          focusOtpIndex(index - 1);
        } else {
          codeDigits.value[index] = "";
          submissionError.value = "";
        }
      } else if (event.key === "ArrowLeft" && index > 0) {
        event.preventDefault();
        focusOtpIndex(index - 1);
      } else if (event.key === "ArrowRight" && index < 5) {
        event.preventDefault();
        focusOtpIndex(index + 1);
      }
    };

    const onOtpPaste = (event: ClipboardEvent) => {
      event.preventDefault();
      const pasted = event.clipboardData?.getData("text")?.replace(/\D/g, "") ?? "";
      if (!pasted) return;

      const chars = pasted.slice(0, 6).split("");
      const next = createEmptyDigits();
      chars.forEach((char, idx) => {
        next[idx] = char;
      });
      codeDigits.value = next;
      submissionError.value = "";
      focusOtpIndex(Math.min(5, chars.length));
    };

    const getFieldRules = (key: keyof ExtendedFacilityForm) => {
      if (key === "email") return optionalEmailRules;
      if (key === "contactEmail") return emailRules;
      return requiredRules;
    };

    const getSubmission = (): FacilitySubmission => {
      const { name, type, level, state, city, address, email, contactEmail } = form.value;
      return {
        name: name.trim(),
        type: type.trim(),
        level,
        state: state.trim(),
        city: city.trim(),
        email: email?.trim() || "",
        address: address.trim(),
        contactEmail: contactEmail.trim(),
      };
    };

    const editDetails = () => {
      isVerifyingStep.value = false;
      submissionError.value = "";
    };

    const showDetailsErrors = (errors: FieldErrors | undefined) => {
      fieldErrors.value = {};
      for (const { key } of fields) {
        if (typeof errors?.[key] === "string") fieldErrors.value[key] = errors[key];
      }
      editDetails();
      submissionError.value = "Check the facility details and try again.";
    };

    const requestCode = async (forceResend = false) => {
      if (isSubmitting.value) return;

      const submission = getSubmission();
      const normalizedEmail = submission.contactEmail.toLowerCase();

      // Reuse existing verification session if the user went back and didn't change contactEmail
      if (!forceResend && verificationId.value && verifiedEmail.value === normalizedEmail) {
        submissionError.value = "";
        isVerifyingStep.value = true;
        focusOtpIndex(0);
        return;
      }

      isSubmitting.value = true;
      submissionError.value = "";
      fieldErrors.value = {};

      try {
        const newVerificationId = await requestFacilityVerification(submission);
        verificationId.value = newVerificationId;
        verifiedEmail.value = normalizedEmail;
        clearCodeDigits();
        isVerifyingStep.value = true;
        focusOtpIndex(0);
      } catch (error) {
        if (isAxiosError<{ data?: FieldErrors; message?: string }>(error)) {
          const response = error.response;
          if (response?.status === 400) {
            verificationId.value = "";
            verifiedEmail.value = "";
            showDetailsErrors(response.data?.data);
            return;
          }
          if (response?.status === 429 && response.data.message) {
            submissionError.value = response.data.message;
            return;
          }
        }
        submissionError.value = "We couldn’t send a verification code. Please try again.";
      } finally {
        isSubmitting.value = false;
      }
    };

    const handleStepOneSubmit = () => requestCode(false);

    const verifyAndSubmit = async () => {
      if (isSubmitting.value || !verificationId.value) return;

      if (!/^\d{6}$/.test(code.value)) {
        submissionError.value = "Please enter all 6 digits of your verification code.";
        const firstEmpty = codeDigits.value.findIndex((d) => !d);
        focusOtpIndex(firstEmpty === -1 ? 0 : firstEmpty);
        return;
      }

      isSubmitting.value = true;
      submissionError.value = "";

      try {
        await submitFacility(getSubmission(), verificationId.value, code.value);
        resetDialogState();
        submitted.value = true;
      } catch (error) {
        const response = isAxiosError<{ data?: FieldErrors }>(error) ? error.response : undefined;
        if (response?.status === 400) {
          showDetailsErrors(response.data?.data);
          return;
        }
        submissionError.value =
          response?.status === 422
            ? "This code is incorrect or no longer valid. Check it or request a new code."
            : "We couldn’t confirm your submission. Please try again.";
      } finally {
        isSubmitting.value = false;
      }
    };

    return {
      dialogTitleId,
      facilityTypeOptions,
      kenyanCounties,
      facilityLevelOptions,
      dialogOpen,
      fields,
      form,
      requiredRules,
      levelRules,
      getFieldRules,
      isSubmitting,
      submitted,
      submissionError,
      fieldErrors,
      handleDialogUpdate,
      resetDialogState,
      handleStepOneSubmit,
      requestCode,
      verifyAndSubmit,
      editDetails,
      verificationId,
      isVerifyingStep,
      hasPendingVerificationForCurrentEmail,
      codeDigits,
      setOtpInputRef,
      onOtpInput,
      onOtpKeydown,
      onOtpPaste,
      isMobile,
    };
  },
});
</script>

<style lang="scss" scoped>
$primary-navy: var(--q-primary, #0d1441);

.facility-dialog {
  width: 700px;
  max-width: 90vw;
  max-height: calc(100dvh - 48px);
  border-radius: 16px;
  overflow: hidden;
  background-color: #ffffff;
}

.facility-form {
  flex: 1 1 auto;
  min-height: 0;
  height: 100%;
}

.facility-dialog-header {
  background:
    radial-gradient(420px 160px at 95% 0%, rgba(13, 20, 65, 0.08), transparent 70%),
    linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  border-bottom: 1px solid #cbd5e1;
  color: #1e293b;
  padding: 18px 20px;
}

.facility-dialog-subtitle {
  font-size: 0.875rem;
  line-height: 1.45;
  color: #475569;
}

.facility-close-btn {
  color: #475569;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;

  &:hover {
    background-color: rgba(13, 20, 65, 0.08);
    color: $primary-navy;
  }
}

.facility-dialog-body {
  // max-height: 70vh;
  flex: 1 1 auto;
  min-height: 0;
  max-height: 65dvh;
  padding: 20px 20px 12px;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.facility-dialog-actions {
  padding: 12px 20px 18px;
  background-color: #f8fafc;
  border-top: 1px solid #e2e8f0;
  gap: 10px;
}

.facility-dialog-header,
.facility-dialog-actions {
  flex: 0 0 auto;
}

.facility-action-btn {
  font-weight: 600;
  padding: 6px 18px;
}

.facility-secondary-btn {
  font-weight: 500;
}

/* 6-Digit OTP Input Boxes */
.otp-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 48px));
  gap: 10px;
  justify-content: flex-start;
}

.otp-box {
  width: 100%;
  height: 52px;
  text-align: center;
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
  background-color: #f8fafc;
  border: 1.5px solid #cbd5e1;
  border-radius: 10px;
  outline: none;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    box-shadow 0.15s ease;

  &:focus {
    background-color: #ffffff;
    border-color: $primary-navy;
    box-shadow: 0 0 0 3px rgba(13, 20, 65, 0.14);
  }

  &.otp-box--filled {
    background-color: #ffffff;
    border-color: rgba(13, 20, 65, 0.45);
  }

  &.otp-box--error {
    background-color: #fef2f2;
    border-color: #dc2626;

    &:focus {
      box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.14);
    }
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.otp-resend-row {
  display: flex;
  align-items: center;
}

.otp-resend-btn {
  font-weight: 600;
  padding-left: 2px;
  padding-right: 6px;
}

/* Alert Banner */
.facility-alert {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 0.875rem;
  line-height: 1.45;
}

.facility-alert-icon {
  flex: none;
  margin-top: 1px;
  color: #dc2626;
}

@media (max-width: 599px) {
  .facility-dialog {
    width: 100vw !important;
    max-width: 100vw !important;
    height: 100vh !important;
    height: 100dvh !important;
    max-height: 100dvh !important;
    border-radius: 0 !important;
    display: grid !important;
    grid-template-rows: auto minmax(0, 1fr);
  }

  .facility-form {
    height: 100%;
    min-height: 0;
    display: grid !important;
    grid-template-rows: minmax(0, 1fr) auto;
  }

  .facility-dialog-body {
    max-height: none;
    // flex: 1 1 auto;
    height: 100%;
    min-height: 0;
    overflow-y: auto;
  }

  .facility-dialog-actions {
    position: sticky;
    bottom: 0;
    z-index: 1;
  }

  .otp-grid {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 8px;
  }

  .otp-box {
    height: 48px;
    font-size: 1.125rem;
  }
}
</style>

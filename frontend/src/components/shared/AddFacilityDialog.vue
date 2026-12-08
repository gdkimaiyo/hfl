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
            <p v-if="!submitted" class="facility-dialog-subtitle q-mb-none q-mt-xs">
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

      <template v-if="submitted">
        <q-card-section class="q-pt-lg q-pb-md col" role="status">
          <p class="text-body1 text-weight-bold text-grey-9 q-mb-xs">Request submitted</p>
          <p class="text-body2 text-grey-8 q-mb-none">
            We’ve received your facility details for admin review and approval.
          </p>
        </q-card-section>
        <q-card-actions align="right" class="facility-dialog-actions">
          <q-btn v-close-popup autofocus unelevated no-caps color="primary" label="Done" />
        </q-card-actions>
      </template>

      <q-form v-else @submit="submit" class="col flex column no-wrap">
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

          <div v-if="submissionError" class="text-negative text-body2 q-mt-xs" role="alert">
            {{ submissionError }}
          </div>
        </q-card-section>

        <q-card-actions align="right" class="facility-dialog-actions">
          <q-btn
            unelevated
            no-caps
            color="primary"
            type="submit"
            label="Submit Request"
            :loading="isSubmitting"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script lang="ts">
import { isAxiosError } from "axios";
import { useQuasar } from "quasar";
import { computed, defineComponent, ref, useId, watch } from "vue";
import { submitFacility } from "../../services/facility.service";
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
    const submissionError = ref("");
    const fieldErrors = ref<FieldErrors>({});

    const $q = useQuasar();
    const isMobile = computed(() => $q.screen.lt.sm);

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
      submissionError.value = "";
      fieldErrors.value = {};
    };

    const getFieldRules = (key: keyof ExtendedFacilityForm) => {
      if (key === "email") return optionalEmailRules;
      if (key === "contactEmail") return emailRules;
      return requiredRules;
    };

    const submit = async () => {
      if (isSubmitting.value) return;

      const { name, type, level, state, city, address, email, contactEmail } = form.value;
      isSubmitting.value = true;
      submissionError.value = "";
      fieldErrors.value = {};

      try {
        await submitFacility({
          name: name.trim(),
          type: type.trim(),
          level: level ?? undefined,
          state: state.trim(),
          city: city.trim(),
          email: email?.trim() || undefined,
          address: address.trim(),
          contactEmail: contactEmail.trim(),
        } as FacilitySubmission);

        form.value = createEmptyForm();
        submitted.value = true;
      } catch (error) {
        if (isAxiosError<{ data?: FieldErrors }>(error) && error.response?.status === 400) {
          const errors = error.response.data?.data;
          for (const { key } of fields) {
            if (typeof errors?.[key] === "string") {
              fieldErrors.value[key] = errors[key];
            }
          }
          submissionError.value = "Check the facility details and try again.";
        } else {
          submissionError.value =
            "We couldn’t confirm your request was received. Please try again later.";
        }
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
      submit,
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
  border-radius: 16px;
  overflow: hidden;
  background-color: #ffffff;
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
  padding: 20px 20px 12px;
  max-height: 70vh;
  overflow-y: auto;
}

.facility-dialog-actions {
  padding: 12px 20px 18px;
  background-color: #f8fafc;
  border-top: 1px solid #e2e8f0;
}

@media (max-width: 599px) {
  .facility-dialog {
    width: 100vw;
    max-width: 100vw;
    height: 100vh;
    height: 100dvh;
    max-height: 100dvh;
    border-radius: 0;
  }

  .facility-dialog-body {
    max-height: none;
    flex: 1 1 auto;
  }
}
</style>

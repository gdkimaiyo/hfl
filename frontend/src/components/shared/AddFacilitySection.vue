<template>
  <section class="add-facility-section" :aria-labelledby="sectionTitleId">
    <div class="add-facility-panel">
      <div class="facility-head">
        <span class="facility-eyebrow">Facility Listing</span>
        <h2 :id="sectionTitleId" class="facility-title">Owner of a healthcare facility?</h2>
        <p class="facility-subtitle">
          If your facility is missing from the directory, submit its details and our team will
          verify and publish it.
        </p>
      </div>

      <ol class="facility-steps">
        <li v-for="(step, index) in steps" :key="step.title">
          <span class="step-index" aria-hidden="true">{{ index + 1 }}</span>
          <div class="step-copy">
            <strong>{{ step.title }}</strong>
            <p>{{ step.body }}</p>
          </div>
        </li>
      </ol>

      <div class="facility-actions">
        <q-btn
          unelevated
          rounded
          no-caps
          color="primary"
          icon="add_business"
          label="Add Facility"
          class="facility-primary-btn"
          @click="dialogOpen = true"
        />
      </div>
    </div>

    <AddFacilityDialog v-model="dialogOpen" />
  </section>
</template>

<script lang="ts">
import { defineComponent, ref, useId } from "vue";
import AddFacilityDialog from "./AddFacilityDialog.vue";

interface CtaStep {
  title: string;
  body: string;
}

const steps: CtaStep[] = [
  {
    title: "Fill in the form",
    body: "Provide your facility’s name, type, town or city, street address, and contact email.",
  },
  {
    title: "Verify your contact email",
    body: "Enter the six-digit code sent to your email to submit your request.",
  },
  {
    title: "Admin review and approval",
    body: "Our team verifies the submitted details and publishes approved facilities to the directory.",
  },
];

export default defineComponent({
  name: "AddFacilitySection",

  components: {
    AddFacilityDialog,
  },

  setup() {
    const sectionTitleId = useId();
    const dialogOpen = ref(false);

    return {
      sectionTitleId,
      steps,
      dialogOpen,
    };
  },
});
</script>

<style lang="scss" scoped>
$primary-navy: var(--q-primary, #0d1441);

.add-facility-section {
  background:
    radial-gradient(640px 280px at 92% 0%, rgba(13, 20, 65, 0.06), transparent 65%),
    linear-gradient(165deg, #ffffff 0%, #f8fafc 100%);
  border: 1px solid #e2e8f0;
  box-shadow: 0 12px 30px rgba(13, 20, 65, 0.05);
}

.add-facility-panel {
  border-radius: 24px;
  padding: clamp(32px, 5vw, 56px);

  width: 100%;
  max-width: 1200px;
  margin: 96px auto 128px;
  padding: 0 24px;
  box-sizing: border-box;
}

.facility-eyebrow {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: $primary-navy;
  background-color: rgba(13, 20, 65, 0.07);
  padding: 4px 10px;
  border-radius: 999px;
  margin-bottom: 10px;
}

.facility-title {
  margin: 0;
  font-size: clamp(1.35rem, 2.4vw, 1.75rem);
  font-weight: 700;
  line-height: 1.25;
  color: #1e293b;
}

.facility-subtitle {
  margin: 8px 0 0;
  max-width: 62ch;
  font-size: 0.95rem;
  line-height: 1.55;
  color: #475569;
}

.facility-steps {
  list-style: none;
  margin: 32px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.facility-steps li {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 18px 20px;
  border-radius: 14px;
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    border-color: rgba(13, 20, 65, 0.28);
    box-shadow: 0 6px 18px rgba(13, 20, 65, 0.05);
  }
}

.step-index {
  flex: none;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background-color: rgba(13, 20, 65, 0.08);
  border: 1px solid rgba(13, 20, 65, 0.2);
  color: $primary-navy;
  font-weight: 700;
  font-size: 0.9rem;
}

.step-copy strong {
  display: block;
  font-size: 0.98rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 4px;
}

.step-copy p {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.5;
  color: #64748b;
}

.facility-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-top: 32px;
}

.facility-primary-btn {
  font-weight: 600;
  padding: 8px 20px;
}

@media (max-width: 768px) {
  .add-facility-section {
    margin: 0 auto 0;
    padding: 0 0;
  }

  .add-facility-panel {
    margin: 64px auto 128px;
  }

  .facility-steps {
    grid-template-columns: 1fr;
    gap: 14px;
    margin-top: 24px;
  }

  .facility-actions {
    margin-top: 24px;
  }
}
</style>

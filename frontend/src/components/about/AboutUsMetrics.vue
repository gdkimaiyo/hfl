<template>
  <section class="metrics-band">
    <div class="main-page">
      <div class="row q-col-gutter-md metrics-row q-mb-xl">
        <div
          v-for="metric in coverageMetrics"
          :key="metric.label"
          class="col-6 col-md-3 metric-col"
        >
          <div class="metric-box q-pa-md rounded-borders">
            <div class="metric-value text-weight-bold">{{ metric.value }}</div>
            <div class="text-subtitle2 text-weight-medium text-grey-9 q-mt-xs">
              {{ metric.label }}
            </div>
            <div class="text-caption text-grey-7 q-mt-xs">
              {{ metric.detail }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { defineComponent } from "vue";

interface CoverageMetric {
  value: string;
  label: string;
  detail: string;
}

export default defineComponent({
  name: "AboutUsMetrics",

  setup() {
    const coverageMetrics: CoverageMetric[] = [
      {
        value: "47",
        label: "Kenyan Counties",
        detail: "Structured county & location filtering",
      },
      {
        value: "Levels 1–6",
        label: "Care Spectrum",
        detail: "From community clinics to referral hospitals",
      },
      {
        value: "15 → 30 km",
        label: "Dynamic Radius",
        detail: "Auto-expands in lower-density areas",
      },
      {
        value: "Public & Private",
        label: "Ownership Views",
        detail: "Side-by-side search, map sync & routes",
      },
    ];

    return {
      coverageMetrics,
    };
  },
});
</script>

<style lang="scss" scoped>
.metrics-band {
  width: 100%;
  min-width: 0;
  padding: 24px 16px;
  overflow-x: clip;
  background-color: #f8fafc;
  border-bottom: 1px solid #e2e8f0;

  @media (min-width: 768px) {
    padding: 32px 24px;
  }
}

.main-page {
  width: 100%;
  min-width: 0;
  max-width: 1172px;
  margin: 0 auto;
}

.metrics-row {
  min-width: 0;
}

.metric-col {
  min-width: 0;
}

.metric-box {
  height: 100%;
  min-width: 0;
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  overflow-wrap: anywhere;
  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease,
    transform 0.25s ease;

  &:hover {
    border-color: #cbd5e1;
    box-shadow: 0 8px 20px rgba(13, 20, 65, 0.06);
    transform: translateY(-2px);
  }
}

.metric-value {
  font-size: clamp(1.15rem, 2vw, 1.5rem);
  line-height: 1.2;
  color: #2233a1;
}
</style>

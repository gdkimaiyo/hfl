<template>
  <section class="timeline-band">
    <div class="main-page">
      <div class="eyebrow text-uppercase text-weight-bold q-mb-xs">Our Journey</div>
      <h2 class="timeline-heading text-weight-bold text-grey-9 q-mt-none q-mb-lg">
        Product Milestones
      </h2>

      <q-timeline :layout="layout" color="primary" class="q-ma-none">
        <q-timeline-entry
          v-for="step in milestones"
          :key="step.phase"
          :title="step.title"
          :subtitle="step.phase"
          :side="step.side"
        >
          <p class="text-body2 text-grey-8 q-mb-md">
            {{ step.summary }}
          </p>
        </q-timeline-entry>
      </q-timeline>
    </div>
  </section>
</template>

<script lang="ts">
import { useQuasar } from "quasar";
import { computed, defineComponent } from "vue";

interface MilestoneItem {
  phase: string;
  title: string;
  side: "left" | "right";
  summary: string;
}

export default defineComponent({
  name: "MilestoneTimelines",

  setup() {
    const $q = useQuasar();

    const layout = computed<"dense" | "comfortable" | "loose">(() =>
      $q.screen.lt.sm ? "dense" : $q.screen.lt.md ? "comfortable" : "loose",
    );

    const milestones: MilestoneItem[] = [
      {
        phase: "Foundation",
        title: "Geospatial Discovery & Hero Proximity Map",
        side: "right",
        summary:
          "Launched core location fallbacks, top-suggested facility previews and responsive Mapbox rendering.",
      },
      {
        phase: "Directory & Filters",
        title: "Multi-Attribute Search & Facility Media",
        side: "left",
        summary:
          "Added ownership and facility-type filters, preview imagery and synchronized list or map states.",
      },
      {
        phase: "Provider Onboarding",
        title: "Verified Submissions & Admin Review",
        side: "right",
        summary:
          "Introduced structured Kenya county and Level 1–6 registration with verification and coordinate review.",
      },
    ];

    return {
      milestones,
      layout,
    };
  },
});
</script>

<style lang="scss" scoped>
.timeline-band {
  width: 100%;
  min-width: 0;
  padding: 56px 16px;
  overflow-x: clip;
  background-color: #f8fafc;
  border-top: 1px solid #e2e8f0;

  @media (min-width: 768px) {
    padding: 80px 24px;
  }
}

.main-page {
  width: 100%;
  min-width: 0;
  max-width: 1172px;
  margin: 0 auto;
  overflow-wrap: anywhere;
}

.eyebrow {
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  color: #2233a1;
  text-align: center;
}

.timeline-heading {
  font-size: clamp(1.5rem, 3vw, 2.125rem);
  line-height: 1.2;
  text-align: center;
}

@media only screen and (max-width: 575px) {
  .eyebrow,
  .timeline-heading {
    text-align: left;
  }
}
</style>

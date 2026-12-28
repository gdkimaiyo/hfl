<template>
  <section class="our-mission text-white">
    <div class="main-page text-center">
      <div class="eyebrow text-uppercase text-weight-bold q-mb-md">Our Mission</div>

      <h2 class="mission-statement text-weight-medium q-mt-none q-mb-lg">
        Bridge the gap between community need and verified facility access through resilient mapping
        and transparent directory data.
      </h2>

      <div class="mission-divider q-mx-auto q-mb-md" />

      <p class="mission-note text-body2 q-ma-none">
        <strong>Note:</strong> HFL is a discovery and navigation directory—not a medical advisory or
        emergency ambulance dispatch service.
      </p>
    </div>
  </section>
</template>

<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  name: "OurMission",
});
</script>

<style lang="scss" scoped>
.our-mission {
  width: 100%;
  min-width: 0;
  padding: 56px 16px;
  overflow-x: clip;
  background: linear-gradient(135deg, #0d1441 0%, #2233a1 100%);

  @media (min-width: 768px) {
    padding: 84px 24px;
  }
}

.main-page {
  width: 100%;
  min-width: 0;
  max-width: 920px;
  margin: 0 auto;
  overflow-wrap: anywhere;
}

.eyebrow {
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  color: #cbd5e1;
}

.mission-statement {
  font-size: clamp(1.45rem, 3.2vw, 2.35rem);
  line-height: 1.25;
  letter-spacing: -0.015em;
  color: #ffffff;
}

.mission-divider {
  width: 72px;
  height: 1px;
  background-color: rgba(255, 255, 255, 0.35);
}

.mission-note {
  max-width: 64ch;
  margin: 0 auto;
  line-height: 1.6;
  color: #e2e8f0;
}
</style>

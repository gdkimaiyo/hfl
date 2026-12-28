<template>
  <q-page class="about-page column bg-white">
    <!-- Hero -->
    <AboutUsHero />

    <!-- Metrics -->
    <AboutUsMetrics />

    <!-- Mission -->
    <OurMission />

    <!-- Our Story -->
    <OurStory />

    <!-- Engagements -->
    <EngagementEcosystem />

    <!-- Milestones Timeline -->
    <MilestoneTimelines />
  </q-page>
</template>

<script lang="ts">
import { defineComponent } from "vue";

// Components
import AboutUsHero from "../components/about/AboutUsHero.vue";
import AboutUsMetrics from "../components/about/AboutUsMetrics.vue";
import OurMission from "../components/about/OurMission.vue";
import OurStory from "../components/about/OurStory.vue";
import EngagementEcosystem from "../components/about/EngagementEcosystem.vue";
import MilestoneTimelines from "../components/about/MilestoneTimelines.vue";

export default defineComponent({
  name: "AboutUs",

  components: {
    AboutUsHero,
    AboutUsMetrics,
    OurMission,
    OurStory,
    EngagementEcosystem,
    MilestoneTimelines,
  },
});
</script>

<style lang="scss" scoped>
.about-page {
  overflow-x: clip;
  min-width: 0;
}
</style>

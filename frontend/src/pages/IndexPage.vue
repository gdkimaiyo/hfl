<template>
  <q-page class="column">
    <HeroSection />
    <StatsSection />

    <FacilitiesNearMe />
    <HowItWorksSection />
    <AddFacilitySection />
    <FAQs />
  </q-page>
</template>

<script lang="ts">
import { defineComponent } from "vue";

// Components
import HeroSection from "../components/home/HeroSection.vue";
import StatsSection from "../components/home/StatsSection.vue";
import FacilitiesNearMe from "../components/home/FacilitiesNearMe.vue";
import AddFacilitySection from "../components/shared/AddFacilitySection.vue";
import HowItWorksSection from "../components/home/HowItWorksSection.vue";
import FAQs from "../components/home/FAQs.vue";

export default defineComponent({
  name: "IndexPage",

  components: {
    HeroSection,
    StatsSection,
    FacilitiesNearMe,
    HowItWorksSection,
    AddFacilitySection,
    FAQs,
  },
});
</script>

<style lang="scss" scoped>
@media only screen and (max-width: 600px) {
}
</style>

<template>
  <q-page class="help-page column bg-white">
    <HelpPageHero />

    <div id="contact-us" class="contact-section">
      <ContactUs />
    </div>

    <div id="faqs-section" class="help-section">
      <FAQs />
    </div>
  </q-page>
</template>

<script lang="ts">
import { defineComponent } from "vue";

// Components
import HelpPageHero from "../components/help/HelpPageHero.vue";
import ContactUs from "../components/help/ContactUs.vue";
import FAQs from "../components/home/FAQs.vue";

export default defineComponent({
  name: "HelpPage",

  components: {
    HelpPageHero,
    ContactUs,
    FAQs,
  },
});
</script>

<style lang="scss" scoped>
.help-page {
  width: 100%;
  min-width: 0;
  overflow-x: clip;
}

.contact-section {
  padding-top: 56px;
}

.contact-section,
.help-section {
  width: 100%;
  min-width: 0;
  overflow-x: clip;
}

@media only screen and (max-width: 768px) {
  .contact-section {
    padding-top: 18px;
  }
}
</style>

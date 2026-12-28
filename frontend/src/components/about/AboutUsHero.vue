<template>
  <section class="about-hero text-white flex items-center">
    <div class="main-page">
      <div class="eyebrow text-uppercase text-weight-bold q-mb-md">
        About Health Facility Locator
      </div>

      <h1 class="about-hero-heading text-weight-bold q-mt-none q-mb-md">
        Making Trusted Healthcare Discovery Effortless Across Kenya.
      </h1>

      <p class="text-body1 text-grey-2 q-mb-lg hero-lead">
        HFL is a geospatial web application that helps people locate public and private healthcare
        facilities, evaluate proximity and navigate with confidence—while giving providers a clear
        path to register and maintain accurate listings.
      </p>

      <div class="row q-gutter-sm">
        <q-btn
          color="white"
          text-color="dark"
          rounded
          unelevated
          no-caps
          class="q-px-lg q-py-sm"
          :to="{ name: 'facilities' }"
        >
          <span class="q-pr-xs">Explore Facilities</span>
          <q-icon name="north_east" size="16px" />
        </q-btn>

        <!-- <q-btn color="white" outline rounded no-caps class="q-px-lg q-py-sm" :to="{ name: 'faqs' }">
          <span class="q-pr-xs">Read FAQs</span>
          <q-icon name="arrow_forward" size="16px" />
        </q-btn> -->
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  name: "AboutUsHero",
});
</script>

<style lang="scss" scoped>
.about-hero {
  width: 100%;
  min-height: 440px;
  padding: 48px 16px;
  background:
    linear-gradient(180deg, rgba(13, 20, 65, 0.82) 0%, rgba(15, 23, 42, 0.72) 100%),
    url("../../assets/facilities/general_image.jpeg") center / cover no-repeat;
  border-bottom: 1px solid #e2e8f0;

  @media (min-width: 1024px) {
    min-height: 540px;
    padding: 72px 24px;
  }
}

.main-page {
  width: 100%;
  max-width: 1172px;
  margin: 0 auto;
}

.eyebrow {
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  color: #cbd5e1;
}

.about-hero-heading {
  font-size: 2rem;
  line-height: 1.15;
  max-width: 22ch;

  @media (min-width: 768px) {
    font-size: 3rem;
  }
}

.hero-lead {
  max-width: 62ch;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .about-hero {
    padding-top: 36px;
    padding-bottom: 56px;
  }
}
</style>

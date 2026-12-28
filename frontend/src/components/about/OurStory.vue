<template>
  <section class="our-story">
    <div class="main-page">
      <div class="row q-mb-xl q-col-gutter-xl items-center">
        <div class="col-12 col-md-7">
          <div class="eyebrow text-uppercase text-weight-bold q-mb-xs">Our Story</div>
          <h2 class="story-heading text-weight-bold text-grey-9 q-mt-none q-mb-md">
            Built for Real-World Connectivity, not Ideal Conditions.
          </h2>
          <p class="text-body1 text-grey-8 q-mb-md">
            Finding care is rarely just a search query—it depends on whether a facility is public or
            private, what level of care it provides, how far it is along actual roads, and whether
            the map still works when GPS permissions are denied or network requests slow down.
          </p>
          <p class="text-body1 text-grey-8 q-mb-none">
            HFL pairs multi-attribute directory filtering and synchronized map/list views with
            defensive fallbacks: IP-assisted country detection, cached geolocation, progressive
            radius expansion, and administrative verification before new listings go live.
          </p>
        </div>

        <div class="image-section col-12 col-md-5">
          <q-img
            alt="Our Story Image"
            src="../../assets/about/sunrise-forever-child.jpg"
            height="300px"
            class="rounded-borders our-story-img"
            fit="cover"
          />
        </div>
      </div>
    </div>

    <q-separator class="main-page" />

    <div class="main-page">
      <div class="our-story-power-ups q-mt-xl text-white q-pa-lg rounded-borders">
        <h3 class="text-h5 text-weight-bold q-mt-none q-mb-lg">What Powers Every Listing</h3>

        <div class="row q-col-gutter-md">
          <div v-for="pillar in dataPillars" :key="pillar" class="col-12 col-sm-6">
            <q-card flat class="pillar-card full-height q-pa-md rounded-borders">
              <div class="row no-wrap items-start q-gutter-x-sm">
                <q-icon name="check_circle" color="white" size="20px" class="q-mt-xs shrink-0" />
                <div class="text-body2 text-white">{{ pillar }}</div>
              </div>
            </q-card>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  name: "OurStory",

  setup() {
    const dataPillars: string[] = [
      "Ownership, facility type, and county/town filters with server-side pagination",
      "Synchronized map markers, route drawing, and skeleton-backed loading states",
      "Email verification plus admin review and coordinate checks before publishing a new healthcare facility",
      "Direct update channel via hfl.info.ke@gmail.com for listing corrections",
    ];

    return {
      dataPillars,
    };
  },
});
</script>

<style lang="scss" scoped>
.our-story {
  width: 100%;
  min-width: 0;
  padding: 56px 16px;
  overflow-x: clip;

  @media (min-width: 768px) {
    padding: 80px 24px;
  }
}

.main-page {
  width: 100%;
  min-width: 0;
  max-width: 1172px;
  margin: 0 auto;
}

.eyebrow {
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  color: #2233a1;
}

.story-heading {
  font-size: clamp(1.5rem, 3vw, 2.125rem);
  line-height: 1.2;
}

.our-story-img {
  transition: transform 0.3s ease;
}

.image-section:hover .our-story-img {
  transform: scale(1.01);
}

.our-story-power-ups {
  background: linear-gradient(135deg, #0d1441 0%, #2233a1 100%);
}

.pillar-card {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  transition: transform 0.3s ease;

  &:hover {
    transform: scale(1.01);
  }
}

.shrink-0 {
  flex-shrink: 0;
}
</style>

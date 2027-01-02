<template>
  <section class="help-hero text-white flex items-center">
    <div class="main-page">
      <div class="row items-center q-col-gutter-lg help-hero-row">
        <div class="col-12 col-md-8 help-hero-col">
          <h1 class="help-hero-heading text-weight-bold q-mt-none q-mb-md">
            Get Answers Fast, or Talk to Us.
          </h1>

          <p class="text-body1 text-grey-2 q-mb-lg hero-lead">
            Whether you are troubleshooting location search, requesting a correction for a listed
            facility, or exploring a partner integration, you can send us an inquiry or browse the
            FAQs.
          </p>

          <div class="row q-gutter-sm">
            <q-btn
              color="white"
              text-color="dark"
              rounded
              unelevated
              no-caps
              class="q-px-lg q-py-sm"
              label="Contact Us"
              @click="scrollTo('contact-us')"
            />
            <q-btn
              color="white"
              outline
              rounded
              no-caps
              class="q-px-lg q-py-sm"
              label="Browse FAQs"
              @click="scrollTo('faqs-section')"
            />
          </div>
        </div>

        <div class="col-12 col-md-4 help-hero-col">
          <q-card flat bordered class="scope-card q-pa-lg rounded-borders">
            <div class="scope-label text-caption text-uppercase text-weight-bold q-mb-xs">
              Emergency Notice
            </div>
            <p class="text-subtitle2 text-weight-medium text-grey-9 q-mb-sm">
              HFL cannot handle medical emergencies or dispatch ambulances.
            </p>
            <q-separator class="q-my-sm" />
            <div class="text-caption text-grey-7">
              For urgent care, contact local emergency services or go to the nearest hospital
              emergency department immediately.
            </div>
          </q-card>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  name: "HelpPageHero",

  setup() {
    const scrollTo = (id: string): void => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return {
      scrollTo,
    };
  },
});
</script>

<style lang="scss" scoped>
.help-hero {
  width: 100%;
  min-width: 0;
  min-height: 420px;
  padding: 48px 16px;
  overflow-x: clip;
  background:
    linear-gradient(180deg, rgba(13, 20, 65, 0.82) 0%, rgba(15, 23, 42, 0.72) 100%),
    url("../../assets/facilities/help_page_image.jpeg") center / cover no-repeat;
  border-bottom: 1px solid #e2e8f0;

  @media (min-width: 1024px) {
    min-height: 480px;
    padding: 72px 24px;
  }
}

.main-page {
  width: 100%;
  min-width: 0;
  max-width: 1162px;
  margin: 0 auto;
  overflow-wrap: anywhere;
}

.help-hero-row,
.help-hero-col {
  min-width: 0;
}

.help-hero-heading {
  font-size: clamp(1.85rem, 4vw, 3rem);
  line-height: 1.15;
}

.hero-lead {
  max-width: 62ch;
  line-height: 1.6;
}

.scope-card {
  background-color: #f1f5f9;
  border-color: #cbd5e1;
}

.scope-label {
  color: #2233a1;
  letter-spacing: 0.06em;
}

@media only screen and (max-width: 768px) {
  .help-hero-col {
    margin-top: 18px;
  }
}
</style>

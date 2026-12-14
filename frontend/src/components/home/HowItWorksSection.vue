<template>
  <section id="how-it-works" class="how-it-works q-mt-xl q-py-xl bg-grey-1">
    <div class="container">
      <!-- Section Header -->
      <div class="text-center q-mb-xl">
        <!-- <div class="text-overline text-primary text-weight-bold">Simple &amp; Fast</div> -->
        <div class="q-my-md">
          <q-badge outline color="primary" class="text-weight-bold q-px-sm q-py-xs">
            Simple &amp; Fast
          </q-badge>
        </div>
        <h2 class="text-h4 text-bold text-primary q-mt-xs q-mb-sm">How It Works</h2>
        <p class="text-body1 text-grey-7 q-mx-auto" style="max-width: 600px">
          Find nearby public and private health facilities in Kenya, review key details and get
          directions in three quick steps.
        </p>
      </div>

      <!-- Steps Grid -->
      <div class="row q-col-gutter-lg">
        <div v-for="step in steps" :key="step.number" class="col-12 col-md-4">
          <q-card flat bordered class="step-card full-height column justify-between q-pa-lg">
            <div>
              <div class="row items-center justify-between q-mb-md">
                <q-avatar
                  color="primary"
                  text-color="white"
                  size="48px"
                  font-size="20px"
                  :icon="step.icon"
                />
                <q-badge outline color="primary" class="text-weight-bold q-px-sm q-py-xs">
                  Step {{ step.number }}
                </q-badge>
              </div>

              <div class="text-h6 text-bold text-grey-9 q-mb-sm">
                {{ step.title }}
              </div>
              <p class="text-body2 text-grey-7 q-mb-none">
                {{ step.description }}
              </p>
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
  name: "HowItWorksSection",

  setup() {
    const steps = [
      {
        number: "01",
        icon: "gps_fixed",
        title: "Share Location or Browse",
        description:
          "Use your current location to spot nearby facilities right away, or browse public and private options across Kenya.",
      },
      {
        number: "02",
        icon: "fact_check",
        title: "Check Details & Distance",
        description:
          "Compare how far each facility is in kilometers along with available services, contact info, capacity and accepted insurance.",
      },
      {
        number: "03",
        icon: "directions",
        title: "Get Real-Time Navigation",
        description:
          "Pick the facility that fits your needs and head straight there with live directions. You can also check similar facilities nearby.",
      },
    ];

    return {
      steps,
    };
  },
});
</script>

<style lang="scss" scoped>
.container {
  max-width: 1200px;
  margin: 0 auto 64px;
  padding-left: 24px;
  padding-right: 24px;
}

.step-card {
  border-radius: 16px;
  background: #ffffff;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.step-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
}

@media (max-width: 768px) {
  .container {
    margin: 0 auto 24px;
  }
}
</style>

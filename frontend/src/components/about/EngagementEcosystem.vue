<template>
  <section class="engagement-ecosystem">
    <div class="main-page">
      <div class="eyebrow text-uppercase text-weight-bold q-mb-xs">Ecosystem</div>
      <h2 class="ecosystem-heading text-weight-bold text-grey-9 q-mt-none q-mb-lg">
        How HFL Serves the Community
      </h2>

      <div class="row q-col-gutter-lg">
        <div
          v-for="audience in audiences"
          :key="audience.title"
          class="col-12 col-md-4 ecosystem-col"
        >
          <q-card
            flat
            bordered
            class="ecosystem-card full-height q-pa-lg rounded-borders column justify-between"
          >
            <div>
              <div class="icon-badge q-mb-md flex items-center justify-center">
                <q-icon :name="audience.icon" size="24px" />
              </div>
              <div class="text-h6 text-weight-bold text-grey-9 q-mb-xs">
                {{ audience.title }}
              </div>
              <p class="text-body2 text-grey-8 q-mb-md">
                {{ audience.description }}
              </p>
            </div>

            <div>
              <q-btn
                flat
                no-caps
                class="ecosystem-cta q-px-sm text-weight-bold"
                :label="audience.ctaLabel"
                :icon-right="audience.actionIcon"
                @click="handleAudienceAction(audience.action)"
              />
            </div>
          </q-card>
        </div>
      </div>
    </div>

    <AddFacilityDialog v-model="dialogOpen" />
  </section>
</template>

<script lang="ts">
import { defineComponent, ref } from "vue";
import { useRouter } from "vue-router";

// Components
import AddFacilityDialog from "../shared/AddFacilityDialog.vue";

interface AudienceCard {
  icon: string;
  title: string;
  description: string;
  ctaLabel: string;
  actionIcon: string;
  action: "facilities" | "register" | "contact";
}

export default defineComponent({
  name: "EngagementEcosystem",

  components: {
    AddFacilityDialog,
  },

  setup() {
    const router = useRouter();
    const dialogOpen = ref<boolean>(false);

    const audiences: AudienceCard[] = [
      {
        icon: "travel_explore",
        title: "Patients & Families",
        description:
          "Compare nearby options, check distances, toggle between list and map layouts, and open turn-by-turn routes.",
        ctaLabel: "Browse Directory",
        actionIcon: "north_east",
        action: "facilities",
      },
      {
        icon: "add_business",
        title: "Healthcare Providers",
        description:
          "Submit hospitals, clinics, maternity homes, or diagnostic centers with level, county and contact details for review.",
        ctaLabel: "Register a Facility",
        actionIcon: "add",
        action: "register",
      },
      {
        icon: "verified_user",
        title: "Partners & Updates",
        description:
          "Flag outdated coordinates, hours, or services so community records stay accurate across counties.",
        ctaLabel: "Contact HFL",
        actionIcon: "arrow_forward",
        action: "contact",
      },
    ];

    const handleAudienceAction = (action: AudienceCard["action"]): void => {
      if (action === "facilities") {
        void router.push({ name: "facilities" });
      } else if (action === "register") {
        dialogOpen.value = true;
      } else {
        window.location.href = "mailto:hfl.info.ke@gmail.com?subject=HFL%20Listing%20Update";
      }
    };

    return {
      audiences,
      dialogOpen,
      handleAudienceAction,
    };
  },
});
</script>

<style lang="scss" scoped>
.engagement-ecosystem {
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
  overflow-wrap: anywhere;
}

.ecosystem-col {
  min-width: 0;
}

.eyebrow {
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  color: #2233a1;
}

.ecosystem-heading {
  font-size: clamp(1.5rem, 3vw, 2.125rem);
  line-height: 1.2;
}

.ecosystem-card {
  border-color: #e2e8f0;
  background-color: #ffffff;
  transition:
    transform 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: #cbd5e1;
    box-shadow: 0 10px 24px rgba(13, 20, 65, 0.06);
  }
}

.icon-badge {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background-color: rgba(34, 51, 161, 0.08);
  color: #2233a1;
}

.ecosystem-cta {
  color: #2233a1;

  &:hover {
    color: #0d1441;
  }
}
</style>

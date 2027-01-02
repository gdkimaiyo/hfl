<template>
  <section id="faq" class="faq-section q-py-xl q-px-md bg-grey-1">
    <div class="container">
      <div class="faq-hero q-pb-xl q-mb-xl">
        <div class="text-overline text-uppercase text-weight-bold" style="color: #2233a1">
          Help &amp; Support
        </div>
        <h2 class="text-h3 text-bold text-grey-9 q-mt-xs q-mb-md">Frequently Asked Questions</h2>
        <p class="text-body1 text-grey-7 q-mb-none" style="max-width: 680px">
          Answers about Health Facility Locator (HFL). How we help you discover public and private
          healthcare facilities across Kenya, check proximity and list your facility. Can't find
          what you need?
          <a
            @click="contactUsDialogOpen = true"
            class="text-primary text-weight-medium cursor-pointer faq-inline-link"
          >
            Contact Our Team.
          </a>
        </p>
      </div>

      <div class="row q-col-gutter-xl items-start">
        <aside class="col-12 col-md-4 sticky-sidebar">
          <div class="jump-nav-card q-pa-lg">
            <div class="text-subtitle2 text-bold text-grey-9 q-mb-md">Jump to a Section</div>

            <q-list dense padding class="q-pa-none">
              <q-item
                v-for="cat in faqCategories"
                :key="cat.id"
                clickable
                v-ripple
                :active="activeCategory === cat.id"
                active-class="jump-link-active"
                class="jump-link rounded-borders q-mb-xs"
                @click="scrollToSection(cat.id)"
              >
                <q-item-section avatar style="min-width: 32px">
                  <q-icon :name="cat.icon" size="18px" />
                </q-item-section>
                <q-item-section class="text-body2">
                  {{ cat.title }}
                </q-item-section>
              </q-item>
            </q-list>

            <q-separator class="q-my-md" />

            <q-input
              v-model="faqSearch"
              dense
              outlined
              rounded
              clearable
              bg-color="white"
              placeholder="Filter questions..."
            >
              <template #prepend>
                <q-icon name="search" size="18px" />
              </template>
            </q-input>
          </div>
        </aside>

        <div class="col-12 col-md-8">
          <div
            v-if="filteredCategories.length === 0"
            class="text-center q-pa-xl bg-white rounded-borders bordered-box"
          >
            <q-icon name="search_off" size="40px" color="grey-5" class="q-mb-sm" />
            <div class="text-subtitle1 text-bold text-grey-8">No matching questions found</div>
            <p class="text-body2 text-grey-6 q-mb-md">
              Try a different keyword or clear your search filter.
            </p>
            <q-btn
              unelevated
              rounded
              no-caps
              color="primary"
              label="Clear Filter"
              @click="faqSearch = ''"
            />
          </div>

          <div
            v-for="(category, idx) in filteredCategories"
            :key="category.id"
            :id="category.id"
            class="faq-category-block"
            :class="{ 'q-mb-xl': idx !== filteredCategories.length - 1 }"
          >
            <div class="row items-center q-mb-md">
              <q-avatar
                size="34px"
                color="primary"
                text-color="white"
                :icon="category.icon"
                class="q-mr-sm"
              />
              <h3 class="text-h5 text-bold text-grey-9 q-my-none">
                {{ category.title }}
              </h3>
            </div>

            <div class="faq-group-card bg-white">
              <div v-for="(item, qIdx) in category.items" :key="item.question">
                <q-expansion-item
                  group="hfl-faq"
                  :default-opened="idx === 0 && qIdx === 0"
                  header-class="q-py-md q-px-lg text-subtitle1 text-weight-medium text-grey-9"
                  expand-icon-class="text-primary"
                >
                  <template #header>
                    <q-item-section>
                      {{ item.question }}
                    </q-item-section>
                  </template>

                  <q-card flat class="bg-transparent">
                    <q-card-section
                      class="q-pt-none q-pb-lg q-px-lg text-body2 text-grey-7 faq-answer"
                    >
                      {{ item.answer }}
                    </q-card-section>
                  </q-card>
                </q-expansion-item>

                <q-separator v-if="qIdx !== category.items.length - 1" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="q-mt-xl q-pt-lg">
        <div class="text-h6 text-bold text-grey-9 q-mb-md">
          Ready to explore or partner with HFL?
        </div>

        <div class="row q-col-gutter-lg">
          <div class="col-12 col-md-4">
            <q-card flat bordered class="action-card full-height column justify-between q-pa-lg">
              <div>
                <div class="icon-badge q-mb-md flex items-center justify-center">
                  <q-icon name="local_hospital" size="24px" />
                </div>
                <div class="text-subtitle1 text-bold text-grey-9 q-mb-xs">
                  Browse All Facilities
                </div>
                <p class="text-body2 text-grey-7">
                  Filter public and private facilities across all 47 Kenyan counties by type, town,
                  or proximity.
                </p>
              </div>
              <div>
                <q-btn
                  flat
                  no-caps
                  icon-right="north_east"
                  label="Explore Directory"
                  class="cta-btn q-px-sm text-weight-bold"
                  to="/facilities"
                />
              </div>
            </q-card>
          </div>

          <div class="col-12 col-md-4">
            <q-card flat bordered class="action-card full-height column justify-between q-pa-lg">
              <div>
                <div class="icon-badge q-mb-md flex items-center justify-center">
                  <q-icon name="add_business" size="24px" />
                </div>
                <div class="text-subtitle1 text-bold text-grey-9 q-mb-xs">
                  Register a Healthcare Facility
                </div>
                <p class="text-body2 text-grey-7">
                  Own or manage a hospital, clinic, dispensary, or lab? Submit your details so
                  patients can find you.
                </p>
              </div>
              <div>
                <q-btn
                  flat
                  no-caps
                  class="cta-btn q-px-sm text-weight-bold"
                  @click.stop="dialogOpen = true"
                >
                  <q-icon name="add" class="q-pr-xs" />
                  List your Facility
                </q-btn>
              </div>
            </q-card>
          </div>

          <div class="col-12 col-md-4">
            <q-card flat bordered class="action-card full-height column justify-between q-pa-lg">
              <div>
                <div class="icon-badge q-mb-md flex items-center justify-center">
                  <q-icon name="support_agent" size="24px" />
                </div>
                <div class="text-subtitle1 text-bold text-grey-9 q-mb-xs">
                  Report an Update or Contact Us
                </div>
                <p class="text-body2 text-grey-7">
                  Spotted outdated contact info, coordinates, or facility details? Let our team know
                  so we can verify it.
                </p>
              </div>
              <div>
                <q-btn
                  flat
                  no-caps
                  icon-right="arrow_forward"
                  label="Contact HFL Team"
                  class="cta-btn q-px-sm text-weight-bold"
                  @click="contactUsDialogOpen = true"
                />
              </div>
            </q-card>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <AddFacilityDialog v-model="dialogOpen" />
    <ContactUsDialog v-model="contactUsDialogOpen" />
  </section>
</template>

<script lang="ts">
import { computed, defineComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";

// Components
import AddFacilityDialog from "../shared/AddFacilityDialog.vue";
import ContactUsDialog from "../shared/ContactUsDialog.vue";

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqCategory {
  id: string;
  title: string;
  icon: string;
  items: FaqItem[];
}

export default defineComponent({
  name: "FAQs",

  components: {
    AddFacilityDialog,
    ContactUsDialog,
  },

  setup() {
    const activeCategory = ref<string>("about-hfl");
    const faqSearch = ref<string>("");
    const dialogOpen = ref(false);
    const contactUsDialogOpen = ref(false);

    let observer: IntersectionObserver | null = null;
    let isManualScrolling = false;
    let scrollTimeout: ReturnType<typeof setTimeout> | null = null;

    const faqCategories: FaqCategory[] = [
      {
        id: "about-hfl",
        title: "About Health Facility Locator",
        icon: "info",
        items: [
          {
            question: "What is Health Facility Locator (HFL)?",
            answer:
              "Health Facility Locator (HFL) is a geospatial web application built to help people across Kenya quickly discover nearby public and private healthcare facilities, review key facility information, and get real-time navigation directions.",
          },
          {
            question: "Is HFL free for patients and visitors to use?",
            answer:
              "Yes. Searching the directory, checking distances, viewing facility details, and generating map routes are completely free for the public.",
          },
          {
            question: "What types of healthcare facilities are listed on HFL?",
            answer:
              "HFL covers a wide spectrum of Kenyan healthcare providers, from Level 1 to Level 6, including Hospitals, Health Centres, Medical Clinics, Dispensaries, Maternity Homes, Nursing Homes, Specialized Care Centres and Diagnostic or Laboratory Centres.",
          },
          {
            question: "Does HFL provide medical advice or emergency dispatch?",
            answer:
              "No. HFL is a facility discovery and navigation directory, not a medical service or ambulance dispatch platform. In a life-threatening emergency, please contact emergency services or visit the nearest hospital emergency department immediately.",
          },
        ],
      },
      {
        id: "location-search",
        title: "Location, Search & Distance",
        icon: "my_location",
        items: [
          {
            question: 'How does "Facilities Near Me" calculate distance?',
            answer:
              "When you allow browser location access, HFL calculates the distance in kilometers from your coordinates to each facility and sorts results from closest to furthest. By default, it searches within a 15 km radius and automatically expands to 50 km in lower-density areas so you still see nearby options.",
          },
          {
            question: "What happens if I deny location permission or browse from outside Kenya?",
            answer:
              "You can still browse and search the full directory. If location access is turned off, HFL displays top suggested facilities across Kenya and lets you filter manually by county, town, ownership (public or private), and facility type.",
          },
          {
            question: "How can I filter facilities to match what I need?",
            answer:
              "In the All Facilities page/directory, you can combine keyword search (by facility name, town, county, address, or postal code) with filters for ownership (Public, Private, or Both), facility type and city or town, e.t.c",
          },
        ],
      },
      {
        id: "navigation-details",
        title: "Navigation & Facility Details",
        icon: "directions",
        items: [
          {
            question: "How do I get directions to a facility?",
            answer:
              "Click any facility card or map marker to preview it on the map, or open its full details page. When your location is enabled, HFL draws a route directly on the map; if location is disabled, you can use the Drive Directions button on the details page.",
          },
          {
            question: "What information is shown on a facility’s details page?",
            answer:
              "Each facility page displays an interactive location map, address, county/town, ownership status (public or private), facility level, contact details, services offered, insurance coverage where available, and up to three similar nearby facilities.",
          },
        ],
      },
      {
        id: "providers",
        title: "For Healthcare Providers",
        icon: "add_business",
        items: [
          {
            question: "How do I list my hospital, clinic, or diagnostic center on HFL?",
            answer:
              'Click any "Add Facility" or "List your Facility" button in the directory or above to open the submission form. You will enter your facility’s name, type, level (1–6), ownership status, address, county, and contact information, followed by quick email verification.',
          },
          {
            question: "How are submitted facilities verified before going live?",
            answer:
              "Every submission goes through email verification and administrative review, including confirming the facility’s details and map coordinates, before it is published to the live directory.",
          },
          {
            question: "How can I update details for an existing facility?",
            answer:
              "If your facility is already listed and needs updated phone numbers, services, accepted insurance, or corrected map coordinates, reach out to us via 'Contact Us' form or email us at hfl.info.ke@gmail.com with the facility name and requested changes.",
          },
        ],
      },
    ];

    const filteredCategories = computed(() => {
      const query = faqSearch.value.trim().toLowerCase();
      if (!query) return faqCategories;

      return faqCategories
        .map((cat) => ({
          ...cat,
          items: cat.items.filter(
            (item) =>
              item.question.toLowerCase().includes(query) ||
              item.answer.toLowerCase().includes(query),
          ),
        }))
        .filter((cat) => cat.items.length > 0);
    });

    const setupScrollSpy = () => {
      if (observer) {
        observer.disconnect();
      }

      observer = new IntersectionObserver(
        (entries) => {
          if (isManualScrolling) return;

          // Pick the intersecting section closest to the top reading zone
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

          if (visible.length > 0 && visible[0]?.target.id) {
            activeCategory.value = visible[0].target.id;
          }
        },
        {
          // Offset top by ~96px for fixed header, and trigger when section enters top 35% of screen
          root: null,
          rootMargin: "-96px 0px -60% 0px",
          threshold: 0,
        },
      );

      filteredCategories.value.forEach((cat) => {
        const el = document.getElementById(cat.id);
        if (el) observer?.observe(el);
      });
    };

    const scrollToSection = (id: string) => {
      activeCategory.value = id;
      isManualScrolling = true;

      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        isManualScrolling = false;
      }, 700);

      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    onMounted(() => {
      setupScrollSpy();
    });

    // Re-attach observer whenever search filtering adds/removes category blocks
    watch(filteredCategories, async () => {
      await nextTick();
      setupScrollSpy();
    });

    onBeforeUnmount(() => {
      if (observer) observer.disconnect();
      if (scrollTimeout) clearTimeout(scrollTimeout);
    });

    return {
      faqCategories,
      activeCategory,
      faqSearch,
      filteredCategories,
      scrollToSection,
      dialogOpen,
      contactUsDialogOpen,
    };
  },
});
</script>

<style lang="scss" scoped>
.container {
  max-width: 1172px;
  margin: 0 auto;
  padding-left: 12px;
  padding-right: 16px;
}

.faq-hero {
  border-bottom: 1px solid #e2e8f0;
}

.faq-inline-link {
  text-decoration: none;
  border-bottom: 1px solid currentColor;
}

.sticky-sidebar {
  position: sticky;
  top: 88px;
}

@media (max-width: 1023px) {
  .sticky-sidebar {
    position: static;
  }
}

.jump-nav-card {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 16px;
}

.jump-link {
  color: #475569;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.jump-link-active {
  background: #ffffff;
  color: var(--q-primary);
  font-weight: 600;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
}

.faq-category-block {
  scroll-margin-top: 96px;
}

.faq-group-card {
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  overflow: hidden;
}

.faq-answer {
  line-height: 1.65;
}

.bordered-box {
  border: 1px solid #e2e8f0;
  border-radius: 16px;
}

.action-card {
  border-radius: 16px;
  background: #ffffff;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.action-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
}

.icon-badge {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background-color: rgba(34, 51, 161, 0.08);
  color: #2233a1;
}

.cta-btn {
  color: #2233a1;

  &:hover {
    color: #0d1441;
  }
}

@media (max-width: 768px) {
  .container {
    margin: 0 auto 24px;
    padding-left: 8px;
    padding-right: 8px;
  }
}
</style>

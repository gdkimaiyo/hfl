<template>
  <q-page class="facility-details-page">
    <!-- Full-width top map directly below navbar -->
    <FacilityLocationMap
      v-if="facility"
      ref="mapComponentRef"
      :key="facility._id + ':' + (coordinates?.join(',') ?? '')"
      :coordinates="coordinates"
      :facility-info="facilityMapMeta"
      :user-location="userLocation"
      :auto-route-trigger="autoRouteTrigger"
      @ready-change="mapReady = $event"
      @route-loading="loadingRoute = $event"
      @route-status="directionsMessage = $event"
    />

    <!-- Centered 1200px container for everything below the map -->
    <div class="details-container">
      <div class="action-bar row items-center justify-between q-gutter-sm q-mt-md q-mb-lg">
        <q-btn
          flat
          no-caps
          color="primary"
          icon="arrow_back"
          label="Go back"
          @click="handleGoBack"
        />

        <q-btn
          v-if="!userLocation && coordinates"
          unelevated
          no-caps
          rounded
          color="primary"
          icon="directions_car"
          :disable="!mapReady"
          :loading="loadingRoute"
          @click="triggerDirections"
        >
          <span class="q-pl-sm">Get Driving Directions</span>
          <template #loading>
            <q-spinner-facebook class="on-left" />
            Processing...
          </template>
        </q-btn>
      </div>

      <!-- States -->
      <div v-if="isPending" role="status" class="q-py-md">
        <span>Loading facility details…</span>
        <q-skeleton type="text" width="65%" height="48px" />
        <q-skeleton type="rect" height="240px" class="q-mt-md rounded-borders" />
      </div>

      <section v-else-if="isUnavailable" class="detail-section" role="status">
        <h1 class="text-h5 q-mt-none q-mb-sm">Facility not found</h1>
        <p class="text-body2 q-mb-none">This facility listing is unavailable.</p>
      </section>

      <section v-else-if="isError" class="detail-section" role="alert">
        <h1 class="text-h5 q-mt-none q-mb-sm">Unable to load facility details</h1>
        <p class="text-body2">Try again to load the listing.</p>
        <q-btn
          outline
          no-caps
          color="primary"
          icon="refresh"
          label="Retry"
          :loading="isFetching"
          @click="refetch()"
        />
      </section>

      <!-- Facility header & details -->
      <template v-else-if="facility">
        <header class="facility-header q-mb-lg">
          <div>
            <h1 class="facility-name q-mt-none q-mb-sm">
              {{ facility.properties.name || facility.name }}
            </h1>
            <div class="row items-center q-gutter-sm">
              <q-badge v-if="facility.properties.type" outline color="primary">
                {{ facility.properties.type }}
              </q-badge>
              <q-badge v-if="facility.properties.isPrivate != null" color="primary">
                {{ facility.properties.isPrivate ? "Private" : "Public" }}
              </q-badge>
              <q-badge v-if="facility.properties.level != null" outline color="primary">
                Level {{ facility.properties.level }}
              </q-badge>
            </div>
          </div>

          <q-img
            v-if="facility.properties.image"
            class="facility-photo rounded-borders shadow-1"
            :src="getFacilityImage(facility.properties.image)"
            :alt="facility.properties.name || facility.name"
            height="180px"
            fit="cover"
          />
        </header>

        <div class="detail-grid">
          <section class="detail-section" aria-labelledby="facility-contact-title">
            <h2 id="facility-contact-title" class="section-heading q-mt-none q-mb-md">
              Address and contact
            </h2>
            <dl class="detail-facts q-mb-none">
              <div>
                <dt>Physical address</dt>
                <dd>{{ physicalAddress || missing }}</dd>
              </div>
              <div v-if="facility.properties.mailingAddress || facility.properties.postalCode">
                <dt>Mailing address</dt>
                <dd>{{ mailingAddress }}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd v-if="facility.properties.phone">
                  <a :href="`tel:${facility.properties.phone}`">{{ facility.properties.phone }}</a>
                </dd>
                <dd v-else>{{ missing }}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd v-if="facility.properties.email">
                  <a :href="`mailto:${facility.properties.email}`">{{
                    facility.properties.email
                  }}</a>
                </dd>
                <dd v-else>{{ missing }}</dd>
              </div>
            </dl>
          </section>

          <section class="detail-section" aria-labelledby="facility-capacity-title">
            <h2 id="facility-capacity-title" class="section-heading q-mt-none q-mb-md">Capacity</h2>
            <dl class="detail-facts q-mb-none">
              <div>
                <dt>Inpatient capacity</dt>
                <dd>{{ facility.properties.capacity?.inpatient ?? missing }}</dd>
              </div>
              <div>
                <dt>Outpatient capacity per day</dt>
                <dd>{{ facility.properties.capacity?.outpatient ?? missing }}</dd>
              </div>
            </dl>
          </section>

          <section class="detail-section" aria-labelledby="facility-services-title">
            <h2 id="facility-services-title" class="section-heading q-mt-none q-mb-md">Services</h2>
            <ul v-if="facility.services?.length" class="service-list q-mb-none">
              <li v-for="(service, index) in facility.services" :key="index">
                <h3 class="text-subtitle1 text-weight-bold q-my-none text-grey-9">
                  {{ service.name }}
                </h3>
                <p v-if="service.description" class="q-mb-xs text-body2 text-grey-8">
                  {{ service.description }}
                </p>
                <ul v-if="service.offers?.length" class="q-pl-lg q-mb-none text-body2">
                  <li v-for="(offer, offerIndex) in service.offers" :key="offerIndex">
                    {{ offer }}
                  </li>
                </ul>
              </li>
            </ul>
            <p v-else class="text-body2 q-mb-none">{{ missing }}</p>
          </section>

          <section class="detail-section" aria-labelledby="facility-insurance-title">
            <h2 id="facility-insurance-title" class="section-heading q-mt-none q-mb-md">
              Accepted insurance
            </h2>
            <ul v-if="facility.properties.insurances?.length" class="q-mb-none q-pl-lg text-body2">
              <li v-for="(insurance, index) in facility.properties.insurances" :key="index">
                {{ insurance }}
              </li>
            </ul>
            <p v-else class="text-body2 q-mb-none">{{ missing }}</p>
          </section>
        </div>

        <!-- Similar facilities 3 only -->
        <section class="similar-section q-mt-xl" aria-labelledby="similar-facilities-title">
          <div class="row items-center justify-between q-mb-md">
            <h2 id="similar-facilities-title" class="section-heading q-my-none">
              Similar facilities
            </h2>
          </div>

          <div class="similar-grid">
            <article
              v-for="item in similarFacilities"
              :key="item.id"
              class="similar-card"
              @click="openSimilarFacility(item.id)"
            >
              <q-img
                :src="item.image"
                :alt="item.name"
                height="200px"
                fit="cover"
                class="similar-card-img"
              />
              <div class="q-pa-md">
                <div class="row items-center q-gutter-xs q-mb-xs">
                  <q-badge outline color="primary">{{ item.type }}</q-badge>
                  <q-badge color="primary">
                    {{ item.isPrivate ? "Private" : "Public" }}
                  </q-badge>
                  <q-badge v-if="item.level" outline color="primary">
                    Level {{ item.level }}
                  </q-badge>
                </div>

                <h3 class="text-subtitle1 text-weight-bold q-mt-xs q-mb-xs text-grey-9">
                  {{ item.name }}
                </h3>
                <p class="text-caption text-grey-7 q-mb-sm">
                  {{ item.address }}
                </p>
                <div class="text-caption text-weight-medium text-primary">View details →</div>
              </div>
            </article>
          </div>
        </section>
      </template>
    </div>
  </q-page>
</template>

<script lang="ts">
import { useQuery } from "@tanstack/vue-query";
import { isAxiosError } from "axios";
import { useQuasar } from "quasar";
import { computed, defineComponent, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import FacilityLocationMap from "../components/facilities/FacilityLocationMap.vue";
import { getFacilityDetails } from "../services/facility.service";
import type { FacilityMapMeta } from "../types/facility.types";
import type { Coordinates } from "../types/user.types";
import { getFacilityImage } from "../utils/helpers";

interface SimilarFacilityDummy {
  id: string;
  name: string;
  type: string;
  level?: number;
  isPrivate: boolean;
  address: string;
  image: string;
}

const DUMMY_SIMILAR_FACILITIES: SimilarFacilityDummy[] = [
  {
    id: "sim-1",
    name: "Westlands Care & Diagnostics Centre",
    type: "Diagnostic Centre",
    level: 4,
    isPrivate: true,
    address: "Waiyaki Way, Westlands, Nairobi",
    image:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "sim-2",
    name: "Parklands Community Health Clinic",
    type: "Health Centre",
    level: 3,
    isPrivate: false,
    address: "3rd Parklands Ave, Nairobi",
    image:
      "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "sim-3",
    name: "Kilimani Specialist & Maternity Hospital",
    type: "Hospital",
    level: 5,
    isPrivate: true,
    address: "Argwings Kodhek Rd, Kilimani, Nairobi",
    image:
      "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=800&q=80",
  },
];

export default defineComponent({
  name: "FacilityDetailsPage",

  components: { FacilityLocationMap },

  props: {
    id: { type: String, required: true },
  },

  setup(props) {
    const router = useRouter();
    const mapComponentRef = ref<InstanceType<typeof FacilityLocationMap> | null>(null);
    const mapReady = ref(false);
    const loadingRoute = ref(false);
    const directionsMessage = ref("");
    const autoRouteTrigger = ref(0);
    const userLocation = ref<Coordinates | null>(null);

    const $q = useQuasar();

    const queryKey = computed(() => ["facility-details", props.id]);
    const {
      data: facility,
      error,
      isError,
      isPending,
      isFetching,
      refetch,
    } = useQuery({
      queryKey,
      queryFn: ({ signal }) => getFacilityDetails(props.id, signal),
      retry: (failureCount, requestError) =>
        failureCount < 1 && !isUnavailableResponse(requestError),
    });

    function isUnavailableResponse(requestError: unknown) {
      return (
        isAxiosError(requestError) &&
        (requestError.response?.status === 404 || requestError.response?.status === 400)
      );
    }

    const isUnavailable = computed(() => isUnavailableResponse(error.value));

    const physicalAddress = computed(() => {
      const location = facility.value?.properties;
      if (!location) return "";
      return [location.address, location.city, location.state, location.country]
        .filter((part, index, parts) => part && parts.indexOf(part) === index)
        .join(", ");
    });

    const mailingAddress = computed(() => {
      const location = facility.value?.properties;
      return [location?.mailingAddress, location?.postalCode].filter(Boolean).join(", ");
    });

    const coordinates = computed<Coordinates | null>(() => {
      const point = facility.value?.geometry?.coordinates;
      if (!point || point.length !== 2) return null;
      const [longitude, latitude] = point;
      if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return null;
      if (Math.abs(longitude) > 180 || Math.abs(latitude) > 90) return null;
      return point;
    });

    const facilityMapMeta = computed<FacilityMapMeta | null>(() => {
      if (!facility.value) return null;
      const imageUrl = facility.value.properties.image
        ? getFacilityImage(facility.value.properties.image)
        : undefined;

      return {
        name: facility.value.properties.name || facility.value.name || "Facility",
        address: physicalAddress.value,
        ...(imageUrl ? { imageUrl } : {}),
      };
    });

    const similarFacilities = computed(() => DUMMY_SIMILAR_FACILITIES.slice(0, 3));

    const handleGoBack = () => {
      if (window.history.length > 1 && window.history.state?.back) {
        router.back();
      } else {
        void router.push({ name: "facilities" });
      }
    };

    const triggerDirections = () => {
      mapComponentRef.value?.requestDrivingDirections();
    };

    const openSimilarFacility = (similarId: string) => {
      void router.push({ name: "facility-details", params: { id: similarId } });
    };

    const showNotif = (message: string) => {
      $q.notify({
        message,
        icon: "announcement",
        position: "center",
      });
    };

    watch(directionsMessage, (val) => {
      if (val) {
        showNotif(val);
      }
    });

    onMounted(async () => {
      if (!navigator.geolocation) return;
      try {
        const perm = await navigator.permissions?.query({ name: "geolocation" });
        if (perm?.state === "granted") {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              userLocation.value = [pos.coords.longitude, pos.coords.latitude];
              autoRouteTrigger.value += 1;
            },
            () => {
              // Ignore silent background read failure
            },
            { enableHighAccuracy: true, timeout: 8000 },
          );
        }
      } catch {
        // Fallback to user clicking "Get driving directions"
      }
    });

    return {
      facility,
      isError,
      isPending,
      isFetching,
      isUnavailable,
      refetch,
      physicalAddress,
      mailingAddress,
      coordinates,
      facilityMapMeta,
      similarFacilities,
      userLocation,
      mapComponentRef,
      mapReady,
      loadingRoute,
      directionsMessage,
      autoRouteTrigger,
      getFacilityImage,
      handleGoBack,
      triggerDirections,
      openSimilarFacility,
      missing: "Not yet provided",
    };
  },
});
</script>

<style lang="scss" scoped>
.facility-details-page {
  width: 100%;
  padding-top: 0;
  padding-bottom: 56px;
}

.details-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
}

.facility-header {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: space-between;
  align-items: center;
}

.facility-name {
  color: var(--q-primary);
  font-size: clamp(1.8rem, 5vw, 2.75rem);
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: normal;
  overflow-wrap: anywhere;
}

.section-heading {
  color: var(--q-primary);
  font-size: 1.2rem;
  font-weight: 700;
}

.facility-photo {
  width: min(100%, 320px);
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.detail-section {
  padding: 20px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow-wrap: anywhere;
}

.detail-facts {
  display: grid;
  gap: 12px;

  dt {
    font-weight: 600;
    color: #334155;
  }

  dd {
    margin: 0;
    color: #0f172a;
  }

  a {
    color: var(--q-primary);
    font-weight: 500;
  }
}

.service-list {
  display: grid;
  gap: 14px;
  list-style: none;
  padding: 0;
}

.similar-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.similar-card {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  background: #ffffff;
  cursor: pointer;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease,
    border-color 0.15s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(13, 20, 65, 0.08);
    border-color: var(--q-primary);
  }
}

@media (max-width: 900px) {
  .similar-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .detail-grid,
  .similar-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

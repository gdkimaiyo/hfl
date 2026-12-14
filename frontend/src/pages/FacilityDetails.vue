<template>
  <q-page class="facility-details-page">
    <!-- Map Section -->
    <div v-if="isInitialLoading" class="full-bleed-map-skeleton" role="status">
      <q-skeleton type="rect" animation="wave" class="hero-map-skeleton" />
    </div>
    <FacilityLocationMap
      v-else-if="facility"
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

    <div class="details-container">
      <div class="action-bar row items-center justify-between q-gutter-sm q-mt-md q-mb-lg">
        <a type="button" class="go-back-btn" @click="handleGoBack">
          <q-icon name="arrow_back" size="18px" class="q-pr-xs" color="primary" />
          Go Back
        </a>

        <q-btn
          v-if="!userLocation && coordinates"
          unelevated
          no-caps
          rounded
          color="primary"
          icon="directions_car"
          :disable="!mapReady || isInitialLoading"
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

      <!-- Skeleton Loading State -->
      <template v-if="isInitialLoading">
        <div class="details-section q-mb-lg" role="status" aria-label="Loading facility details">
          <!-- Left: Services & Photo Skeleton -->
          <div class="facility-services">
            <q-skeleton type="text" width="70%" height="40px" animation="wave" class="q-mb-sm" />
            <div class="row items-center q-gutter-sm q-mb-md">
              <q-skeleton type="QBadge" width="90px" height="22px" animation="wave" />
              <q-skeleton type="QBadge" width="68px" height="22px" animation="wave" />
              <q-skeleton type="QBadge" width="76px" height="22px" animation="wave" />
            </div>

            <q-skeleton
              type="text"
              width="140px"
              height="28px"
              animation="wave"
              class="q-mt-lg q-mb-md"
            />

            <div class="service-list q-mb-lg">
              <div v-for="n in 3" :key="'svc-skel-' + n" class="service-item">
                <q-skeleton
                  type="text"
                  width="45%"
                  height="22px"
                  animation="wave"
                  class="q-mb-xs"
                />
                <q-skeleton
                  type="text"
                  width="90%"
                  height="16px"
                  animation="wave"
                  class="q-mb-xs"
                />
                <q-skeleton type="text" width="72%" height="16px" animation="wave" />
              </div>
            </div>

            <q-separator class="q-mb-lg" />
            <q-skeleton type="rect" animation="wave" class="facility-photo rounded-borders" />
          </div>

          <!-- Right: Contact, Capacity & Insurance Skeleton -->
          <aside class="facility-more-info" aria-label="Loading additional facility information">
            <div class="more-info-item">
              <q-skeleton type="text" width="65%" height="26px" animation="wave" class="q-mb-md" />
              <div class="detail-facts">
                <div v-for="c in 3" :key="'contact-skel-' + c" class="contact-row items-center">
                  <q-skeleton type="circle" size="18px" animation="wave" class="contact-icon" />
                  <q-skeleton type="text" width="80%" height="16px" animation="wave" class="col" />
                </div>
              </div>
            </div>

            <div class="more-info-item">
              <q-skeleton type="text" width="45%" height="26px" animation="wave" class="q-mb-md" />
              <div class="capacity-list">
                <div v-for="cap in 2" :key="'cap-skel-' + cap" class="capacity-row">
                  <q-skeleton type="text" width="45%" height="16px" animation="wave" />
                  <q-skeleton type="text" width="22%" height="18px" animation="wave" />
                </div>
              </div>
            </div>

            <div class="more-info-item">
              <q-skeleton type="text" width="60%" height="26px" animation="wave" class="q-mb-md" />
              <div class="insurance-list">
                <q-skeleton
                  v-for="ins in 4"
                  :key="'ins-skel-' + ins"
                  type="QBadge"
                  width="78px"
                  height="28px"
                  animation="wave"
                />
              </div>
            </div>
          </aside>
        </div>

        <!-- Similar Facilities Skeleton -->
        <section class="similar-section q-mt-xl" aria-label="Loading similar facilities">
          <div class="row items-center justify-between q-mb-md">
            <q-skeleton type="text" width="200px" height="28px" animation="wave" />
          </div>

          <div class="similar-grid">
            <div v-for="card in 3" :key="'sim-skel-' + card" class="similar-card">
              <q-skeleton type="rect" height="200px" animation="wave" />
              <div class="q-pa-md">
                <div class="row items-center q-gutter-xs q-mb-sm">
                  <q-skeleton type="QBadge" width="84px" height="20px" animation="wave" />
                  <q-skeleton type="QBadge" width="60px" height="20px" animation="wave" />
                </div>
                <q-skeleton
                  type="text"
                  width="85%"
                  height="22px"
                  animation="wave"
                  class="q-mb-xs"
                />
                <q-skeleton
                  type="text"
                  width="65%"
                  height="16px"
                  animation="wave"
                  class="q-mb-sm"
                />
                <q-skeleton type="text" width="32%" height="16px" animation="wave" />
              </div>
            </div>
          </div>
        </section>
      </template>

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

      <template v-else-if="facility">
        <div class="details-section q-mb-lg">
          <div class="facility-services" aria-labelledby="facility-services-title">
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

            <h2 id="facility-services-title" class="section-heading q-mt-lg q-mb-md">Services</h2>
            <ul v-if="facility.services?.length" class="service-list q-mb-lg">
              <li v-for="(service, index) in facility.services" :key="index" class="service-item">
                <h3 class="text-subtitle1 text-weight-bold q-my-none text-grey-9">
                  {{ service.name }}
                </h3>
                <p v-if="service.description" class="q-mt-xs q-mb-xs text-body2 text-grey-8">
                  {{ service.description }}
                </p>
                <ul v-if="service.offers?.length" class="q-pl-lg q-mb-none text-body2 text-grey-8">
                  <li v-for="(offer, offerIndex) in service.offers" :key="offerIndex">
                    {{ offer }}
                  </li>
                </ul>
              </li>
            </ul>
            <p v-else class="text-body2 text-grey-7 q-mb-lg">{{ missing }}</p>

            <template v-if="facility.properties.image">
              <q-separator class="q-mb-lg" />
              <q-img
                class="facility-photo rounded-borders shadow-1"
                :src="getFacilityImage(facility.properties.image)"
                :alt="facility.properties.name || facility.name"
                fit="cover"
              />
            </template>
          </div>

          <aside class="facility-more-info" aria-label="Additional facility information">
            <div class="more-info-item" aria-labelledby="facility-contact-title">
              <h2 id="facility-contact-title" class="section-heading q-mt-none q-mb-md">
                Address and Contact
              </h2>
              <dl class="detail-facts q-mb-none">
                <div class="contact-row">
                  <q-icon name="place" size="18px" color="primary" class="contact-icon" />
                  <dd>{{ physicalAddress || missing }}</dd>
                </div>

                <div
                  v-if="facility.properties.mailingAddress || facility.properties.postalCode"
                  class="contact-row"
                >
                  <q-icon
                    name="markunread_mailbox"
                    size="18px"
                    color="primary"
                    class="contact-icon"
                  />
                  <dd>{{ mailingAddress }}</dd>
                </div>

                <div class="contact-row">
                  <q-icon name="phone" size="18px" color="primary" class="contact-icon" />
                  <dd v-if="facility.properties.phone">
                    <a :href="`tel:${facility.properties.phone}`">{{
                      facility.properties.phone
                    }}</a>
                  </dd>
                  <dd v-else>{{ missing }}</dd>
                </div>

                <div class="contact-row">
                  <q-icon name="email" size="18px" color="primary" class="contact-icon" />
                  <dd v-if="facility.properties.email">
                    <a :href="`mailto:${facility.properties.email}`">{{
                      facility.properties.email
                    }}</a>
                  </dd>
                  <dd v-else>{{ missing }}</dd>
                </div>
              </dl>
            </div>

            <div class="more-info-item" aria-labelledby="facility-capacity-title">
              <h2 id="facility-capacity-title" class="section-heading q-mt-none q-mb-md">
                Capacity
              </h2>
              <dl class="capacity-list q-mb-none">
                <div class="capacity-row">
                  <dt>Inpatient Beds</dt>
                  <dd class="capacity-value">
                    {{ facility.properties.capacity?.inpatient ?? missing }}
                  </dd>
                </div>
                <div class="capacity-row">
                  <dt>Outpatient / Day</dt>
                  <dd class="capacity-value">
                    {{ facility.properties.capacity?.outpatient ?? missing }}
                  </dd>
                </div>
              </dl>
            </div>

            <div class="more-info-item" aria-labelledby="facility-insurance-title">
              <h2 id="facility-insurance-title" class="section-heading q-mt-none q-mb-md">
                Accepted Insurance
              </h2>
              <ul v-if="facility.properties.insurances?.length" class="insurance-list q-mb-none">
                <li
                  v-for="(insurance, index) in facility.properties.insurances"
                  :key="index"
                  class="insurance-chip"
                >
                  {{ insurance }}
                </li>
              </ul>
              <p v-else class="text-body2 text-grey-7 q-mb-none">{{ missing }}</p>
            </div>
          </aside>
        </div>

        <!-- Similar facilities (up to 3) -->
        <section class="similar-section q-mt-xl" aria-labelledby="similar-facilities-title">
          <div class="row items-center justify-between q-mb-md">
            <h2 id="similar-facilities-title" class="section-heading q-my-none">
              Similar facilities
            </h2>
          </div>

          <div
            v-if="similarPending"
            class="similar-grid"
            role="status"
            aria-label="Finding similar facilities"
          >
            <div v-for="card in 3" :key="'sim-pending-' + card" class="similar-card">
              <q-skeleton type="rect" height="200px" animation="wave" />
              <div class="q-pa-md">
                <q-skeleton
                  type="text"
                  width="80%"
                  height="20px"
                  animation="wave"
                  class="q-mb-xs"
                />
                <q-skeleton type="text" width="60%" height="16px" animation="wave" />
              </div>
            </div>
          </div>
          <div v-else-if="similarError" role="alert" class="text-body2 text-grey-7">
            <p class="q-mb-sm">Unable to load similar facilities.</p>
            <q-btn
              outline
              no-caps
              color="primary"
              label="Retry"
              :loading="similarFetching"
              @click="refetchSimilar()"
            />
          </div>
          <p v-else-if="!similarFacilities?.length" class="text-body2 text-grey-7 q-mb-none">
            No similar facilities found.
          </p>
          <div v-else class="similar-grid">
            <router-link
              v-for="item in similarFacilities"
              :key="item._id"
              :to="{ name: 'facility-details', params: { id: item._id } }"
              class="similar-card"
            >
              <q-img
                v-if="item.properties.image"
                :src="getFacilityImage(item.properties.image)"
                alt=""
                height="200px"
                fit="cover"
                class="similar-card-img"
              />
              <div v-else class="similar-card-placeholder flex flex-center" aria-hidden="true">
                <q-icon name="local_hospital" size="36px" color="grey-6" />
              </div>
              <div class="q-pa-md">
                <div class="row items-center q-gutter-xs q-mb-xs">
                  <q-badge outline color="primary">{{ item.properties.type }}</q-badge>
                  <q-badge v-if="item.properties.isPrivate != null" color="primary">
                    {{ item.properties.isPrivate ? "Private" : "Public" }}
                  </q-badge>
                  <q-badge v-if="item.properties.level" outline color="primary">
                    Level {{ item.properties.level }}
                  </q-badge>
                </div>

                <h3 class="text-subtitle1 text-weight-bold q-mt-xs q-mb-xs text-grey-9">
                  {{ item.properties.name || item.name }}
                </h3>
                <p class="text-caption text-grey-7 q-mb-sm">
                  {{ [item.properties.address, item.properties.city].filter(Boolean).join(", ") }}
                </p>
                <div class="text-caption text-weight-medium text-primary">View details →</div>
              </div>
            </router-link>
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
import { getFacilityDetails, getSimilarFacilities } from "../services/facility.service";
import type { FacilityMapMeta } from "../types/facility.types";
import type { Coordinates } from "../types/user.types";
import { getFacilityImage } from "../utils/helpers";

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

    const isInitialLoading = computed(() => isPending.value);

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

    const similarQueryKey = computed(() => ["similar-facilities", props.id] as const);
    const {
      data: similarFacilities,
      isPending: similarPending,
      isError: similarError,
      isFetching: similarFetching,
      refetch: refetchSimilar,
    } = useQuery({
      queryKey: similarQueryKey,
      queryFn: ({ queryKey: [, id], signal }) => getSimilarFacilities(id, signal),
      enabled: computed(() => !!facility.value),
    });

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
      isInitialLoading,
      isUnavailable,
      refetch,
      physicalAddress,
      mailingAddress,
      coordinates,
      facilityMapMeta,
      similarFacilities,
      similarPending,
      similarError,
      similarFetching,
      refetchSimilar,
      userLocation,
      mapComponentRef,
      mapReady,
      loadingRoute,
      directionsMessage,
      autoRouteTrigger,
      getFacilityImage,
      handleGoBack,
      triggerDirections,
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
  background-color: #f8fafc;
}

.full-bleed-map-skeleton {
  width: 100%;
  background-color: #f1f5f9;
}

.hero-map-skeleton {
  width: 100%;
  height: clamp(320px, 44vh, 480px);
}

.details-container {
  width: 100%;
  max-width: 1172px;
  margin: 0 auto;
  padding: 0 16px;
}

.go-back-btn {
  color: #0d1441;
  cursor: pointer;
  text-decoration: none;
  // font-size: 16px;
  font-weight: 600;
}

.details-section {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 20px;
}

.facility-services {
  flex: 1 1 0;
  min-width: 0;
}

.facility-more-info {
  width: 340px;
  flex: 0 0 340px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.facility-services,
.more-info-item,
.detail-section {
  padding: 24px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow-wrap: anywhere;
}

.facility-name {
  color: var(--q-primary, #0d1441);
  font-size: clamp(1.8rem, 4vw, 2.5rem);
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: normal;
  overflow-wrap: anywhere;
}

.section-heading {
  color: var(--q-primary, #0d1441);
  font-size: 1.15rem;
  font-weight: 700;
}

/* Full-width image inside services column */
.facility-photo {
  display: block;
  width: 100%;
  max-width: 100%;
  height: clamp(220px, 32vw, 420px);
}

.detail-facts {
  display: grid;
  gap: 12px;

  dd {
    margin: 0;
    color: #1e293b;
    font-size: 0.9rem;
    line-height: 1.45;
  }

  a {
    color: var(--q-primary, #0d1441);
    font-weight: 600;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
}

.contact-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.contact-icon {
  flex-shrink: 0;
  margin-top: 2px;
}

.capacity-list {
  display: grid;
  gap: 10px;
}

.capacity-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  background-color: #f8fafc;
  border: 1px solid #f1f5f9;

  dt {
    font-size: 0.875rem;
    font-weight: 600;
    color: #475569;
  }

  dd.capacity-value {
    margin: 0;
    font-size: 0.925rem;
    font-weight: 700;
    color: var(--q-primary, #0d1441);
  }
}

.insurance-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
  padding: 0;
}

.insurance-chip {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #1e293b;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 6px 10px;
}

.service-list {
  display: grid;
  gap: 16px;
  list-style: none;
  padding: 0;
}

.service-item {
  padding-bottom: 14px;
  border-bottom: 1px solid #f1f5f9;

  &:last-child {
    padding-bottom: 0;
    border-bottom: none;
  }
}

.similar-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.similar-card {
  display: block;
  text-decoration: none;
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
    border-color: var(--q-primary, #0d1441);
  }
}

.similar-card-placeholder {
  height: 200px;
  background: #f1f5f9;
}

@media (max-width: 900px) {
  .similar-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .details-section {
    flex-direction: column;
  }

  .facility-services,
  .facility-more-info {
    width: 100%;
    max-width: 100%;
    flex: none;
  }

  .similar-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

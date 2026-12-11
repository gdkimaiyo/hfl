<template>
  <div id="all-facilities" ref="#all-facilities" class="main-page">
    <!-- Initial Loading State ONLY (First mount / Map Bootstrap) -->
    <div
      v-if="(isLocating && !map) || (isLoading && !map) || (isLoadingIpLocation && !map)"
      id="map-section"
      ref="mapSection"
      class="skeleton-workspace"
    >
      <header class="top-header-section q-mb-md">
        <div class="text-h4 text-bold text-primary page-header q-mb-xs">All Facilities</div>

        <div class="filters q-py-sm row items-center gap-xs justify-between">
          <div v-if="!isMobile" class="row">
            <q-skeleton type="QBtn" animation="wave" class="skeleton-filter-pill" width="70px" />
            <q-skeleton type="QBtn" animation="wave" class="skeleton-filter-pill" width="70px" />
            <q-separator vertical class="q-mx-xs gt-xs" />
            <q-skeleton
              type="QBtn"
              animation="wave"
              class="skeleton-filter-pill q-ml-sm"
              width="70px"
            />
            <q-skeleton type="QBtn" animation="wave" class="skeleton-filter-pill" width="70px" />
            <q-separator vertical class="q-mx-xs gt-xs" />
            <q-skeleton
              type="QBtn"
              animation="wave"
              class="skeleton-filter-pill q-ml-sm"
              width="70px"
            />
            <q-skeleton type="QBtn" animation="wave" class="skeleton-filter-pill" width="70px" />
            <q-separator vertical class="q-mx-xs gt-xs" />
            <q-skeleton
              type="QBtn"
              animation="wave"
              class="skeleton-filter-pill q-ml-sm"
              width="70px"
            />
            <q-skeleton type="QBtn" animation="wave" class="skeleton-filter-pill" width="70px" />
          </div>
          <q-skeleton type="QBtn" animation="wave" class="skeleton-filter-pill" width="70px" />
        </div>

        <q-skeleton type="text" width="50%" height="18px" animation="wave" class="q-mt-xs" />
      </header>

      <q-separator class="q-mb-md" />

      <main class="section main-layout-container" :class="layoutClasses">
        <aside class="side-content">
          <div class="listings">
            <div v-for="dummy in 3" :key="'skeleton-card-' + dummy" class="item">
              <div class="image-wrapper">
                <q-skeleton type="rect" height="250px" class="rounded-borders" animation="wave" />
              </div>

              <div class="after-img-content">
                <q-skeleton
                  type="text"
                  height="24px"
                  width="80%"
                  animation="wave"
                  class="q-mb-xs"
                />
                <q-skeleton
                  type="text"
                  height="16px"
                  width="55%"
                  animation="wave"
                  class="q-mb-xs"
                />
                <q-skeleton
                  type="text"
                  height="16px"
                  width="40%"
                  animation="wave"
                  class="q-mb-sm"
                />

                <div class="row q-gutter-xs q-my-xs">
                  <q-skeleton type="QBadge" width="50px" height="20px" animation="wave" />
                  <q-skeleton type="QBadge" width="75px" height="20px" animation="wave" />
                </div>

                <div class="row items-center justify-between pt-xs q-mt-md">
                  <q-skeleton type="text" width="30%" height="18px" animation="wave" />
                  <q-skeleton
                    type="QBtn"
                    width="90px"
                    height="32px"
                    animation="wave"
                    class="skeleton-pill-btn"
                  />
                </div>
              </div>
            </div>
          </div>
        </aside>

        <section v-if="!isMobile" class="map-locations">
          <q-skeleton type="rect" height="100%" animation="wave" class="basemap-skeleton" />
        </section>
      </main>
    </div>

    <div v-else id="map-section" ref="#map-section">
      <header class="top-header-section q-mb-md">
        <div class="text-h4 text-bold text-primary page-header q-mb-xs">All Facilities</div>

        <!-- Filters Bar -->
        <div
          class="filters q-py-sm row items-center"
          :class="isMobile ? 'mobile-filter-bar' : 'justify-between'"
        >
          <template v-if="userIpLocation?.countryCode !== 'KE'">
            <q-banner
              v-if="!isLocating"
              dense
              inline-actions
              class="text-amber-10 rounded-borders text-caption"
            >
              <template #avatar>
                <q-icon name="location_off" color="amber-9" size="xs" />
              </template>
              Facility distance calculations and route navigation require active location access
              within Kenya.
            </q-banner>
          </template>

          <template v-else>
            <q-banner
              v-if="!isLocating && !userLocation"
              dense
              inline-actions
              class="text-amber-10 rounded-borders text-caption"
            >
              <template #avatar>
                <q-icon name="location_off" color="amber-9" size="xs" />
              </template>
              Enable location access to calculate facility distances, sort by nearest and view
              directions.

              <!-- Facility distance calculations and route navigation require active
              location access within Kenya. -->
            </q-banner>
          </template>

          <div v-if="!isMobile" class="row items-center">
            <!-- Ownership Filters -->
            <q-btn
              flat
              rounded
              no-caps
              class="filter-btn q-ma-sm"
              :class="{ selected: selectedOwnership === 'public' }"
              label="Public"
              @click="handleOwnershipFilter('public')"
            >
              <q-tooltip class="filter-tooltip" :offset="[0, 8]">
                {{ selectedOwnership === "public" ? "Showing" : "Show" }} public facilities
              </q-tooltip>
              <q-icon
                name="close"
                size="14px"
                class="q-ml-xs"
                @click.stop="handleOwnershipFilter('both')"
                v-if="selectedOwnership === 'public'"
              />
            </q-btn>

            <q-btn
              flat
              rounded
              no-caps
              class="filter-btn q-ma-sm"
              :class="{ selected: selectedOwnership === 'private' }"
              label="Private"
              @click="handleOwnershipFilter('private')"
            >
              <q-tooltip class="filter-tooltip" :offset="[0, 8]">
                {{ selectedOwnership === "private" ? "Showing" : "Show" }} private facilities
              </q-tooltip>
              <q-icon
                name="close"
                size="14px"
                class="q-ml-xs"
                @click.stop="handleOwnershipFilter('both')"
                v-if="selectedOwnership === 'private'"
              />
            </q-btn>

            <q-separator vertical class="gt-xs" />

            <!-- Facility Type Filters -->
            <q-btn
              flat
              rounded
              no-caps
              class="filter-btn q-ma-sm"
              :class="{ selected: selectedHospitalType === 'hospital' }"
              label="Hospital"
              @click="handleHospitalTypeFilter('hospital')"
            >
              <q-tooltip class="filter-tooltip" :offset="[0, 8]">
                {{ selectedHospitalType === "hospital" ? "Showing" : "Show" }} hospitals
              </q-tooltip>
              <q-icon
                name="close"
                size="14px"
                class="q-ml-xs"
                @click.stop="handleHospitalTypeFilter('')"
                v-if="selectedHospitalType === 'hospital'"
              />
            </q-btn>

            <q-btn
              flat
              rounded
              no-caps
              class="filter-btn q-ma-sm"
              :class="{ selected: selectedHospitalType === 'health centre' }"
              label="Health Centre"
              @click="handleHospitalTypeFilter('health centre')"
            >
              <q-tooltip class="filter-tooltip" :offset="[0, 8]">
                {{ selectedHospitalType === "health centre" ? "Showing" : "Show" }} health centres
              </q-tooltip>
              <q-icon
                name="close"
                size="14px"
                class="q-ml-xs"
                @click.stop="handleHospitalTypeFilter('')"
                v-if="selectedHospitalType === 'health centre'"
              />
            </q-btn>

            <q-separator vertical class="gt-xs" />

            <!-- City/Town Filters -->
            <SelectTownFilter
              :selectedCity="selectedCity"
              :isLocationActive="userLocation ? true : false"
              @trigger-city-filter="handleCityFilter"
            />
          </div>

          <q-btn
            v-if="isMobile"
            outline
            rounded
            no-caps
            color="primary"
            icon="filter_list"
            :label="hasActiveFilters ? 'Filters (active)' : 'Filters'"
            @click="openFilters"
          />

          <q-btn
            unelevated
            rounded
            no-caps
            color="primary"
            class="filter-btn q-ml-sm"
            @click="toggleListingsView"
          >
            <q-icon
              :name="isMapVisible ? 'format_list_bulleted' : 'map'"
              size="14px"
              class="q-mr-xs"
            />
            <span>{{ isMapVisible ? "List View" : "Map View" }}</span>

            <q-tooltip class="filter-tooltip" :offset="[0, 8]">
              Switch to {{ isMapVisible ? "list" : "interactive map" }} view
            </q-tooltip>
          </q-btn>
        </div>

        <q-dialog v-if="isMobile" v-model="filtersOpen" aria-labelledby="facility-filters-title">
          <q-card class="mobile-filters">
            <q-form @submit="applyFilters">
              <q-card-section>
                <h2 id="facility-filters-title" class="text-h6 q-my-none">Filter facilities</h2>
              </q-card-section>

              <q-card-section class="q-pt-none q-gutter-md">
                <q-input
                  v-model="draftFilters.search"
                  outlined
                  dense
                  clearable
                  label="Search facilities"
                />
                <q-select
                  v-model="draftFilters.ownership"
                  :options="ownershipOptions"
                  emit-value
                  map-options
                  outlined
                  dense
                  label="Ownership"
                />
                <q-select
                  v-model="draftFilters.type"
                  :options="facilityTypeOptions"
                  emit-value
                  map-options
                  outlined
                  dense
                  label="Facility type"
                />
                <q-select
                  v-model="draftFilters.city"
                  :options="townOptions"
                  outlined
                  dense
                  label="Town"
                />
              </q-card-section>

              <q-card-actions align="right">
                <q-btn flat no-caps label="Cancel" v-close-popup />
                <q-btn unelevated no-caps color="primary" label="Apply filters" type="submit" />
              </q-card-actions>
            </q-form>
          </q-card>
        </q-dialog>

        <!-- Search Bar -->
        <div v-if="!isMobile" class="filters q-pa-sm row items-center">
          <q-input
            class="col-12 col-md-8"
            standout="bg-primary text-white"
            v-model="inputSearchText"
            dense
            rounded
            label="Search facilities by name, owner, town, address, postal code, county, e.t.c"
            @update:model-value="updateSearchQuery"
            @clear="handleClearSearch"
          >
            <template v-slot:append>
              <q-spinner v-if="isFetching" size="sm" color="white" class="q-mr-sm" />

              <q-icon
                v-if="inputSearchText"
                name="close"
                class="cursor-pointer"
                @click="handleClearSearch"
              />
            </template>
          </q-input>
        </div>

        <div class="filters q-px-sm q-pt-sm row items-center" v-if="totalFacilityCount > 0">
          <!-- Record Range Counter Display -->
          <div class="text-caption text-grey-7 q-mb-sm text-center">
            Showing
            <span class="text-weight-bold">{{ paginationStartIndex }}</span
            >–<span class="text-weight-bold">{{ paginationEndIndex }}</span> of
            <span class="text-weight-bold">{{ totalFacilityCount }}</span> entries
            <span v-if="hasActiveFilters">
              (filtered from <span class="text-weight-bold">{{ grandTotalCount }}</span> total
              entries)
            </span>
          </div>
        </div>

        <!-- Helpful Tip Bar -->
        <div
          v-if="!isMobile && userIpLocation?.countryCode === 'KE' && isMapVisible && userLocation"
          class="info text-caption text-grey-7 flex items-center q-mt-xs"
        >
          <q-icon name="info" size="16px" class="q-mr-xs text-primary" />
          Click on any facility card or map marker to draw a navigation route.
        </div>
      </header>

      <!-- <q-separator spaced /> -->
      <q-separator class="q-mb-md" />

      <main class="section main-layout-container" :class="layoutClasses">
        <section v-show="!isMapExpanded" class="side-content">
          <!-- <div class="side-header">
            <h1>Facilities ({{ displayedFacilities.length }})</h1>
          </div> -->

          <!-- Fetch facilities error -->
          <div
            v-if="
              fetchFacilitiesError && (!displayedFacilities || displayedFacilities.length === 0)
            "
            class="error-container q-pa-lg text-center"
          >
            <q-icon name="signal_wifi_off" size="48px" class="muted q-mb-sm" />
            <div class="text-subtitle1 text-bold text-negative q-mb-xs">
              Failed to load facilities
            </div>
            <div class="text-caption text-grey-7 q-mb-md">
              {{ getErrorMessage(fetchFacilitiesError) }}
            </div>
            <q-btn
              rounded
              unelevated
              color="primary"
              icon="refresh"
              label="Retry"
              @click="handleRetry()"
            />
          </div>

          <!-- EMPTY STATE => No facilities after applying filter -->
          <div
            v-if="!fetchFacilitiesError && !isFetching && displayedFacilities.length === 0"
            class="empty-state-container q-pa-lg text-center"
          >
            <div class="q-mb-xl">
              <q-icon name="domain_disabled" size="56px" color="grey-5" class="q-mb-sm" />
              <div class="text-subtitle1 text-bold text-grey-9 q-mb-xs">No facilities found</div>
              <div class="text-caption text-grey-6 q-mb-md text-center style-max-width">
                We couldn't find any facilities matching your current filter criteria. <br />
                Try another filter or reset.
              </div>
              <q-btn
                outline
                rounded
                no-caps
                color="primary"
                icon="tune"
                label="Reset Filters"
                @click="resetFilters()"
              />
            </div>

            <q-separator spaced />

            <!-- CTA Card Standalone -->
            <div
              class="item-cta standalone-cta flex flex-center column q-pa-lg text-center q-mt-xl"
              @click.stop="dialogOpen = true"
            >
              <div class="cta-icon-wrapper q-mb-sm">
                <q-icon name="add_business" size="28px" color="primary" />
              </div>

              <div class="text-subtitle1 text-bold text-grey-9 q-mb-xs">
                Owner of a healthcare facility?
              </div>

              <p class="text-caption text-grey-7 item-cta-desc q-mb-md">
                <!-- If your health facility is located here but missing from our directory, submit
                  your facility details and the facility will be added. -->
                List your clinic, hospital or diagnostic center on our platform to help patients
                find your services and get real-time directions.
              </p>

              <q-btn
                unelevated
                rounded
                no-caps
                color="primary"
                icon="add"
                label="Add Facility"
                class="q-px-md"
                @click.stop="dialogOpen = true"
              />
            </div>
          </div>

          <div
            id="listings"
            class="listings"
            :style="{ opacity: isFetching ? '0.6' : '1', transition: 'opacity 0.2s' }"
          >
            <template v-if="displayedFacilities && displayedFacilities.length > 0">
              <div v-for="(facility, index) in displayedFacilities" :key="facility.properties.id">
                <div
                  :id="'listing-' + facility.properties.id"
                  class="item"
                  :class="{ 'is-selected': selectedFacility === facility.properties.id }"
                  @click="showFacility(facility)"
                >
                  <div class="image-wrapper" :id="'card-img-' + facility.properties.id">
                    <q-img
                      alt="Facility Image"
                      :src="getFacilityImage(facility.properties.image)"
                      height="250px"
                      class="rounded-borders facility-img"
                      fit="cover"
                    >
                      <template #loading>
                        <q-spinner color="primary" size="20px" />
                      </template>
                    </q-img>
                  </div>

                  <div class="after-img-content">
                    <div
                      :id="'link-' + facility.properties.id"
                      class="title text-subtitle1 text-bold"
                      :class="{ active: selectedFacility === facility.properties.id }"
                      @mouseenter="hoverFacility(facility.properties.id ?? 0)"
                    >
                      {{ facility.properties.name }}
                    </div>

                    <div
                      v-if="facility.properties.address"
                      class="text-caption text-grey-7 q-mb-xs flex items-center"
                    >
                      <q-icon name="place" size="13px" class="q-mr-xs" />
                      {{ facility.properties.address }}
                    </div>

                    <!-- Contact Information -->
                    <div
                      v-if="facility.properties.phone || facility.properties.email"
                      class="text-caption text-grey-8 q-mb-xs flex items-center wrap gap-xs"
                    >
                      <span v-if="facility.properties.phone" class="flex items-center" @click.stop>
                        <q-icon name="phone" size="12px" class="q-mr-xs text-grey-6" />
                        {{ facility.properties.phone.split("/")[0] }}
                      </span>
                      <span
                        v-if="facility.properties.phone && facility.properties.email"
                        class="text-grey-4 q-mx-sm"
                        >•</span
                      >
                      <span v-if="facility.properties.email" class="flex items-center">
                        <q-icon name="email" size="12px" class="q-mr-xs text-grey-6" />
                        <a :href="`mailto:${facility.properties.email}`" class="email" @click.stop>
                          {{ facility.properties.email }}
                        </a>
                      </span>
                    </div>

                    <!-- Facility Badges -->
                    <div class="row q-gutter-xs q-mt-xs q-mb-md">
                      <q-badge
                        unelevated
                        :color="facility.properties.isPrivate ? 'deep-orange-1' : 'teal-1'"
                        :text-color="facility.properties.isPrivate ? 'deep-orange-9' : 'teal-9'"
                        class="text-caption text-weight-medium"
                      >
                        {{ facility.properties.isPrivate ? "Private" : "Public" }}
                      </q-badge>
                      <q-badge outline color="primary" class="text-caption text-weight-medium">
                        {{ facility.properties.type === "Hospital" ? "Hospital" : "Health Centre" }}
                      </q-badge>
                    </div>

                    <!-- Distance and Actions Footer -->
                    <div class="card-footer row items-center justify-between q-pt-xs">
                      <!-- Distance Badge -->
                      <div
                        v-if="
                          userIpLocation?.countryCode === 'KE' &&
                          facility.properties.distance !== undefined
                        "
                        class="distance-indicator row items-center text-caption text-weight-bold q-mt-md"
                      >
                        <q-icon name="directions_car" size="14px" class="q-mr-xs text-primary" />
                        <span>{{ facility.properties.distance }} km away</span>
                      </div>
                      <div v-else class="col-grow q-mt-sm"></div>

                      <!-- Action Buttons -->
                      <div class="row items-center gap-xs q-mt-sm">
                        <!-- View Map Button (Visible only when list view is active) -->
                        <q-btn
                          v-if="!isMobile && !isMapVisible"
                          outline
                          rounded
                          no-caps
                          size="sm"
                          color="primary"
                          class="facility-card-secondary-btn q-mr-sm"
                          @click.stop.prevent="switchToMapAndHighlight(facility)"
                        >
                          <q-icon name="add_location" size="14px" class="q-mr-xs" />
                          <span>View On Map</span>
                        </q-btn>

                        <!-- Services / Details Button -->
                        <q-btn
                          unelevated
                          rounded
                          no-caps
                          size="sm"
                          color="primary"
                          class="facility-card-primary-btn"
                          @click.stop.prevent="navigateToFacilityDetails(facility)"
                        >
                          <span>{{ isMobile ? "View Facility" : "View Services" }}</span>
                          <q-icon name="open_in_new" size="14px" class="q-ml-xs" />
                        </q-btn>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Inline CTA Card -->
                <div
                  v-if="index === ctaInsertionIndex"
                  class="item-cta shadow-1 flex flex-center column q-pa-lg text-center"
                  @click.stop="dialogOpen = true"
                >
                  <div class="cta-icon-wrapper q-mb-sm">
                    <q-icon name="add_business" size="28px" color="primary" />
                  </div>

                  <div class="text-subtitle1 text-bold text-grey-9 q-mb-xs">
                    Are you a Healthcare Provider?
                  </div>

                  <p class="text-caption text-grey-7 item-cta-desc q-mb-md">
                    List your clinic, hospital or diagnostic center on our platform to help patients
                    find your services and get real-time directions.
                  </p>

                  <q-btn
                    unelevated
                    rounded
                    no-caps
                    color="primary"
                    icon="add"
                    label="Add Facility"
                    class="q-px-md"
                    @click.stop="dialogOpen = true"
                  />
                </div>
              </div>
            </template>

            <template v-else-if="isFetching">
              <div v-for="dummy in 3" :key="dummy" class="item q-mb-md">
                <div class="image-wrapper">
                  <q-skeleton type="rect" height="250px" class="rounded-borders" animation="wave" />
                </div>

                <div class="after-img-content">
                  <q-skeleton
                    type="text"
                    height="24px"
                    width="80%"
                    animation="wave"
                    class="q-mb-xs"
                  />
                  <q-skeleton
                    type="text"
                    height="16px"
                    width="55%"
                    animation="wave"
                    class="q-mb-xs"
                  />
                  <q-skeleton
                    type="text"
                    height="16px"
                    width="40%"
                    animation="wave"
                    class="q-mb-sm"
                  />

                  <div class="row q-gutter-xs q-my-xs">
                    <q-skeleton type="QBadge" width="50px" height="20px" animation="wave" />
                    <q-skeleton type="QBadge" width="75px" height="20px" animation="wave" />
                  </div>

                  <div class="row items-center justify-between pt-xs q-mt-md">
                    <q-skeleton type="text" width="30%" height="18px" animation="wave" />
                    <q-skeleton
                      type="QBtn"
                      width="90px"
                      height="32px"
                      animation="wave"
                      class="skeleton-pill-btn"
                    />
                  </div>
                </div>
              </div>
            </template>
          </div>

          <!-- Pagination Footer -->
          <div
            class="q-pa-lg column flex flex-center"
            v-if="paginationInfo && paginationInfo.totalPages > 1"
          >
            <div class="row items-center q-gutter-sm">
              <q-btn
                flat
                dense
                no-caps
                color="primary"
                label="Previous"
                :disable="currentPage <= 1"
                @click="handlePageChange(currentPage - 1)"
              />

              <!-- Main Pagination Numbers -->
              <q-pagination
                v-model="currentPage"
                :max="paginationInfo.totalPages"
                :max-pages="isMobile ? 2 : 7"
                boundary-numbers
                color="primary"
                active-design="unelevated"
                active-color="primary"
                active-text-color="white"
                @update:model-value="handlePageChange"
              />

              <q-btn
                flat
                dense
                no-caps
                color="primary"
                label="Next"
                :disable="currentPage >= paginationInfo.totalPages"
                @click="handlePageChange(currentPage + 1)"
              />
            </div>
          </div>
        </section>

        <!-- RIGHT CONTENT: Sticky Map -->
        <section class="map-locations">
          <div id="mapContainer" class="basemap"></div>
        </section>
      </main>
    </div>

    <AddFacilityDialog v-model="dialogOpen" />
  </div>
</template>

<script lang="ts">
import {
  defineComponent,
  ref,
  computed,
  onUnmounted,
  shallowRef,
  onMounted,
  nextTick,
  watch,
} from "vue";
import { debounce, Notify, Screen } from "quasar";
import { useRouter } from "vue-router";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useQuery } from "@tanstack/vue-query";

// Turf
import distance from "@turf/distance";
import { point } from "@turf/helpers";

import { MAPBOX_TOKEN } from "../../secrets.config";

// Services
import { getAllFacilities } from "../../services/facility.service";
import { fetchUserLocationByIP, getCachedLocation } from "../../services/location.service";

// Types
import type { FacilityFeature, FacilityGeoJSON } from "../../types/facility.types";

// Utils / Helpers / Constants
import {
  createPopUp,
  getErrorMessage,
  getFacilityImage,
  MaximizeControl,
} from "../../utils/helpers";
import { TOWNS } from "../../utils/constants";

// Components
import AddFacilityDialog from "../shared/AddFacilityDialog.vue";
import SelectTownFilter from "../shared/SelectTownFilter.vue";

export default defineComponent({
  name: "AllFacilities",

  components: {
    AddFacilityDialog,
    SelectTownFilter,
  },

  setup() {
    const accessToken = ref(MAPBOX_TOKEN);

    const currentPage = ref<number>(1);
    const pageSize = ref<number>(21);

    const selectedFacility = ref<number | null>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const map = shallowRef<any>(null);
    const markersRef = shallowRef<mapboxgl.Marker[]>([]);
    const userLocation = ref<[number, number] | null>(null);
    const isLocating = ref<boolean>(true);

    const isMapExpanded = ref<boolean>(false);
    const isMapVisible = ref<boolean>(false);
    let maxControlInstance: MaximizeControl | null = null;

    const router = useRouter();
    const isMobile = computed(() => Screen.width <= 768);

    // Public or Private
    const selectedOwnership = ref<string>("both");
    // Hospital Type
    const selectedHospitalType = ref<string>("");
    // City/Town Filter
    const selectedCity = ref<string>("All");
    const ALL_TOWNS = TOWNS;

    const hoveredFacilityId = ref<number | null>(null);

    // Search Text
    const searchText = ref<string>("");
    const inputSearchText = ref<string>("");

    const filtersOpen = ref(false);
    const draftFilters = ref<{
      search: string | null;
      ownership: string;
      type: string;
      city: string;
    }>({ search: "", ownership: "both", type: "", city: "All" });
    const ownershipOptions = [
      { label: "Any ownership", value: "both" },
      { label: "Public", value: "public" },
      { label: "Private", value: "private" },
    ];
    const facilityTypeOptions = [
      { label: "Any facility type", value: "" },
      { label: "Hospital", value: "hospital" },
      { label: "Health Centre", value: "health centre" },
    ];
    const townOptions = ALL_TOWNS.map(({ town }) => town);

    const dialogOpen = ref(false);

    // GET DEVICE LOCATION
    const locateUser = () => {
      return new Promise<void>((resolve) => {
        if (!navigator.geolocation) {
          Notify.create({ type: "warning", message: "Geolocation not supported by browser." });
          return resolve();
        }

        isLocating.value = true;
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            // TODO : Fallback to locating by userIpLocation lat, long
            userLocation.value = [pos.coords.longitude, pos.coords.latitude];
            isLocating.value = false;
            resolve();
          },
          (error) => {
            console.warn("Geolocation error:", error.message);
            isLocating.value = false;
            resolve();
          },
          { enableHighAccuracy: true, timeout: 8000 },
        );
      });
    };

    // VUE QUERY with Pagination
    const {
      data: facilityQueryResult,
      isLoading,
      isFetching,
      refetch,
      error: fetchFacilitiesError,
    } = useQuery<FacilityGeoJSON>({
      queryKey: [
        "all-facilities",
        currentPage,
        searchText,
        selectedOwnership,
        selectedCity,
        selectedHospitalType,
      ],
      queryFn: async (): Promise<FacilityGeoJSON> => {
        const response = await getAllFacilities(
          currentPage.value,
          pageSize.value,
          searchText.value,
          selectedOwnership.value,
          selectedCity.value,
          selectedHospitalType.value,
        );

        const responseBody = response.data || response;

        const rawArray = Array.isArray(responseBody) ? responseBody : responseBody.data || [];
        const paginationMeta = responseBody.pagination || {
          currentPage: currentPage.value,
          perPage: pageSize.value,
          totalItems: rawArray.length,
          totalPages: 1,
        };

        const featuresWithIds = rawArray.map((feature: FacilityFeature, index: number) => ({
          ...feature,
          properties: {
            ...feature.properties,
            id: feature.properties?.id ?? index,
          },
        }));

        return {
          type: "FeatureCollection",
          features: featuresWithIds,
          pagination: paginationMeta,
        };
      },
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      enabled: false,
      placeholderData: (previousData) => previousData,
    });

    // Get user location using user ip address
    const {
      data: userIpLocation,
      isLoading: isLoadingIpLocation,
      // isError: ipLocationError,
      // refetch: fetchIpLocation,
    } = useQuery({
      queryKey: ["ip-location"],
      queryFn: fetchUserLocationByIP,

      // Initialize query data instantly from localStorage if present
      initialData: getCachedLocation() ?? undefined,

      staleTime: 7 * 24 * 60 * 60 * 1000, // Keep fresh for 7 days
      gcTime: 14 * 24 * 60 * 60 * 1000, // Keep in memory cache for 14 days

      enabled: !getCachedLocation(),
      refetchOnWindowFocus: false,
      retry: 1, // Only retry once before giving up gracefully
    });

    // COMPUTED
    // LOADING STATE
    const isInLoadingState = computed(
      () => (isLocating.value && !map.value) || (isLoading.value && !map.value) || isFetching.value,
    );

    // CTA INDEX
    // Position CTA card naturally within the listing items
    const ctaInsertionIndex = computed(() => {
      const total = displayedFacilities.value.length;
      if (total === 0) return -1;
      if (total <= 3) return 0; // After the 1st item (index 0)
      if (total === 4) return 2; // After the 3rd item (index 2)

      // For larger lists (>4), place it at ~40% down the list
      return Math.floor(total * 0.4) - 1;
    });

    const rawFacilities = computed(
      () => facilityQueryResult.value || { type: "FeatureCollection", features: [] },
    );
    const paginationInfo = computed(() => facilityQueryResult.value?.pagination);

    const displayedFacilities = computed<FacilityFeature[]>(() => {
      const features = rawFacilities.value?.features || [];

      if (!userLocation.value || userIpLocation.value?.countryCode !== "KE") return features;

      const userPt = point(userLocation.value);

      const withDistance = features.map((facility) => {
        const facilityPt = point(facility.geometry.coordinates);
        const distKm = distance(userPt, facilityPt, { units: "kilometers" });

        return {
          ...facility,
          properties: {
            ...facility.properties,
            distance: Math.round(distKm * 100) / 100, // Round to 2 decimal places (e.g., 2.45 km)
            // distance: Math.round(distKm * 10) / 10, // Round to 1 decimal place (e.g. 2.4 km)
          },
        };
      });

      // Sort closest to furthest for the current page
      withDistance.sort(
        (a, b) => (a.properties.distance ?? Infinity) - (b.properties.distance ?? Infinity),
      );

      return withDistance;
    });

    // Check if user has active search or filters applied
    const hasActiveFilters = computed(() => {
      return (
        searchText.value.trim().length > 0 ||
        selectedOwnership.value !== "both" ||
        selectedCity.value !== "All" ||
        selectedHospitalType.value !== ""
      );
    });

    // Grand total count from metadata
    const grandTotalCount = computed(() => {
      return paginationInfo.value?.grandTotal || totalFacilityCount.value;
    });

    // Calculate starting record index for current page
    const paginationStartIndex = computed(() => {
      if (!paginationInfo.value || paginationInfo.value.totalItems === 0) return 0;
      return (currentPage.value - 1) * pageSize.value + 1;
    });

    // Calculate ending record index for current page
    const paginationEndIndex = computed(() => {
      if (!paginationInfo.value) return 0;
      const total = paginationInfo.value.totalItems;
      const currentCalculated = currentPage.value * pageSize.value;
      return currentCalculated > total ? total : currentCalculated;
    });

    const totalFacilityCount = computed(() => {
      return paginationInfo.value?.totalItems || 0;
    });

    // Reactive Layout Classes
    const layoutClasses = computed(() => ({
      "is-map-expanded": isMapExpanded.value,
      "is-list-view": !isMapVisible.value,
    }));

    // FILTER HANDLERS
    const handleOwnershipFilter = (filter: string) => {
      selectedOwnership.value = filter;
    };

    const handleHospitalTypeFilter = (filter: string) => {
      selectedHospitalType.value = filter;
    };

    const handleCityFilter = async (filter: string) => {
      selectedCity.value = filter;

      await nextTick();

      const facilities = displayedFacilities.value;

      if (!facilities || !map.value) return;

      if (facilities.length === 0) {
        const selectedTown = ALL_TOWNS.find((town) => town.town === selectedCity.value);
        const townCoords = selectedTown
          ? selectedTown.coords
          : [36.81868966807952, -1.2860949419582617];

        map.value?.flyTo({
          center: townCoords,
          zoom: 12,
        });
        return;
      }

      // If there's only 1 facility, fly directly to it
      if (facilities.length === 1) {
        const targetFacility = facilities[0];
        if (!targetFacility) return;
        flyToFacility(targetFacility);
        return;
      }

      // Calculate bounding box across all facilities in the selected town
      const bounds = new mapboxgl.LngLatBounds();

      facilities.forEach((facility) => {
        const coordinates = facility.geometry?.coordinates;
        if (coordinates && coordinates.length === 2) {
          bounds.extend(coordinates);
        }
      });

      // Smoothly fit map to contain all facilities in that town
      map.value.fitBounds(bounds, {
        padding: { top: 60, bottom: 60, left: 60, right: 60 },
        maxZoom: 14,
        duration: 1200,
      });
    };

    // Trigger desktop search after 300ms of typing inactivity.
    const updateSearchQuery = debounce((value: string | number | null) => {
      searchText.value = String(value ?? "");
    }, 300);

    const handleClearSearch = () => {
      updateSearchQuery.cancel();
      inputSearchText.value = "";
      searchText.value = "";
    };

    const openFilters = () => {
      draftFilters.value = {
        search: searchText.value,
        ownership: selectedOwnership.value,
        type: selectedHospitalType.value,
        city: selectedCity.value,
      };
      filtersOpen.value = true;
    };

    const applyFilters = () => {
      const { search, ownership, type, city } = draftFilters.value;
      const previousPage = currentPage.value;
      const filtersChanged =
        (search ?? "") !== searchText.value ||
        ownership !== selectedOwnership.value ||
        type !== selectedHospitalType.value ||
        city !== selectedCity.value;

      inputSearchText.value = search ?? "";
      searchText.value = inputSearchText.value;
      selectedOwnership.value = ownership;
      selectedHospitalType.value = type;
      selectedCity.value = city;
      currentPage.value = 1;
      filtersOpen.value = false;

      if (!filtersChanged && previousPage !== 1) void refetch();
    };

    const handlePageChange = async (newPage: number) => {
      currentPage.value = newPage;

      // Smoothly scroll back to the top of the facility listings
      void router.push({ name: "facilities", hash: "#all-facilities" });

      // Trigger Vue Query refetch for the new page
      await refetch();
    };

    // MAP INTERACTION
    // Handles main card click interactions depending on active layout mode.
    const showFacility = (facility: FacilityFeature) => {
      // If in list-only view, default card click navigates directly to facility details page
      if (isMobile.value || !isMapVisible.value) {
        navigateToFacilityDetails(facility);
        return;
      }

      const facilityId = facility.properties.id ?? 0;
      selectedFacility.value = facilityId;

      const targetFacility = displayedFacilities.value.find(
        (facility) => facility.properties.id === facilityId,
      );

      if (!targetFacility) return;

      flyToFacility(targetFacility);
      createPopUp(targetFacility, map);

      if (userIpLocation.value?.countryCode === "KE" && userLocation.value) {
        // Primary Method - Muted now
        // void drawRoute(facility.geometry.coordinates);

        // Alternative
        drawRoute(targetFacility.geometry.coordinates).catch((err) => {
          console.error("Failed to fetch route:", err);
        });
      }
    };

    // Triggered on list item hover.
    // Displays map marker popups only when map layout is visible.
    //  Focuses the facility without drawing routes.
    const hoverFacility = (facilityId: number) => {
      if (isMobile.value || !isMapVisible.value) return;

      // REST OF CODE REMAINS THE SAME

      if (hoveredFacilityId.value === facilityId) return;

      hoveredFacilityId.value = facilityId;

      const targetFacility = displayedFacilities.value.find(
        (facility) => facility.properties.id === facilityId,
      );

      if (targetFacility) {
        createPopUp(targetFacility, map);
        flyToFacility(targetFacility);
      }
    };

    // Switches layout to show Map View and centers camera on targeted facility.
    const switchToMapAndHighlight = async (facility: FacilityFeature) => {
      const facilityId = facility.properties.id ?? 0;

      isMapVisible.value = true;

      // Wait for Mapbox DOM container to become visible before calling resize
      await nextTick();

      if (map.value) {
        map.value.resize();
      }

      hoverFacility(facilityId);

      // Wait two frames so the grid→flex reflow and map resize fully paint
      // before we measure/scroll — nextTick alone only flushes Vue's patch,
      // not the browser's subsequent layout pass.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollToListing(facilityId);
        });
      });

      // Auto-scroll to map-section view
      void router.push({ name: "facilities", hash: "#map-section" });
    };

    // Smoothly scrolls the side panel listings container to the target facility card.
    const scrollToListing = (facilityId: number) => {
      // const listingEl = document.getElementById(`link-${facilityId}`);
      // if (!listingEl) return;

      // listingEl.scrollIntoView({
      //   behavior: "smooth",
      //   block: "nearest",
      // });

      const listingEl = document.getElementById(`card-img-${facilityId}`);
      const sidebarContainer = document.querySelector(".listings");

      if (!listingEl || !sidebarContainer) return;

      // Calculate position of the element relative to the scroll container
      const containerRect = sidebarContainer.getBoundingClientRect();
      const elementRect = listingEl.getBoundingClientRect();

      const targetScrollTop = sidebarContainer.scrollTop + (elementRect.top - containerRect.top);
      // const targetScrollTop =
      //   sidebarContainer.scrollTop +
      //   (elementRect.top - containerRect.top) -
      //   containerRect.height / 2 +
      //   elementRect.height / 2;

      sidebarContainer.scrollTo({
        top: targetScrollTop,
        behavior: "smooth",
      });
    };

    // Open individual facility details page
    const navigateToFacilityDetails = (facility: FacilityFeature) => {
      const facilityId = facility._id;
      if (!facilityId) return;

      void router.push({
        name: "facility-details",
        params: { id: String(facilityId) },
      });
    };

    // MAPBOX INITIALIZATION
    const mapboxMap = (data: FacilityFeature[]) => {
      mapboxgl.accessToken = accessToken.value;

      if (map.value) return;

      // Center on user location if available, otherwise default to Nairobi CBD
      const initialCenter = userLocation.value || [36.81868966807952, -1.2860949419582617];

      map.value = new mapboxgl.Map({
        container: "mapContainer",
        style: "mapbox://styles/mapbox/streets-v11",
        center: initialCenter,
        zoom: 12,
        scrollZoom: isMapExpanded.value,
      });

      map.value.on("load", () => {
        if (!map.value) return;

        // Add source for the route line
        map.value.addSource("route", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: [] },
          },
        });

        // Add layer for displaying the route line
        map.value.addLayer({
          id: "route",
          type: "line",
          source: "route",
          layout: { "line-join": "round", "line-cap": "round" },
          paint: { "line-color": "#0d1441", "line-width": 5, "line-opacity": 0.8 },
        });

        // Add User Pulse Location Marker if geolocated
        if (userLocation.value) {
          const userEl = document.createElement("div");
          userEl.className = "user-location-marker";
          new mapboxgl.Marker(userEl).setLngLat(userLocation.value).addTo(map.value);
        }

        // Standard navigation controls
        const nav = new mapboxgl.NavigationControl();
        map.value.addControl(nav, "top-right");

        maxControlInstance = new MaximizeControl(() => {
          void setMapExpanded(!isMapExpanded.value);
        });
        map.value.addControl(maxControlInstance, "top-left");
        maxControlInstance.updateIcon(isMapExpanded.value);

        // if (userLocation.value) fitMapToVisibleFacilities(data);
        addMarkers(data);
      });
    };

    // RENDER / RE-RENDER MARKERS ON FILTER CHANGES
    const addMarkers = (features: FacilityFeature[]) => {
      if (!map.value) return;

      // Remove active markers from Mapbox map instance & clear array
      markersRef.value.forEach((marker) => marker.remove());
      const newMarkers: mapboxgl.Marker[] = [];

      features.forEach((marker) => {
        const el = document.createElement("div");
        el.id = `marker-${marker.properties.id}`;
        el.className = "marker";

        const markerInstance = new mapboxgl.Marker(el, { offset: [0, -23] })
          .setLngLat(marker.geometry.coordinates)
          .addTo(map.value);

        // Track new marker instance
        newMarkers.push(markerInstance);

        el.addEventListener("click", (e) => {
          e.stopPropagation();
          flyToFacility(marker);
          selectedFacility.value = marker.properties.id ?? null;

          if (userIpLocation.value?.countryCode === "KE" && userLocation.value) {
            // Primary Method - Muted now
            // void drawRoute(marker.geometry.coordinates);

            // Alternative
            drawRoute(marker.geometry.coordinates).catch((err) => {
              console.error("Failed to fetch route:", err);
            });
          }
        });

        el.addEventListener("mouseover", (e) => {
          e.stopPropagation();
          createPopUp(marker, map);
        });

        el.addEventListener("mouseleave", () => {
          const mapContainer = document.getElementById("mapContainer");
          if (mapContainer) {
            const popUps = mapContainer.getElementsByClassName("mapboxgl-popup");
            Array.from(popUps).forEach((popup) => popup.remove());
          }
        });
      });

      // Update reference array
      markersRef.value = newMarkers;
    };

    // FETCH AND DRAW MAPBOX ROUTE LINE
    const drawRoute = async (destinationLngLat: [number, number]) => {
      if (!userLocation.value || !map.value) return;

      const query = await fetch(
        `https://api.mapbox.com/directions/v5/mapbox/driving/${userLocation.value[0]},${userLocation.value[1]};${destinationLngLat[0]},${destinationLngLat[1]}?steps=true&geometries=geojson&access_token=${accessToken.value}`,
      );
      const json = await query.json();
      const routeData = json.routes[0]?.geometry;

      if (routeData && map.value.getSource("route")) {
        map.value.getSource("route").setData({
          type: "Feature",
          properties: {},
          geometry: routeData,
        });

        // Fit map bounds to view both user location and facility
        const bounds = new mapboxgl.LngLatBounds();
        bounds.extend(userLocation.value);
        bounds.extend(destinationLngLat);
        map.value.fitBounds(bounds, { padding: 60 });
      }
    };

    const flyToFacility = (currentFeature: FacilityFeature, zoom?: number) => {
      map.value?.flyTo({
        center: currentFeature.geometry.coordinates,
        zoom: zoom ? zoom : 13,
      });
    };

    // Fit map viewport around all currently rendered/displayed facilities
    // const fitMapToVisibleFacilities = (features: FacilityFeature[]) => {
    //   if (!map.value || features.length === 0) return;

    //   const bounds = new mapboxgl.LngLatBounds();

    //   // Always include user location in bounds calculation if present
    //   if (userLocation.value) {
    //     bounds.extend(userLocation.value);
    //   }

    //   // Extend bounds to encompass every visible facility marker
    //   features.forEach((facility) => {
    //     bounds.extend(facility.geometry.coordinates);
    //   });

    //   map.value.fitBounds(bounds, {
    //     padding: { top: 70, bottom: 70, left: 70, right: 70 },
    //     maxZoom: 14, // Prevents over-zooming when only 1 facility exists close to user
    //     duration: 1000, // Smooth 1-second transition animation
    //   });
    // };

    const handleRetry = async () => {
      try {
        const result = await refetch();

        if (result.data && result.data.features.length > 0) {
          await initializeMap(displayedFacilities.value);
        }
      } catch (err) {
        console.error("Retry failed:", err);
      }
    };

    const resetFilters = () => {
      selectedOwnership.value = "both";
      selectedHospitalType.value = "";
      selectedCity.value = "All";
      handleClearSearch();
    };

    const setMapExpanded = async (expanded: boolean) => {
      isMapExpanded.value = expanded;

      // Update control button icon
      if (maxControlInstance) {
        maxControlInstance.updateIcon(isMapExpanded.value);
      }

      // Dynamically enable scrollZoom when expanded, disable when collapsed
      if (map.value) {
        if (isMapExpanded.value) {
          map.value.scrollZoom.enable();
        } else {
          map.value.scrollZoom.disable();
        }
      }

      // Wait for Vue template to hide sidebar & expand container width/height
      await nextTick();

      // Force Mapbox WebGL viewport recalculation
      if (map.value) {
        map.value.resize();
      }
    };

    const toggleListingsView = async () => {
      isMapVisible.value = !isMapVisible.value;

      if (!isMapVisible.value || isMobile.value) {
        await setMapExpanded(isMapVisible.value);
      }

      if (isMapVisible.value) await initializeMap(displayedFacilities.value);
    };

    // HELPER FUNCTIONS
    // const computedHospitalTypeMatch = (
    //   facilityType: string | undefined,
    //   selectedType: string,
    // ): boolean => {
    //   if (!selectedType) return true;

    //   const normalizedFacilityType = (facilityType || "").toLowerCase().replace(/[\s-_]/g, "");
    //   const normalizedSelectedType = selectedType.toLowerCase().replace(/[\s-_]/g, "");

    //   return normalizedFacilityType.includes(normalizedSelectedType);
    // };

    const initializeMap = async (data: FacilityFeature[]) => {
      await nextTick();
      if (isMobile.value && !isMapVisible.value) return;

      if (document.getElementById("mapContainer")) {
        // If map instance already exists, resize it; otherwise create it
        if (map.value) {
          map.value.resize();
        } else {
          mapboxMap(data);
        }
      } else {
        // If DOM node isn't ready yet, wait until loading completes
        const unwatch = watch(isInLoadingState, async (loading) => {
          if (!loading) {
            await nextTick();
            if (document.getElementById("mapContainer")) {
              mapboxMap(data);
            }
            unwatch();
          }
        });
      }
    };

    // WATCHERS & LIFECYCLE
    watch(displayedFacilities, (newFeatures) => {
      if (map.value) {
        addMarkers(newFeatures);
        // if (userLocation.value) fitMapToVisibleFacilities(newFeatures);
      }
    });

    watch([searchText, selectedOwnership, selectedCity, selectedHospitalType], () => {
      currentPage.value = 1;
      void refetch();
    });

    watch(isMobile, async (mobile) => {
      updateSearchQuery.cancel();
      if (!mobile) filtersOpen.value = false;
      if (isMapVisible.value) await setMapExpanded(mobile);
      if (!mobile && displayedFacilities.value.length) {
        await initializeMap(displayedFacilities.value);
      }
    });

    watch(fetchFacilitiesError, (newError) => {
      if (newError) {
        console.error("Facility Query Error:", newError);

        // Notify.create({
        //   type: "negative",
        //   message: getErrorMessage(newError),
        //   icon: "error",
        //   timeout: 7000,
        //   actions: [{ label: "Retry", color: "white", handler: () => void refetch() }],
        // });

        // $q.notify({
        //   type: "negative",
        //   message: getErrorMessage(newError),
        //   icon: "error",
        //   timeout: 7000,
        //   actions: [
        //     {
        //       label: "Retry",
        //       color: "white",
        //       handler: () => void refetch(),
        //     },
        //   ],
        // });
      }
    });

    onMounted(async () => {
      await locateUser();

      try {
        const result = await refetch();

        if (result.data && result.data.features.length > 0) {
          await initializeMap(displayedFacilities.value);
        }
      } catch (error) {
        console.error("Failed mounting AllFacilitie:", error);
        Notify.create({
          type: "negative",
          message: "Unable to load all facilities.",
          group: false,
          timeout: 5000,
        });
      }
    });

    onUnmounted(() => {
      updateSearchQuery.cancel();
      map.value?.remove();
    });

    return {
      accessToken,
      selectedFacility,
      displayedFacilities,
      map,
      isLoading,
      isFetching,
      isLocating,
      isLoadingIpLocation,
      userLocation,
      userIpLocation,
      showFacility,
      hoverFacility,
      searchText,
      inputSearchText,
      switchToMapAndHighlight,
      navigateToFacilityDetails,
      handleRetry,
      resetFilters,
      getErrorMessage,
      fetchFacilitiesError,
      selectedOwnership,
      selectedHospitalType,
      selectedCity,
      currentPage,
      paginationInfo,
      handleClearSearch,
      handlePageChange,
      isMobile,
      filtersOpen,
      draftFilters,
      ownershipOptions,
      facilityTypeOptions,
      townOptions,
      openFilters,
      applyFilters,
      updateSearchQuery,
      hasActiveFilters,
      grandTotalCount,
      paginationStartIndex,
      paginationEndIndex,
      totalFacilityCount,
      handleOwnershipFilter,
      handleHospitalTypeFilter,
      handleCityFilter,
      getFacilityImage,
      ctaInsertionIndex,
      isMapExpanded,
      isMapVisible,
      layoutClasses,
      toggleListingsView,
      dialogOpen,
    };
  },
});
</script>

<style lang="scss" scoped>
.main-page {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 16px;
  padding-top: 64px;

  box-sizing: border-box;
  color: #404040;
  font:
    400 15px/22px "Source Sans Pro",
    "Helvetica Neue",
    sans-serif;
  -webkit-font-smoothing: antialiased;
}
.loader-container {
  min-height: 50vh;
}

.page-header {
  // margin: 0 0 12px 12px;
  line-height: 1.2;
}
.info {
  // color: #6c757d;
  font-size: 13px;
  padding-left: 6px;
}

:deep(.user-location-marker) {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background-color: #007cbf;
  border: 3px solid #ffffff;
  box-shadow: 0 0 10px rgba(0, 124, 191, 0.8);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(0, 124, 191, 0.7);
  }
  70% {
    box-shadow: 0 0 0 12px rgba(0, 124, 191, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(0, 124, 191, 0);
  }
}

.section {
  display: flex;
  flex-direction: row;
  gap: 20px;
  height: calc(100vh - 270px);
  min-height: 600px;
}

.side-content {
  width: 40%;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;

  /* Thin animated progress bar pinned to the top of the sidebar */
  .refetch-progress-bar {
    height: 3px;
    z-index: 10;
    border-top-left-radius: 8px;
    border-top-right-radius: 8px;
  }

  /* Floating, non-blocking status badge */
  .refetch-pill {
    position: absolute;
    top: 12px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 15;
    display: flex;
    align-items: center;
    padding: 6px 14px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--q-primary);
    pointer-events: none;
  }
}

.side-header {
  background: #fff;
  border-bottom: 1px solid #eee;
  height: 60px;
  line-height: 60px;
  padding: 0 10px;

  h1 {
    font-size: 22px;
    margin: 0;
    font-weight: 400;
    line-height: 20px;
    padding: 20px 2px;
  }
}

a {
  color: #404040;
  text-decoration: none;
}

a:hover {
  color: #101010;
}

.listings {
  flex: 1;
  overflow-y: auto;
  padding-right: 8px;
  padding-top: 8px;
  // transition: opacity 0.25s ease;
  transition: opacity 0.2s ease-in-out;

  &.is-refetching {
    opacity: 0.55;
    pointer-events: none; /* Prevents clicks while fetching new boundaries */
  }
}

.listings .item {
  border-bottom: 1px solid #e2e8f0;
  background-color: #ffffff;
  // border-radius: 12px;
  padding: 12px;
  margin-top: 16px;
  margin-bottom: 16px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;

  &:hover {
    transform: translateY(-2px);

    .title {
      // color: var(--q-primary, #0d1441);
      color: rgba(13, 20, 65, 0.7);
    }
  }
}

.facility-img {
  transition: transform 0.3s ease;
}

.item:hover .facility-img {
  transform: scale(1.01);
}

.after-img-content {
  padding-top: 12px;
}

.listings .item .title {
  color: #1e293b;
  transition: color 0.2s ease;

  &.active {
    // color: var(--q-primary, #0d1441);
    color: rgba(193, 0, 21, 0.8);
  }
}

.card-footer {
  border-top: 1px solid #f1f5f9;
  margin-top: 8px;

  .facility-card-secondary-btn {
    font-size: 12px;
    font-weight: 600;
    padding: 4px 14px;
    // border-color: rgba(13, 20, 65, 0.2);
    background-color: var(--q-primary, #0d1441);
    transition:
      background-color 0.2s ease,
      border-color 0.2s ease;

    &:hover {
      background-color: var(--q-primary, #0d1441);
      opacity: 0.9;
      // background-color: rgba(13, 20, 65, 0.05);
      // border-color: var(--q-primary);
    }
  }

  .facility-card-primary-btn {
    font-size: 12px;
    font-weight: 600;
    padding: 4px 12px;
    transition: all 0.2s ease;

    &:hover {
      background-color: rgba(13, 20, 65, 0.08);
      opacity: 0.9;
    }
  }
}

/* Scrollbars */
.listings::-webkit-scrollbar {
  width: 5px;
}
.listings::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}
.listings::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;

  &:hover {
    background: #94a3b8;
  }
}

.listings {
  .item-cta {
    position: relative;
    border: 1px dashed var(--q-primary);
    background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
    border-radius: 12px;
    margin: 16px 8px;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: pointer;

    .cta-icon-wrapper {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: rgba(var(--q-primary-rgb), 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .item-cta-desc {
      max-width: 290px;
      line-height: 1.45;
      margin-left: auto;
      margin-right: auto;
    }

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05) !important;
    }

    &.standalone-cta {
      border-style: solid;
      background: #ffffff;
    }
  }
}

.map-locations {
  width: 60%;
  height: 100%;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  display: block !important;

  .basemap {
    width: 100%;
    height: 100%;
    border-radius: 12px;
  }
}

/* Expanded state dimensions */
.main-layout-container.is-map-expanded {
  min-height: 85vh;

  .map-locations {
    width: 100%;
    flex: 1 1 100%;
  }

  .map-locations,
  .basemap {
    min-height: 85vh;
  }
}

/* ListView dimensions */
.main-layout-container.is-list-view {
  height: fit-content;
  min-height: auto;
  width: 100%;

  .side-content {
    width: 100%;
    max-width: 100%;
  }

  .listings {
    display: grid;
    /* Responsive Grid: 1 col on mobile, 2 on tablet, 3 on desktop, 4 on wide screens */
    grid-template-columns: repeat(1, 1fr);
    gap: 16px;
    width: 100%;

    @media (min-width: 600px) {
      grid-template-columns: repeat(2, 1fr);
    }

    @media (min-width: 1024px) {
      grid-template-columns: repeat(3, 1fr); // Default 3 across on desktop
    }

    // @media (min-width: 1440px) {
    //   grid-template-columns: repeat(4, 1fr); // 4 across on extra-wide screens
    // }

    .item {
      width: 100%;
      height: 100%; /* Ensures cards stretch uniformly across rows */
      margin: 0; /* Clear vertical margins used in single-column layout */
      border: 1px solid #e2e8f0;
      border-radius: 12px;
    }

    // Hide CTA while on ListView
    .item-cta {
      display: none;
    }
  }

  .map-locations {
    display: none !important;
  }
}

/* Custom Control Style Alignments */
:deep(.custom-max-btn) {
  display: flex !important;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  width: 29px;
  height: 29px;
}

:deep(.custom-max-btn svg) {
  width: 18px;
  height: 18px;
  fill: #333333;
}

.muted {
  color: #6c757d;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.email {
  color: var(--q-primary, #0d1441);
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}

/* Skeleton Utility Layout Styles */
.skeleton-filter-pill {
  width: 68px;
  height: 34px;
  border-radius: 18px !important;
  margin-top: 8px;
  margin-right: 8px;
}

.skeleton-pill-btn {
  border-radius: 18px !important;
}

.basemap-skeleton {
  border-radius: 12px;
  width: 100%;
  height: 100%;
}

/* Transition for the status pill */
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translate(-50%, -6px);
}

.error-container {
  min-height: 280px;
  width: 100%;
  line-height: 1.4;
}

.empty-state-container {
  min-height: 280px;
  width: 100%;

  .style-max-width {
    max-width: 100%;
    line-height: 1.4;
  }
}

.mobile-filters {
  width: 420px;
  max-width: 90vw;
}

@media only screen and (max-width: 768px) {
  .mobile-filter-bar :deep(.q-banner) {
    flex-basis: 100%;
  }

  :deep(.custom-max-btn) {
    display: none !important;
  }

  .section {
    flex-direction: column;
    height: auto;
  }

  .side-content {
    width: 100%;
    height: auto;
  }

  .listings {
    padding-right: 0;
  }
}
</style>

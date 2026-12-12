<template>
  <div class="full-bleed-map-wrapper">
    <div v-if="coordinates && !mapError" class="map-stage">
      <div ref="mapElement" class="hero-full-map" aria-label="Facility location map"></div>

      <!-- Permanent Facility Overlay Card -->
      <aside
        v-if="facilityInfo"
        class="facility-overlay-card q-pa-sm rounded-borders shadow-4"
        aria-label="Facility summary"
      >
        <div class="lt-sm row items-center justify-between no-wrap q-gutter-xs">
          <div class="text-subtitle2 text-weight-bold text-grey-9 ellipsis col">
            {{ facilityInfo.name }}
          </div>

          <q-btn
            flat
            dense
            round
            size="sm"
            color="primary"
            class="mobile-expand-btn"
            :icon="isExpanded ? 'expand_less' : 'expand_more'"
            :aria-expanded="isExpanded"
            :aria-label="isExpanded ? 'Collapse facility details' : 'Expand facility details'"
            @click.stop="isExpanded = !isExpanded"
          />
        </div>

        <div class="facility-card-details" :class="{ 'is-expanded': isExpanded }">
          <div class="row no-wrap items-center q-gutter-sm" :class="{ 'q-mt-xs': isExpanded }">
            <q-img
              v-if="facilityInfo.imageUrl"
              :src="facilityInfo.imageUrl ?? ''"
              :alt="facilityInfo.name"
              class="card-thumb rounded-borders"
              fit="cover"
            />
            <div class="col min-w-0">
              <div class="gt-xs text-subtitle2 text-weight-bold text-grey-9 ellipsis">
                {{ facilityInfo.name }}
              </div>
              <div class="text-caption text-grey-7 line-clamp-2">
                {{ facilityInfo.address || "Address not yet provided" }}
              </div>
              <div
                v-if="userLocation && distanceKm !== null"
                class="text-caption text-weight-medium text-primary q-mt-xs"
              >
                {{ distanceKm.toFixed(1) }} km away
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <div v-else class="map-fallback flex flex-center q-pa-md">
      <p class="text-body2 q-mb-none text-grey-7">
        {{ mapError || "Location coordinates not yet provided." }}
      </p>
    </div>
  </div>
</template>

<script lang="ts">
import axios from "axios";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { computed, defineComponent, onMounted, onUnmounted, ref, watch, type PropType } from "vue";
import { MAPBOX_TOKEN } from "../../secrets.config";
import type { FacilityMapMeta } from "../../types/facility.types";
import type { Coordinates } from "../../types/user.types";

const routeSourceId = "facility-driving-route";

function haversineDistanceKm(from: Coordinates, to: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const [lon1, lat1] = from;
  const [lon2, lat2] = to;
  const earthRadiusKm = 6371;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  return 2 * earthRadiusKm * Math.asin(Math.sqrt(a));
}

export default defineComponent({
  name: "FacilityLocationMap",
  props: {
    coordinates: {
      type: [Array, null] as unknown as PropType<Coordinates | null>,
      required: true,
    },
    facilityInfo: {
      type: Object as PropType<FacilityMapMeta | null>,
      default: null,
    },
    userLocation: {
      type: [Array, null] as unknown as PropType<Coordinates | null>,
      default: null,
    },
    autoRouteTrigger: {
      type: Number,
      default: 0,
    },
  },
  emits: ["ready-change", "route-loading", "route-status"],

  setup(props, { emit }) {
    const mapElement = ref<HTMLElement | null>(null);
    const mapReady = ref(false);
    const mapError = ref("");
    const isExpanded = ref(false);
    const loadingRoute = ref(false);

    let map: mapboxgl.Map | undefined;
    let facilityMarker: mapboxgl.Marker | undefined;
    let userMarker: mapboxgl.Marker | undefined;
    let mapLoadTimeout: ReturnType<typeof setTimeout> | undefined;
    let routeDrawnForCurrentSession = false;
    const request = new AbortController();

    const distanceKm = computed<number | null>(() => {
      if (!props.coordinates || !props.userLocation) return null;
      return haversineDistanceKm(props.userLocation, props.coordinates);
    });

    const setMapReady = (ready: boolean) => {
      mapReady.value = ready;
      emit("ready-change", ready);
    };

    const setRouteLoading = (loading: boolean) => {
      loadingRoute.value = loading;
      emit("route-loading", loading);
    };

    const showMapError = () => {
      clearTimeout(mapLoadTimeout);
      facilityMarker?.remove();
      facilityMarker = undefined;
      userMarker?.remove();
      userMarker = undefined;
      map?.remove();
      map = undefined;
      setMapReady(false);
      mapError.value = "Map unavailable.";
    };

    const drawRoute = async (origin: Coordinates) => {
      const destination = props.coordinates;
      const mapInstance = map;
      if (!destination || !mapInstance || !MAPBOX_TOKEN || loadingRoute.value) return;

      setRouteLoading(true);
      emit("route-status", "");

      try {
        const { data } = await axios.get<{ routes?: { geometry?: GeoJSON.LineString }[] }>(
          `https://api.mapbox.com/directions/v5/mapbox/driving/${origin.join(",")};${destination.join(",")}?geometries=geojson&access_token=${encodeURIComponent(MAPBOX_TOKEN)}`,
          { signal: request.signal, timeout: 15000 },
        );
        if (request.signal.aborted) return;

        const geometry = data.routes?.[0]?.geometry;
        if (!geometry?.coordinates.length) {
          emit("route-status", "No driving route found.");
          return;
        }

        mapInstance.getSource<mapboxgl.GeoJSONSource>(routeSourceId)?.setData({
          type: "Feature",
          properties: {},
          geometry,
        });

        userMarker?.remove();
        const userEl = document.createElement("div");
        userEl.className = "user-location-marker";
        userMarker = new mapboxgl.Marker(userEl).setLngLat(origin).addTo(mapInstance);

        const bounds = new mapboxgl.LngLatBounds(origin, destination);
        for (const [longitude, latitude] of geometry.coordinates) {
          if (longitude !== undefined && latitude !== undefined) {
            bounds.extend([longitude, latitude]);
          }
        }
        mapInstance.fitBounds(bounds, { padding: 60, maxZoom: 15 });
        routeDrawnForCurrentSession = true;
      } catch {
        if (!request.signal.aborted) {
          emit("route-status", "Driving directions are unavailable. Try again.");
        }
      } finally {
        setRouteLoading(false);
      }
    };

    const requestDrivingDirections = () => {
      if (loadingRoute.value || request.signal.aborted) return;

      if (props.userLocation) {
        void drawRoute(props.userLocation);
        return;
      }

      if (!navigator.geolocation) {
        emit("route-status", "Location is unavailable on this device.");
        return;
      }

      setRouteLoading(true);
      emit("route-status", "");

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const origin: Coordinates = [position.coords.longitude, position.coords.latitude];
          void drawRoute(origin);
        },
        (error) => {
          if (request.signal.aborted) return;
          setRouteLoading(false);
          emit(
            "route-status",
            error.code === 1
              ? "Allow location access to get driving directions."
              : "Your location is unavailable. Try again.",
          );
        },
        { enableHighAccuracy: true, timeout: 8000 },
      );
    };

    watch(
      () => props.autoRouteTrigger,
      (val) => {
        if (val > 0 && mapReady.value) {
          requestDrivingDirections();
        }
      },
    );

    watch(
      () => props.userLocation,
      (loc) => {
        if (loc && mapReady.value && !routeDrawnForCurrentSession) {
          void drawRoute(loc);
        }
      },
    );

    onMounted(() => {
      if (!props.coordinates || !mapElement.value) return;
      if (!MAPBOX_TOKEN) {
        mapError.value = "Map unavailable.";
        return;
      }

      try {
        map = new mapboxgl.Map({
          accessToken: MAPBOX_TOKEN,
          container: mapElement.value,
          style: "mapbox://styles/mapbox/streets-v11",
          center: props.coordinates,
          zoom: 14,
          scrollZoom: false,
        });

        facilityMarker = new mapboxgl.Marker({ color: "#b71c1c" })
          .setLngLat(props.coordinates)
          .addTo(map);

        map.addControl(new mapboxgl.NavigationControl(), "top-right");

        mapLoadTimeout = setTimeout(showMapError, 15000);
        map.once("load", () => {
          clearTimeout(mapLoadTimeout);
          map?.addSource(routeSourceId, {
            type: "geojson",
            data: { type: "FeatureCollection", features: [] },
          });
          map?.addLayer({
            id: routeSourceId,
            type: "line",
            source: routeSourceId,
            layout: { "line-join": "round", "line-cap": "round" },
            paint: { "line-color": "#0d1441", "line-width": 5 },
          });
          setMapReady(true);

          if (props.userLocation && !routeDrawnForCurrentSession) {
            void drawRoute(props.userLocation);
          }
        });
      } catch {
        showMapError();
      }
    });

    onUnmounted(() => {
      clearTimeout(mapLoadTimeout);
      request.abort();
      facilityMarker?.remove();
      facilityMarker = undefined;
      userMarker?.remove();
      userMarker = undefined;
      map?.remove();
      map = undefined;
    });

    return {
      mapElement,
      mapError,
      isExpanded,
      distanceKm,
      requestDrivingDirections,
    };
  },
});
</script>

<style lang="scss" scoped>
.full-bleed-map-wrapper {
  width: 100%;
  background-color: #f1f5f9;
}

.map-stage {
  position: relative;
  width: 100%;
}

.hero-full-map {
  width: 100%;
  height: clamp(320px, 44vh, 480px);
}

.map-fallback {
  width: 100%;
  height: 220px;
}

.facility-overlay-card {
  position: absolute;
  top: 16px;
  left: 16px;
  z-index: 10;
  width: min(340px, calc(100% - 32px));
  background: #ffffff;
  border: 1px solid #e2e8f0;
}

.card-thumb {
  width: 68px;
  height: 68px;
  flex-shrink: 0;
}

.min-w-0 {
  min-width: 0;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Desktop: always show address, distance, and image; hide mobile expand button */
.mobile-expand-btn {
  display: none;
}

.facility-card-details {
  display: block;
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

/* Mobile: show only facility name until expanded */
@media (max-width: 599px) {
  .facility-overlay-card {
    width: min(260px, calc(100% - 32px));
  }

  .mobile-expand-btn {
    display: inline-flex;
  }

  .facility-card-details {
    display: none;

    &.is-expanded {
      display: block;
    }
  }
}
</style>

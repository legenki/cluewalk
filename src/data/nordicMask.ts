// Simplified accurate GeoJSON rings for Scandinavia (Peninsula + Denmark/Zealand + Gotland)
// Used for inverted mask (everything outside Nordics softly covered) and subtle coastline outline.

const SCANDINAVIA_PENINSULA: [number, number][] = [
  // West/South Norway -> Oslo Fjord -> West Sweden -> Skåne
  [5.0, 60.4],
  [5.3, 59.0],
  [5.7, 58.6],
  [6.6, 58.1],
  [8.0, 58.1],
  [9.5, 58.9],
  [10.4, 59.1],
  [10.7, 59.95], // Oslo
  [11.2, 59.1],
  [11.4, 58.3],
  [11.9, 57.7], // Göteborg
  [12.2, 57.1], // Varberg
  [12.8, 56.6],
  [12.6, 56.1],
  [12.9, 55.6], // Malmö
  [13.1, 55.35],
  [14.2, 55.4],
  [14.3, 55.9],
  [15.6, 56.15],
  [16.3, 56.65],
  [16.6, 57.4],
  [16.7, 58.1],
  [17.8, 58.85],
  [18.3, 59.3], // Stockholm archipelago
  [18.9, 59.7],
  [17.9, 60.5],
  [17.2, 60.7],
  [17.4, 62.4],
  [18.8, 63.3],
  [20.4, 63.8],
  [21.5, 64.7],
  [22.4, 65.7],
  [24.2, 65.8], // Tornio / Finland border
  [25.5, 65.0],
  [24.8, 64.2],
  [21.4, 63.0],
  [21.3, 61.5],
  [21.5, 60.5],
  [22.3, 59.8],
  [24.9, 60.15], // Helsinki
  [27.8, 60.5],
  [30.2, 61.5],
  [30.0, 64.5],
  [29.5, 67.5],
  [28.5, 70.0],
  [25.0, 71.1],
  [18.5, 69.8],
  [14.0, 67.5],
  [10.5, 65.0],
  [6.2, 62.5],
  [5.0, 60.4],
];

const DENMARK_MAIN: [number, number][] = [
  [8.1, 55.5],
  [8.2, 56.8],
  [9.8, 57.6],
  [10.6, 57.7],
  [10.4, 56.6],
  [10.9, 56.3],
  [10.2, 55.9],
  [9.8, 55.2],
  [9.5, 54.85],
  [8.6, 54.9],
  [8.1, 55.5],
];

const ZEALAND_CPH: [number, number][] = [
  [11.1, 55.7],
  [12.3, 56.15],
  [12.65, 55.9],
  [12.68, 55.65], // Copenhagen
  [12.3, 55.2],
  [11.4, 55.0],
  [11.1, 55.7],
];

const GOTLAND_VISBY: [number, number][] = [
  [18.12, 57.32],
  [18.28, 57.64], // Visby
  [18.65, 57.88],
  [18.95, 57.86],
  [18.78, 57.45],
  [18.42, 57.05],
  [18.15, 56.92],
  [18.12, 57.32],
];

const WORLD_OUTER: [number, number][] = [
  [-180, -85],
  [180, -85],
  [180, 85],
  [-180, 85],
  [-180, -85],
];

export function buildNordicInvertedMaskGeoJson() {
  return {
    type: 'FeatureCollection' as const,
    features: [
      {
        type: 'Feature' as const,
        properties: {},
        geometry: {
          type: 'Polygon' as const,
          coordinates: [
            WORLD_OUTER,
            SCANDINAVIA_PENINSULA,
            DENMARK_MAIN,
            ZEALAND_CPH,
            GOTLAND_VISBY,
          ],
        },
      },
    ],
  };
}

export function buildNordicOutlineGeoJson() {
  return {
    type: 'FeatureCollection' as const,
    features: [SCANDINAVIA_PENINSULA, DENMARK_MAIN, ZEALAND_CPH, GOTLAND_VISBY].map((ring) => ({
      type: 'Feature' as const,
      properties: {},
      geometry: {
        type: 'LineString' as const,
        coordinates: ring,
      },
    })),
  };
}

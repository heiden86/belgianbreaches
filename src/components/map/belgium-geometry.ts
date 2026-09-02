/**
 * Schematic Belgium outline for the map page.
 *
 * No cartographic provider is configured in the V1 prototype, so rather than
 * breaking the page (spec §23) the map is drawn from a coarse, hand-simplified
 * national border expressed in real WGS-84 coordinates. Incident markers use the
 * exact same projection as the outline, so a point always lands where it should
 * relative to the border, at the resolution this schematic supports.
 *
 * It is deliberately not survey-accurate: it is a locator, not a basemap.
 */

export const BELGIUM_BOUNDS = {
  minLon: 2.45,
  maxLon: 6.5,
  minLat: 49.45,
  maxLat: 51.55,
} as const;

export const MAP_VIEWBOX = { width: 1000, height: 820 } as const;

/** Equirectangular projection, shared by the outline and every marker. */
export function project(longitude: number, latitude: number): { x: number; y: number } {
  const { minLon, maxLon, minLat, maxLat } = BELGIUM_BOUNDS;
  return {
    x: ((longitude - minLon) / (maxLon - minLon)) * MAP_VIEWBOX.width,
    y: ((maxLat - latitude) / (maxLat - minLat)) * MAP_VIEWBOX.height,
  };
}

/** Border ring, clockwise from the western end of the North Sea coast. */
const BORDER: [number, number][] = [
  [2.55, 51.09],
  [2.93, 51.24],
  [3.15, 51.34],
  [3.37, 51.38],
  [3.58, 51.3],
  [3.79, 51.22],
  [4.05, 51.25],
  [4.22, 51.36],
  [4.4, 51.45],
  [4.53, 51.48],
  [4.84, 51.5],
  [5.03, 51.47],
  [5.1, 51.43],
  [5.24, 51.31],
  [5.56, 51.22],
  [5.84, 51.15],
  [5.72, 50.95],
  [5.69, 50.8],
  [5.85, 50.76],
  [6.02, 50.75],
  [6.24, 50.62],
  [6.41, 50.32],
  [6.19, 50.13],
  [6.13, 49.98],
  [5.9, 49.9],
  [5.82, 49.72],
  [5.74, 49.54],
  [5.45, 49.55],
  [5.15, 49.71],
  [4.87, 49.79],
  [4.79, 50.15],
  [4.2, 49.96],
  [4.13, 50.14],
  [3.66, 50.34],
  [3.15, 50.78],
  [2.87, 50.7],
  [2.6, 50.81],
  [2.55, 51.09],
];

export const BELGIUM_PATH = BORDER.map(([lon, lat], index) => {
  const { x, y } = project(lon, lat);
  return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
}).join(' ') + ' Z';

/** Province anchors used for the faint reference labels. */
export const PROVINCE_ANCHORS: { name: string; lon: number; lat: number }[] = [
  { name: 'West Flanders', lon: 3.05, lat: 51.02 },
  { name: 'East Flanders', lon: 3.79, lat: 51.02 },
  { name: 'Antwerp', lon: 4.72, lat: 51.22 },
  { name: 'Limburg', lon: 5.45, lat: 51.0 },
  { name: 'Flemish Brabant', lon: 4.62, lat: 50.9 },
  { name: 'Brussels-Capital', lon: 4.35, lat: 50.85 },
  { name: 'Walloon Brabant', lon: 4.55, lat: 50.68 },
  { name: 'Hainaut', lon: 3.95, lat: 50.45 },
  { name: 'Namur', lon: 4.85, lat: 50.3 },
  { name: 'Liège', lon: 5.65, lat: 50.55 },
  { name: 'Luxembourg', lon: 5.5, lat: 49.95 },
];

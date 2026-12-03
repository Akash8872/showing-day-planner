export const CITIES = {
  brampton: {
    name: "Brampton",
    latitude: 43.7315,
    longitude: -79.7624,
  },
  mississauga: {
    name: "Mississauga",
    latitude: 43.5890,
    longitude: -79.6441,
  },
  toronto: {
    name: "Toronto",
    latitude: 43.6532,
    longitude: -79.3832,
  },
  vaughan: {
    name: "Vaughan",
    latitude: 43.8361,
    longitude: -79.4983,
  },
  oakville: {
    name: "Oakville",
    latitude: 43.4675,
    longitude: -79.6877,
  },
  milton: {
    name: "Milton",
    latitude: 43.5183,
    longitude: -79.8774,
  },
} as const;

export type CityId = keyof typeof CITIES;

export const TIMEZONE = "America/Toronto";

export function isValidCity(value: string): value is CityId {
  return Object.prototype.hasOwnProperty.call(CITIES, value);
}

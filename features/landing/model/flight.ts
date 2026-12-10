export type FlightStop = "start" | "via" | "land";

export const flightStopSelector = "[data-flight-stop]";

export function flightStopProps(stop: FlightStop) {
  return { "data-flight-stop": stop };
}

export function flightStopQuery(stop: FlightStop) {
  return `[data-flight-stop="${stop}"]`;
}

export type WorkloadStatus = "comfortable" | "busy" | "overload";

const comfortableSharePercent = 70;

export function getWorkloadStatus(
  load: number,
  capacity: number,
): WorkloadStatus {
  if (load * 100 <= comfortableSharePercent * capacity) return "comfortable";
  if (load <= capacity) return "busy";
  return "overload";
}

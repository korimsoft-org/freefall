export function shatters(
  fallSpeed: number,
  solidSpeed: number,
  breakSpeed: number,
): boolean {
  return fallSpeed - solidSpeed >= breakSpeed;
}

/**
 * Returns the base URL of the site depending on the environment.
 */
export function getBaseUrl(astro: Astro): string {
  if (import.meta.env.DEV) {
    return `http://localhost:4321`;
  }

  return astro.site?.origin ?? "https://blog.pawcode.de";
}

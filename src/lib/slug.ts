/** "Gambler's Fallacy" -> "gamblers-fallacy". Public URLs: never change the rule. */
export function fallacySlug(name: string): string {
  return name.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-");
}

export const guideUrl = (name: string) => `/fallacies/${fallacySlug(name)}/`;

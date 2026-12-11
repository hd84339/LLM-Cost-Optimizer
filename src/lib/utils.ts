export type ClassValue = string | false | null | undefined;

/**
 * Merges non-empty CSS class strings in declaration order without extra runtime dependencies.
 */
export function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}


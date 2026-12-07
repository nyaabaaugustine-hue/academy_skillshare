import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** shadcn/ui class-name helper: merge conditionally and de-duplicate Tailwind. */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

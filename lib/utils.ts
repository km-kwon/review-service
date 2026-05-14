import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function countKoreanChars(value: string) {
  return Array.from(value ?? "").length;
}

export function formatDate(value: string | Date) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(typeof value === "string" ? new Date(value) : value);
}

export function toJsonTextarea(value: unknown) {
  return JSON.stringify(value ?? [], null, 2);
}

export function parseJsonTextarea<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

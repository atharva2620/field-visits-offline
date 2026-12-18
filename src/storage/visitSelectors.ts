import type { Visit } from '../types/visit';

export function isSameLocalDay(iso: string, now = new Date()): boolean {
  const date = new Date(iso);
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

export function getTodaysVisits(visits: Visit[], now = new Date()): Visit[] {
  return visits
    .filter((visit) => isSameLocalDay(visit.createdAt, now))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

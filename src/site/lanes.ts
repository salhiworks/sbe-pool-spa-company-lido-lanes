// The three lanes: every service is in one of them, and each lane is a
// different kind of request — BUILD something new, RENEW a pool you have,
// CARE for one through the seasons. The engine stores services, not lanes, so
// which service swims in which lane is design and lives here (a service the
// owner adds later in the dashboard appears under "Also" until it is added to
// a lane below — CUSTOMIZE.md, "Lanes"). The lanes' words are the owner's
// (content.ts, "The lanes").
import type { Service } from '@profitstudio/service-business-engine';

export type LaneId = 'build' | 'renew' | 'care';
export const LANE_IDS: readonly LaneId[] = ['build', 'renew', 'care'];

export const SERVICE_LANES: Record<string, LaneId> = {
  'outdoor-pools': 'build',
  'indoor-pools': 'build',
  'hot-tubs-and-swim-spas': 'build',
  'pool-renovation': 'renew',
  'plant-room-and-equipment': 'renew',
  'pool-care': 'care',
  'hot-tub-care': 'care',
};

export const laneOf = (slug: string): LaneId | null => SERVICE_LANES[slug] ?? null;
export const laneNumber = (lane: LaneId): number => LANE_IDS.indexOf(lane) + 1;
export const isLane = (value: string | null | undefined): value is LaneId => !!value && (LANE_IDS as readonly string[]).includes(value);

/** The services in each lane, in the owner's order, and those in no lane. */
export function servicesByLane(services: Service[]): Record<LaneId, Service[]> & { other: Service[] } {
  const groups = { build: [] as Service[], renew: [] as Service[], care: [] as Service[], other: [] as Service[] };
  for (const s of services) groups[laneOf(s.slug) ?? 'other'].push(s);
  return groups;
}

/** The lane's default name when the owner leaves its title empty. */
export const LANE_FALLBACK: Record<LaneId, string> = { build: 'Build', renew: 'Renew', care: 'Care' };

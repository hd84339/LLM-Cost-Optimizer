import {
  createDefaultWorkload,
  workloadLineSchema,
} from "@/lib/validation/workload";
import type { WorkloadLine } from "@/types";

export const WORKLOAD_STORAGE_KEY = "tokenwise.workloads.v1";
export const WORKLOAD_STORAGE_VERSION = 1;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface PersistedWorkloadEnvelope {
  readonly version: number;
  readonly activeWorkloadId: string | null;
  readonly workloads: readonly WorkloadLine[];
}

export interface LoadedWorkloadsResult {
  readonly workloads: WorkloadLine[];
  readonly activeWorkloadId: string | null;
  readonly recoveredFromCorruption: boolean;
  readonly hasStoredData: boolean;
}

function resolveBrowserStorage(storage?: StorageLike): StorageLike | null {
  if (storage) {
    return storage;
  }
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadWorkloadsState(
  storage?: StorageLike,
): LoadedWorkloadsResult {
  const target = resolveBrowserStorage(storage);
  if (!target) {
    const starter = createDefaultWorkload({ id: "wl_starter_default" });
    return {
      workloads: [starter],
      activeWorkloadId: starter.id,
      recoveredFromCorruption: false,
      hasStoredData: false,
    };
  }

  let raw: string | null = null;
  try {
    raw = target.getItem(WORKLOAD_STORAGE_KEY);
  } catch {
    const starter = createDefaultWorkload();
    return {
      workloads: [starter],
      activeWorkloadId: starter.id,
      recoveredFromCorruption: true,
      hasStoredData: false,
    };
  }

  if (raw === null) {
    const starter = createDefaultWorkload();
    return {
      workloads: [starter],
      activeWorkloadId: starter.id,
      recoveredFromCorruption: false,
      hasStoredData: false,
    };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    const starter = createDefaultWorkload();
    return {
      workloads: [starter],
      activeWorkloadId: starter.id,
      recoveredFromCorruption: true,
      hasStoredData: false,
    };
  }

  if (
    typeof parsedJson !== "object" ||
    parsedJson === null ||
    !("version" in parsedJson) ||
    (parsedJson as { version: unknown }).version !== WORKLOAD_STORAGE_VERSION ||
    !("workloads" in parsedJson) ||
    !Array.isArray((parsedJson as { workloads: unknown }).workloads)
  ) {
    const starter = createDefaultWorkload();
    return {
      workloads: [starter],
      activeWorkloadId: starter.id,
      recoveredFromCorruption: true,
      hasStoredData: false,
    };
  }

  const envelope = parsedJson as {
    version: number;
    activeWorkloadId?: unknown;
    workloads: unknown[];
  };

  const validWorkloads: WorkloadLine[] = [];
  const seenIds = new Set<string>();
  let droppedInvalidItem = false;

  for (const item of envelope.workloads) {
    const parsedItem = workloadLineSchema.safeParse(item);
    if (!parsedItem.success || seenIds.has(parsedItem.data.id)) {
      droppedInvalidItem = true;
      continue;
    }
    seenIds.add(parsedItem.data.id);
    validWorkloads.push(parsedItem.data);
  }

  // If the stored array had entries and every single one was invalid, reset safely.
  if (envelope.workloads.length > 0 && validWorkloads.length === 0) {
    const starter = createDefaultWorkload();
    return {
      workloads: [starter],
      activeWorkloadId: starter.id,
      recoveredFromCorruption: true,
      hasStoredData: false,
    };
  }

  const candidateActiveId =
    typeof envelope.activeWorkloadId === "string"
      ? envelope.activeWorkloadId
      : null;
  const activeExists =
    candidateActiveId !== null &&
    validWorkloads.some((workload) => workload.id === candidateActiveId);

  return {
    workloads: validWorkloads,
    activeWorkloadId: activeExists
      ? candidateActiveId
      : (validWorkloads[0]?.id ?? null),
    recoveredFromCorruption: droppedInvalidItem,
    hasStoredData: true,
  };
}

export function saveWorkloadsState(
  state: {
    readonly workloads: readonly WorkloadLine[];
    readonly activeWorkloadId: string | null;
  },
  storage?: StorageLike,
): boolean {
  const target = resolveBrowserStorage(storage);
  if (!target) {
    return false;
  }

  const validWorkloads: WorkloadLine[] = [];
  for (const item of state.workloads) {
    const parsed = workloadLineSchema.safeParse(item);
    if (parsed.success) {
      validWorkloads.push(parsed.data);
    }
  }

  const envelope: PersistedWorkloadEnvelope = {
    version: WORKLOAD_STORAGE_VERSION,
    activeWorkloadId: state.activeWorkloadId,
    workloads: validWorkloads,
  };

  try {
    target.setItem(WORKLOAD_STORAGE_KEY, JSON.stringify(envelope));
    return true;
  } catch {
    return false;
  }
}

export function clearWorkloadsStorage(storage?: StorageLike): void {
  const target = resolveBrowserStorage(storage);
  if (!target) {
    return;
  }
  try {
    target.removeItem(WORKLOAD_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors in restricted browser modes.
  }
}

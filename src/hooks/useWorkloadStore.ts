"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import {
  clearWorkloadsStorage,
  loadWorkloadsState,
  saveWorkloadsState,
} from "@/lib/persistence/workload-storage";
import {
  createDefaultWorkload,
  workloadInputSchema,
  type WorkloadFormInput,
} from "@/lib/validation/workload";
import type { WorkloadLine } from "@/types";

export interface UpdateWorkloadResult {
  readonly success: boolean;
  readonly error?: string;
}

const emptySubscribe = () => () => {};

/**
 * Returns false on SSR and initial hydration pass, then true on client.
 * Prevents SSR hydration mismatches and avoids overwriting localStorage before load.
 */
export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function useWorkloadStore() {
  const [persistedState, setPersistedState] = useState(() =>
    loadWorkloadsState(),
  );
  const [draftsById, setDraftsById] = useState<
    Record<string, WorkloadFormInput>
  >({});

  const { workloads, activeWorkloadId, recoveredFromCorruption } =
    persistedState;

  const persist = useCallback(
    (nextWorkloads: WorkloadLine[], nextActiveId: string | null) => {
      saveWorkloadsState({
        workloads: nextWorkloads,
        activeWorkloadId: nextActiveId,
      });
    },
    [],
  );

  const selectWorkload = useCallback(
    (id: string) => {
      setPersistedState((prev) => {
        persist(prev.workloads, id);
        return {
          ...prev,
          activeWorkloadId: id,
        };
      });
    },
    [persist],
  );

  const saveDraft = useCallback((id: string, draft: WorkloadFormInput) => {
    setDraftsById((prev) => ({
      ...prev,
      [id]: draft,
    }));
  }, []);

  const discardDraft = useCallback((id: string) => {
    setDraftsById((prev) => {
      if (!(id in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const addWorkload = useCallback((): WorkloadLine => {
    const created = createDefaultWorkload({
      label: `Workload #${workloads.length + 1}`,
    });
    const nextWorkloads = [...workloads, created];
    setPersistedState({
      workloads: nextWorkloads,
      activeWorkloadId: created.id,
      recoveredFromCorruption: false,
      hasStoredData: true,
    });
    persist(nextWorkloads, created.id);
    return created;
  }, [persist, workloads]);

  const addConfiguredWorkload = useCallback(
    (input: WorkloadFormInput): UpdateWorkloadResult & { readonly workload?: WorkloadLine } => {
      const parsed = workloadInputSchema.safeParse(input);
      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        return {
          success: false,
          error: firstIssue?.message ?? "Please review the highlighted fields.",
        };
      }

      const created = createDefaultWorkload({
        label:
          parsed.data.label.trim() || `Workload #${workloads.length + 1}`,
        provider: parsed.data.provider,
        modelId: parsed.data.modelId,
        monthlyRequests: parsed.data.monthlyRequests,
        avgInputTokens: parsed.data.avgInputTokens,
        avgOutputTokens: parsed.data.avgOutputTokens,
        taskType: parsed.data.taskType,
        qualityRequirement: parsed.data.qualityRequirement,
        repeatedPrefixSharePct: parsed.data.repeatedPrefixSharePct,
        batchEligibleSharePct: parsed.data.batchEligibleSharePct,
      });

      const nextWorkloads = [...workloads, created];
      setPersistedState({
        workloads: nextWorkloads,
        activeWorkloadId: created.id,
        recoveredFromCorruption: false,
        hasStoredData: true,
      });
      persist(nextWorkloads, created.id);

      return { success: true, workload: created };
    },
    [persist, workloads],
  );

  const updateWorkload = useCallback(
    (id: string, input: WorkloadFormInput): UpdateWorkloadResult => {
      const parsed = workloadInputSchema.safeParse(input);
      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        return {
          success: false,
          error: firstIssue?.message ?? "Please review the highlighted fields.",
        };
      }

      const nextWorkloads = workloads.map((item) =>
        item.id === id
          ? {
              ...parsed.data,
              id: item.id,
              updatedAt: new Date().toISOString(),
            }
          : item,
      );

      setPersistedState((prev) => ({
        ...prev,
        workloads: nextWorkloads,
        recoveredFromCorruption: false,
        hasStoredData: true,
      }));
      discardDraft(id);
      persist(nextWorkloads, activeWorkloadId);

      return { success: true };
    },
    [activeWorkloadId, discardDraft, persist, workloads],
  );

  const removeWorkload = useCallback(
    (id: string) => {
      const nextWorkloads = workloads.filter((item) => item.id !== id);
      const nextActiveId =
        activeWorkloadId === id
          ? (nextWorkloads[0]?.id ?? null)
          : activeWorkloadId;

      setPersistedState((prev) => ({
        ...prev,
        workloads: nextWorkloads,
        activeWorkloadId: nextActiveId,
        hasStoredData: true,
      }));
      discardDraft(id);
      persist(nextWorkloads, nextActiveId);
    },
    [activeWorkloadId, discardDraft, persist, workloads],
  );

  const resetWorkloads = useCallback(() => {
    clearWorkloadsStorage();
    const starter = createDefaultWorkload();
    const nextWorkloads = [starter];
    setPersistedState({
      workloads: nextWorkloads,
      activeWorkloadId: starter.id,
      recoveredFromCorruption: false,
      hasStoredData: true,
    });
    setDraftsById({});
    persist(nextWorkloads, starter.id);
  }, [persist]);

  const activeWorkload =
    workloads.find((item) => item.id === activeWorkloadId) ?? null;

  const activeDraft =
    activeWorkloadId && activeWorkloadId in draftsById
      ? draftsById[activeWorkloadId]
      : null;

  return {
    workloads,
    activeWorkload,
    activeWorkloadId,
    activeDraft,
    draftsById,
    recoveredNotice: recoveredFromCorruption,
    selectWorkload,
    saveDraft,
    discardDraft,
    addWorkload,
    addConfiguredWorkload,
    updateWorkload,
    removeWorkload,
    resetWorkloads,
  };
}

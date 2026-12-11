"use client";

import { AlertCircle, Info, RotateCcw } from "lucide-react";
import { useState } from "react";
import { AiWorkloadIntake } from "@/components/features/workload/AiWorkloadIntake";
import { WorkloadEditorForm } from "@/components/features/workload/WorkloadEditorForm";
import { WorkloadSummaryList } from "@/components/features/workload/WorkloadSummaryList";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Card, CardContent } from "@/components/shared/Card";
import { LoadingCard } from "@/components/shared/LoadingState";
import { useIsHydrated, useWorkloadStore } from "@/hooks/useWorkloadStore";

function WorkloadWorkspaceContent() {
  const {
    workloads,
    activeWorkload,
    activeWorkloadId,
    activeDraft,
    draftsById,
    recoveredNotice,
    selectWorkload,
    saveDraft,
    discardDraft,
    addWorkload,
    addConfiguredWorkload,
    updateWorkload,
    removeWorkload,
    resetWorkloads,
  } = useWorkloadStore();

  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-[#0b1224] px-4 py-3.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5 text-sm text-slate-300">
          <Badge variant="accent">
            Phase 3 &middot; AI Intake &amp; Persistence Active
          </Badge>
          <span>
            Describe workloads in plain English or configure manually below.
            Cost calculations follow in Phases 4–5.
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {confirmReset ? (
            <>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  resetWorkloads();
                  setConfirmReset(false);
                }}
              >
                Confirm reset
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset all workloads
            </Button>
          )}
        </div>
      </div>

      {recoveredNotice && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          <p>
            Stored workload data was incomplete or corrupted and has been safely
            recovered to valid defaults.
          </p>
        </div>
      )}

      <AiWorkloadIntake onConfirmWorkload={addConfiguredWorkload} />

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <WorkloadSummaryList
            workloads={workloads}
            activeWorkloadId={activeWorkloadId}
            draftsById={draftsById}
            onSelect={selectWorkload}
            onAdd={addWorkload}
            onRemove={removeWorkload}
          />
        </div>

        <div className="lg:col-span-8">
          {activeWorkload ? (
            <WorkloadEditorForm
              key={activeWorkload.id}
              workload={activeWorkload}
              draft={activeDraft}
              onDraftChange={saveDraft}
              onDiscardDraft={discardDraft}
              onSave={updateWorkload}
            />
          ) : (
            <Card elevated>
              <CardContent className="p-8 text-center">
                <Info
                  className="mx-auto h-6 w-6 text-blue-400"
                  aria-hidden="true"
                />
                <h2 className="mt-3 text-lg font-semibold text-slate-100">
                  Select or add a workload line
                </h2>
                <p className="mt-1.5 text-sm text-slate-400">
                  Choose an existing workload on the left or create a new line
                  to configure provider, model, token volume, and optimization
                  eligibility.
                </p>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={addWorkload}
                  className="mt-5"
                >
                  Add workload
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export function WorkloadWorkspace() {
  const isHydrated = useIsHydrated();

  if (!isHydrated) {
    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <LoadingCard title="Loading saved workloads..." />
        </div>
        <div className="lg:col-span-8">
          <LoadingCard title="Preparing workload editor..." />
        </div>
      </div>
    );
  }

  return <WorkloadWorkspaceContent />;
}

"use client";

import { Layers, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/shared/Card";
import {
  getModelById,
  getProviderById,
  QUALITY_REQUIREMENT_OPTIONS,
  TASK_TYPE_OPTIONS,
} from "@/lib/models/registry";
import { cn } from "@/lib/utils";
import type { WorkloadFormInput } from "@/lib/validation/workload";
import type { WorkloadLine } from "@/types";

interface WorkloadSummaryListProps {
  readonly workloads: readonly WorkloadLine[];
  readonly activeWorkloadId: string | null;
  readonly draftsById: Readonly<Record<string, WorkloadFormInput>>;
  readonly onSelect: (id: string) => void;
  readonly onAdd: () => void;
  readonly onRemove: (id: string) => void;
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function WorkloadSummaryList({
  workloads,
  activeWorkloadId,
  draftsById,
  onSelect,
  onAdd,
  onRemove,
}: WorkloadSummaryListProps) {
  const totalMonthlyRequests = workloads.reduce(
    (sum, item) => sum + item.monthlyRequests,
    0,
  );

  return (
    <Card elevated className="flex flex-col">
      <CardHeader className="border-b border-slate-800/80 pb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Workloads</CardTitle>
            <p className="mt-1 text-xs text-slate-400">
              {workloads.length}{" "}
              {workloads.length === 1 ? "workload line" : "workload lines"}{" "}
              &middot; {formatNumber(totalMonthlyRequests)} req/mo total
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onAdd}
            aria-label="Add workload"
            className="shrink-0 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add workload
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 p-4 sm:p-5">
        {workloads.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 bg-[#060b18]/60 p-6 text-center">
            <Layers
              className="mx-auto h-6 w-6 text-slate-400"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-medium text-slate-200">
              No workloads configured yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Add your first LLM workload line to configure provider, model,
              token volume, and quality requirements.
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onAdd}
              className="mt-4"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add first workload
            </Button>
          </div>
        ) : (
          <ul className="space-y-2.5" aria-label="Configured workload lines">
            {workloads.map((workload, index) => {
              const isSelected = workload.id === activeWorkloadId;
              const hasDraft = workload.id in draftsById;
              const preview = hasDraft ? draftsById[workload.id] : workload;
              const provider = getProviderById(preview.provider);
              const model = getModelById(preview.provider, preview.modelId);
              const taskLabel =
                TASK_TYPE_OPTIONS.find((t) => t.value === preview.taskType)
                  ?.label ?? preview.taskType;
              const qualityLabel =
                QUALITY_REQUIREMENT_OPTIONS.find(
                  (q) => q.value === preview.qualityRequirement,
                )?.label ?? preview.qualityRequirement;
              const displayName =
                preview.label.trim() || `Workload #${index + 1}`;

              return (
                <li
                  key={workload.id}
                  data-testid={`workload-card-${workload.id}`}
                  className={cn(
                    "rounded-xl border transition-colors",
                    isSelected
                      ? "border-blue-500/70 bg-blue-500/10"
                      : "border-slate-800 bg-[#060b18]/75 hover:border-slate-700",
                  )}
                >
                  <div className="flex items-start justify-between gap-2 p-3.5">
                    <button
                      type="button"
                      onClick={() => onSelect(workload.id)}
                      aria-current={isSelected ? "true" : undefined}
                      className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-slate-100">
                          {displayName}
                        </span>
                        {hasDraft && (
                          <Badge variant="illustrative">Unsaved edits</Badge>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs font-medium text-blue-300">
                        {provider?.name ?? preview.provider} &middot;{" "}
                        {model?.displayName ?? preview.modelId}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400">
                        <span className="font-mono tabular-nums text-slate-300">
                          {formatNumber(
                            Number.isFinite(preview.monthlyRequests)
                              ? preview.monthlyRequests
                              : 0,
                          )}{" "}
                          req/mo
                        </span>
                        <span>{taskLabel}</span>
                        <span>{qualityLabel}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemove(workload.id)}
                      aria-label={`Remove ${displayName}`}
                      className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-slate-400 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

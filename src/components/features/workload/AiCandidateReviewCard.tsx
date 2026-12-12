"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Check, Trash2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Badge, type BadgeVariant } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/shared/Card";
import {
  FieldError,
  Input,
  Label,
  Select,
} from "@/components/shared/FormControls";
import {
  getSelectableModelsForProvider,
  MODEL_SIZE_TIER_LABELS,
  PROVIDERS,
  QUALITY_REQUIREMENT_OPTIONS,
  TASK_TYPE_OPTIONS,
} from "@/lib/models/registry";
import type {
  ExtractedWorkloadCandidate,
  FieldProvenanceStatus,
} from "@/lib/validation/ai-intake";
import {
  workloadInputSchema,
  type WorkloadFormInput,
} from "@/lib/validation/workload";
import type { LlmProviderId } from "@/types";

interface AiCandidateReviewCardProps {
  readonly candidate: ExtractedWorkloadCandidate;
  readonly index: number;
  readonly onConfirm: (tempId: string, values: WorkloadFormInput) => void;
  readonly onDismiss: (tempId: string) => void;
}

const PROVENANCE_BADGES: Record<
  FieldProvenanceStatus,
  { readonly label: string; readonly variant: BadgeVariant }
> = {
  explicit: { label: "Explicit", variant: "success" },
  inferred: { label: "Inferred", variant: "accent" },
  missing: { label: "Missing", variant: "illustrative" },
};

function ProvenancePill({ status }: { readonly status: FieldProvenanceStatus }) {
  const cfg = PROVENANCE_BADGES[status];
  return (
    <Badge variant={cfg.variant} className="px-2 py-0.5 text-[11px]">
      {cfg.label}
    </Badge>
  );
}

type ReviewFormValues = {
  label: string;
  provider: string;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: string;
  qualityRequirement: string;
  repeatedPrefixSharePct: number;
  batchEligibleSharePct: number;
};

function toInitialReviewValues(
  candidate: ExtractedWorkloadCandidate,
): ReviewFormValues {
  return {
    label: candidate.label.value ?? "",
    provider: candidate.provider.value ?? "",
    modelId: candidate.modelId.value ?? "",
    monthlyRequests: candidate.monthlyRequests.value ?? Number.NaN,
    avgInputTokens: candidate.avgInputTokens.value ?? Number.NaN,
    avgOutputTokens: candidate.avgOutputTokens.value ?? Number.NaN,
    taskType: candidate.taskType.value ?? "",
    qualityRequirement: candidate.qualityRequirement.value ?? "",
    repeatedPrefixSharePct:
      candidate.repeatedPrefixSharePct.value ?? Number.NaN,
    batchEligibleSharePct:
      candidate.batchEligibleSharePct.value ?? Number.NaN,
  };
}

export function AiCandidateReviewCard({
  candidate,
  index,
  onConfirm,
  onDismiss,
}: AiCandidateReviewCardProps) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<ReviewFormValues, unknown, WorkloadFormInput>({
    resolver: zodResolver(workloadInputSchema) as never,
    mode: "onBlur",
    defaultValues: toInitialReviewValues(candidate),
  });

  const selectedProvider = useWatch({ control, name: "provider" });
  const isKnownProvider = PROVIDERS.some((p) => p.id === selectedProvider);
  const availableModels = isKnownProvider
    ? getSelectableModelsForProvider(selectedProvider as LlmProviderId)
    : [];

  const missingCount = [
    candidate.provider.status,
    candidate.modelId.status,
    candidate.monthlyRequests.status,
    candidate.avgInputTokens.status,
    candidate.avgOutputTokens.status,
    candidate.taskType.status,
    candidate.qualityRequirement.status,
    candidate.repeatedPrefixSharePct.status,
    candidate.batchEligibleSharePct.status,
  ].filter((s) => s === "missing").length;

  const onSubmit = handleSubmit((validatedValues) => {
    onConfirm(candidate.tempId, validatedValues);
  });

  return (
    <Card className="border-slate-700/90 bg-[#070d1c]">
      <CardHeader className="border-b border-slate-800/80 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <CardTitle className="text-base">
              Extracted Workload #{index + 1}
              {candidate.label.value ? ` — ${candidate.label.value}` : ""}
            </CardTitle>
            {missingCount > 0 ? (
              <Badge variant="illustrative">
                {missingCount} field{missingCount === 1 ? "" : "s"} need review
              </Badge>
            ) : (
              <Badge variant="success">Ready for confirmation</Badge>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onDismiss(candidate.tempId)}
            aria-label={`Discard extracted workload ${index + 1}`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Discard
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-5">
        {candidate.warnings.length > 0 && (
          <div
            role="status"
            className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-100"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                aria-hidden="true"
              />
              <ul className="space-y-1">
                {candidate.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate className="space-y-5">
          {/* Name */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={`ai-label-${candidate.tempId}`}>
                Workload name (optional)
              </Label>
              <ProvenancePill status={candidate.label.status} />
            </div>
            <Input
              id={`ai-label-${candidate.tempId}`}
              type="text"
              placeholder="e.g. Customer support chat"
              className="mt-1.5"
              aria-invalid={Boolean(errors.label)}
              {...register("label")}
            />
            <FieldError message={errors.label?.message} />
          </div>

          {/* Provider & Model */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={`ai-provider-${candidate.tempId}`}>
                  Provider
                </Label>
                <ProvenancePill status={candidate.provider.status} />
              </div>
              {candidate.provider.rawMention &&
                candidate.provider.status === "missing" && (
                  <p className="mt-1 text-xs text-amber-300">
                    Mentioned: &ldquo;{candidate.provider.rawMention}&rdquo;
                  </p>
                )}
              <Select
                id={`ai-provider-${candidate.tempId}`}
                className="mt-1.5"
                aria-invalid={Boolean(errors.provider)}
                {...register("provider", {
                  onChange: () => {
                    setValue("modelId", "", {
                      shouldDirty: true,
                      shouldValidate: false,
                    });
                  },
                })}
              >
                <option value="">Select provider...</option>
                {PROVIDERS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
              <FieldError message={errors.provider?.message} />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={`ai-model-${candidate.tempId}`}>Model</Label>
                <ProvenancePill status={candidate.modelId.status} />
              </div>
              {candidate.modelId.rawMention &&
                candidate.modelId.status === "missing" && (
                  <p className="mt-1 text-xs text-amber-300">
                    Mentioned: &ldquo;{candidate.modelId.rawMention}&rdquo;
                  </p>
                )}
              <Select
                id={`ai-model-${candidate.tempId}`}
                className="mt-1.5"
                disabled={!isKnownProvider}
                aria-invalid={Boolean(errors.modelId)}
                {...register("modelId")}
              >
                <option value="">
                  {isKnownProvider
                    ? "Select model..."
                    : "Choose a provider first..."}
                </option>
                {availableModels.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.displayName} ({MODEL_SIZE_TIER_LABELS[model.tier]})
                  </option>
                ))}
              </Select>
              <FieldError message={errors.modelId?.message} />
            </div>
          </div>

          {/* Numeric Volumes */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={`ai-requests-${candidate.tempId}`}>
                  Monthly requests
                </Label>
                <ProvenancePill status={candidate.monthlyRequests.status} />
              </div>
              <Input
                id={`ai-requests-${candidate.tempId}`}
                type="number"
                min={0}
                step={1}
                placeholder="e.g. 100000"
                className="mt-1.5 font-mono tabular-nums"
                aria-invalid={Boolean(errors.monthlyRequests)}
                {...register("monthlyRequests", { valueAsNumber: true })}
              />
              <FieldError message={errors.monthlyRequests?.message} />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={`ai-input-tokens-${candidate.tempId}`}>
                  Avg input tokens
                </Label>
                <ProvenancePill status={candidate.avgInputTokens.status} />
              </div>
              <Input
                id={`ai-input-tokens-${candidate.tempId}`}
                type="number"
                min={0}
                step={1}
                placeholder="e.g. 2000"
                className="mt-1.5 font-mono tabular-nums"
                aria-invalid={Boolean(errors.avgInputTokens)}
                {...register("avgInputTokens", { valueAsNumber: true })}
              />
              <FieldError message={errors.avgInputTokens?.message} />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={`ai-output-tokens-${candidate.tempId}`}>
                  Avg output tokens
                </Label>
                <ProvenancePill status={candidate.avgOutputTokens.status} />
              </div>
              <Input
                id={`ai-output-tokens-${candidate.tempId}`}
                type="number"
                min={0}
                step={1}
                placeholder="e.g. 500"
                className="mt-1.5 font-mono tabular-nums"
                aria-invalid={Boolean(errors.avgOutputTokens)}
                {...register("avgOutputTokens", { valueAsNumber: true })}
              />
              <FieldError message={errors.avgOutputTokens?.message} />
            </div>
          </div>

          {/* Task & Quality */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={`ai-task-${candidate.tempId}`}>Task type</Label>
                <ProvenancePill status={candidate.taskType.status} />
              </div>
              <Select
                id={`ai-task-${candidate.tempId}`}
                className="mt-1.5"
                aria-invalid={Boolean(errors.taskType)}
                {...register("taskType")}
              >
                <option value="">Select task type...</option>
                {TASK_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              <FieldError message={errors.taskType?.message} />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={`ai-quality-${candidate.tempId}`}>
                  Quality requirement
                </Label>
                <ProvenancePill status={candidate.qualityRequirement.status} />
              </div>
              <Select
                id={`ai-quality-${candidate.tempId}`}
                className="mt-1.5"
                aria-invalid={Boolean(errors.qualityRequirement)}
                {...register("qualityRequirement")}
              >
                <option value="">Select quality tier...</option>
                {QUALITY_REQUIREMENT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              <FieldError message={errors.qualityRequirement?.message} />
            </div>
          </div>

          {/* Shares */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={`ai-prefix-${candidate.tempId}`}>
                  Repeated prefix share (%)
                </Label>
                <ProvenancePill
                  status={candidate.repeatedPrefixSharePct.status}
                />
              </div>
              <Input
                id={`ai-prefix-${candidate.tempId}`}
                type="number"
                min={0}
                max={100}
                step={1}
                placeholder="0–100 (enter 0 if none)"
                className="mt-1.5 font-mono tabular-nums"
                aria-invalid={Boolean(errors.repeatedPrefixSharePct)}
                {...register("repeatedPrefixSharePct", { valueAsNumber: true })}
              />
              <FieldError message={errors.repeatedPrefixSharePct?.message} />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={`ai-batch-${candidate.tempId}`}>
                  Batch-eligible share (%)
                </Label>
                <ProvenancePill
                  status={candidate.batchEligibleSharePct.status}
                />
              </div>
              <Input
                id={`ai-batch-${candidate.tempId}`}
                type="number"
                min={0}
                max={100}
                step={1}
                placeholder="0–100 (enter 0 if real-time)"
                className="mt-1.5 font-mono tabular-nums"
                aria-invalid={Boolean(errors.batchEligibleSharePct)}
                {...register("batchEligibleSharePct", { valueAsNumber: true })}
              />
              <FieldError message={errors.batchEligibleSharePct?.message} />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-800/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-400">
              Review all highlighted fields before adding to your workspace.
            </p>
            <Button type="submit" variant="primary" size="md">
              <Check className="h-4 w-4" aria-hidden="true" />
              Confirm &amp; add to workloads
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

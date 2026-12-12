"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import {
  Card,
  CardContent,
  CardDescription,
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
  getDefaultModelForProvider,
  getModelById,
  getProviderById,
  getSelectableModelsForProvider,
  MODEL_SIZE_TIER_LABELS,
  PROVIDERS,
  QUALITY_REQUIREMENT_OPTIONS,
  TASK_TYPE_OPTIONS,
} from "@/lib/models/registry";
import { cn } from "@/lib/utils";
import {
  workloadInputSchema,
  type WorkloadFormInput,
} from "@/lib/validation/workload";
import type { LlmProviderId, WorkloadLine } from "@/types";

interface WorkloadEditorFormProps {
  readonly workload: WorkloadLine;
  readonly draft: WorkloadFormInput | null;
  readonly onDraftChange: (id: string, draft: WorkloadFormInput) => void;
  readonly onDiscardDraft: (id: string) => void;
  readonly onSave: (
    id: string,
    values: WorkloadFormInput,
  ) => { readonly success: boolean; readonly error?: string };
}

function toFormValues(workload: WorkloadLine): WorkloadFormInput {
  return {
    label: workload.label,
    provider: workload.provider,
    modelId: workload.modelId,
    monthlyRequests: workload.monthlyRequests,
    avgInputTokens: workload.avgInputTokens,
    avgOutputTokens: workload.avgOutputTokens,
    taskType: workload.taskType,
    qualityRequirement: workload.qualityRequirement,
    repeatedPrefixSharePct: workload.repeatedPrefixSharePct,
    batchEligibleSharePct: workload.batchEligibleSharePct,
  };
}

export function WorkloadEditorForm({
  workload,
  draft,
  onDraftChange,
  onDiscardDraft,
  onSave,
}: WorkloadEditorFormProps) {
  const [savedNotice, setSavedNotice] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    control,
    formState: { errors, isDirty },
  } = useForm<WorkloadFormInput>({
    resolver: zodResolver(workloadInputSchema),
    mode: "onBlur",
    defaultValues: draft ?? toFormValues(workload),
  });

  const selectedProvider = useWatch({ control, name: "provider" });
  const selectedModelId = useWatch({ control, name: "modelId" });
  const selectedQuality = useWatch({ control, name: "qualityRequirement" });

  const providerMeta = getProviderById(selectedProvider);
  const selectableModels = getSelectableModelsForProvider(selectedProvider);
  const activeModelMeta = getModelById(selectedProvider, selectedModelId);
  const availableModels =
    activeModelMeta &&
    activeModelMeta.availabilityStatus === "retired" &&
    !selectableModels.some((m) => m.id === activeModelMeta.id)
      ? [activeModelMeta, ...selectableModels]
      : selectableModels;

  function handleProviderChange(nextProvider: LlmProviderId) {
    const defaultModel = getDefaultModelForProvider(nextProvider);
    setValue("provider", nextProvider, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("modelId", defaultModel.id, {
      shouldDirty: true,
      shouldValidate: true,
    });
    onDraftChange(workload.id, {
      ...getValues(),
      provider: nextProvider,
      modelId: defaultModel.id,
    });
    setSavedNotice(false);
  }

  function handleFormBlur() {
    if (isDirty) {
      onDraftChange(workload.id, getValues());
    }
  }

  function handleDiscardDraft() {
    onDiscardDraft(workload.id);
    reset(toFormValues(workload));
    setSavedNotice(false);
  }

  const onSubmit = handleSubmit((values) => {
    const result = onSave(workload.id, values);
    if (result.success) {
      reset(values);
      setSavedNotice(true);
    }
  });

  return (
    <Card elevated>
      <CardHeader className="border-b border-slate-800/80 pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">
                {providerMeta?.name ?? selectedProvider}
              </Badge>
              <Badge variant="neutral">
                {activeModelMeta?.displayName ?? selectedModelId}
              </Badge>
            </div>
            <CardTitle className="mt-3">
              {workload.label.trim() || "Configure workload"}
            </CardTitle>
            <CardDescription>
              Configure provider, model, token footprint, and quality
              constraints. Saved locally in your browser.
            </CardDescription>
          </div>
          {savedNotice && !isDirty && (
            <Badge variant="success">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Saved locally
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-5 sm:p-6">
        <form
          onSubmit={onSubmit}
          onBlur={handleFormBlur}
          noValidate
          className="space-y-6"
        >
          {/* Workload Name */}
          <div>
            <Label htmlFor="workload-label">Workload name (optional)</Label>
            <p className="mt-1 text-xs text-slate-400">
              A short name to distinguish this endpoint or pipeline from others.
            </p>
            <Input
              id="workload-label"
              type="text"
              placeholder="e.g. Customer support chat API"
              className="mt-2"
              aria-invalid={Boolean(errors.label)}
              aria-describedby={errors.label ? "workload-label-error" : undefined}
              {...register("label", {
                onChange: () => setSavedNotice(false),
              })}
            />
            <FieldError
              id="workload-label-error"
              message={errors.label?.message}
            />
          </div>

          {/* Provider & Model */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="workload-provider">Provider</Label>
              <p className="mt-1 text-xs text-slate-400">
                API platform or hosted open-weight inference provider.
              </p>
              <Select
                id="workload-provider"
                className="mt-2"
                aria-invalid={Boolean(errors.provider)}
                aria-describedby={
                  errors.provider ? "workload-provider-error" : undefined
                }
                {...register("provider", {
                  onChange: (event) =>
                    handleProviderChange(event.target.value as LlmProviderId),
                })}
              >
                {PROVIDERS.map((provider) => (
                  <option key={provider.id} value={provider.id}>
                    {provider.name}
                  </option>
                ))}
              </Select>
              <FieldError
                id="workload-provider-error"
                message={errors.provider?.message}
              />
            </div>

            <div>
              <Label htmlFor="workload-model">Model</Label>
              <p className="mt-1 text-xs text-slate-400">
                Filtered automatically to models offered by{" "}
                {providerMeta?.name ?? "this provider"}.
              </p>
              <Select
                id="workload-model"
                className="mt-2"
                aria-invalid={Boolean(errors.modelId)}
                aria-describedby={
                  errors.modelId ? "workload-model-error" : undefined
                }
                {...register("modelId", {
                  onChange: () => setSavedNotice(false),
                })}
              >
                {availableModels.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.displayName} ({MODEL_SIZE_TIER_LABELS[model.tier]})
                  </option>
                ))}
              </Select>
              {activeModelMeta && (
                <p className="mt-1.5 text-xs text-slate-400">
                  {activeModelMeta.summary}
                </p>
              )}
              <FieldError
                id="workload-model-error"
                message={errors.modelId?.message}
              />
            </div>
          </div>

          {/* Volume & Tokens */}
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <Label htmlFor="workload-monthly-requests">
                Monthly requests
              </Label>
              <p className="mt-1 text-xs text-slate-400">
                Total API calls made in a typical 30-day month.
              </p>
              <Input
                id="workload-monthly-requests"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                className="mt-2 font-mono tabular-nums"
                aria-invalid={Boolean(errors.monthlyRequests)}
                aria-describedby={
                  errors.monthlyRequests ? "workload-requests-error" : undefined
                }
                {...register("monthlyRequests", {
                  valueAsNumber: true,
                  onChange: () => setSavedNotice(false),
                })}
              />
              <FieldError
                id="workload-requests-error"
                message={errors.monthlyRequests?.message}
              />
            </div>

            <div>
              <Label htmlFor="workload-input-tokens">
                Average input tokens
              </Label>
              <p className="mt-1 text-xs text-slate-400">
                Tokens sent per request (~750 English words per 1,000 tokens).
              </p>
              <Input
                id="workload-input-tokens"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                className="mt-2 font-mono tabular-nums"
                aria-invalid={Boolean(errors.avgInputTokens)}
                aria-describedby={
                  errors.avgInputTokens
                    ? "workload-input-tokens-error"
                    : undefined
                }
                {...register("avgInputTokens", {
                  valueAsNumber: true,
                  onChange: () => setSavedNotice(false),
                })}
              />
              <FieldError
                id="workload-input-tokens-error"
                message={errors.avgInputTokens?.message}
              />
            </div>

            <div>
              <Label htmlFor="workload-output-tokens">
                Average output tokens
              </Label>
              <p className="mt-1 text-xs text-slate-400">
                Tokens generated in each response from the model.
              </p>
              <Input
                id="workload-output-tokens"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                className="mt-2 font-mono tabular-nums"
                aria-invalid={Boolean(errors.avgOutputTokens)}
                aria-describedby={
                  errors.avgOutputTokens
                    ? "workload-output-tokens-error"
                    : undefined
                }
                {...register("avgOutputTokens", {
                  valueAsNumber: true,
                  onChange: () => setSavedNotice(false),
                })}
              />
              <FieldError
                id="workload-output-tokens-error"
                message={errors.avgOutputTokens?.message}
              />
            </div>
          </div>

          {/* Task Type */}
          <div>
            <Label htmlFor="workload-task-type">Task type</Label>
            <p className="mt-1 text-xs text-slate-400">
              What this workload primarily asks the model to do.
            </p>
            <Select
              id="workload-task-type"
              className="mt-2"
              aria-invalid={Boolean(errors.taskType)}
              aria-describedby={
                errors.taskType ? "workload-task-type-error" : undefined
              }
              {...register("taskType", {
                onChange: () => setSavedNotice(false),
              })}
            >
              {TASK_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} — {option.description}
                </option>
              ))}
            </Select>
            <FieldError
              id="workload-task-type-error"
              message={errors.taskType?.message}
            />
          </div>

          {/* Quality Requirement */}
          <fieldset>
            <legend className="text-sm font-medium text-slate-200">
              Quality requirement
            </legend>
            <p className="mt-1 text-xs text-slate-400">
              Controls how aggressively later optimization steps may recommend
              smaller models.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {QUALITY_REQUIREMENT_OPTIONS.map((option) => {
                const isActive = selectedQuality === option.value;
                return (
                  <label
                    key={option.value}
                    className={cn(
                      "flex cursor-pointer flex-col rounded-xl border p-3.5 transition-colors",
                      isActive
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-slate-800 bg-[#060b18]/75 hover:border-slate-700",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        value={option.value}
                        className="h-4 w-4 accent-blue-500"
                        {...register("qualityRequirement", {
                          onChange: () => setSavedNotice(false),
                        })}
                      />
                      <span className="text-sm font-semibold text-slate-100">
                        {option.label}
                      </span>
                    </div>
                    <span className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {option.description}
                    </span>
                  </label>
                );
              })}
            </div>
            <FieldError message={errors.qualityRequirement?.message} />
          </fieldset>

          {/* Optimization Eligibility Shares */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="workload-prefix-share">
                Repeated prefix share (%)
              </Label>
              <p className="mt-1 text-xs text-slate-400">
                Percentage of input tokens repeated across calls (system
                prompts, policies, or shared context).
              </p>
              <Input
                id="workload-prefix-share"
                type="number"
                min={0}
                max={100}
                step={1}
                inputMode="numeric"
                className="mt-2 font-mono tabular-nums"
                aria-invalid={Boolean(errors.repeatedPrefixSharePct)}
                aria-describedby={
                  errors.repeatedPrefixSharePct
                    ? "workload-prefix-share-error"
                    : undefined
                }
                {...register("repeatedPrefixSharePct", {
                  valueAsNumber: true,
                  onChange: () => setSavedNotice(false),
                })}
              />
              <FieldError
                id="workload-prefix-share-error"
                message={errors.repeatedPrefixSharePct?.message}
              />
            </div>

            <div>
              <Label htmlFor="workload-batch-share">
                Batch-eligible share (%)
              </Label>
              <p className="mt-1 text-xs text-slate-400">
                Percentage of requests that are not user-facing in real time and
                can wait up to 24 hours.
              </p>
              <Input
                id="workload-batch-share"
                type="number"
                min={0}
                max={100}
                step={1}
                inputMode="numeric"
                className="mt-2 font-mono tabular-nums"
                aria-invalid={Boolean(errors.batchEligibleSharePct)}
                aria-describedby={
                  errors.batchEligibleSharePct
                    ? "workload-batch-share-error"
                    : undefined
                }
                {...register("batchEligibleSharePct", {
                  valueAsNumber: true,
                  onChange: () => setSavedNotice(false),
                })}
              />
              <FieldError
                id="workload-batch-share-error"
                message={errors.batchEligibleSharePct?.message}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-800/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              {isDirty && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleDiscardDraft}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Discard edits
                </Button>
              )}
            </div>
            <Button type="submit" variant="primary" size="md">
              Save workload
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

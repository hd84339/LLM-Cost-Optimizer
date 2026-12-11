"use client";

import { AlertCircle, CheckCircle2, Sparkles } from "lucide-react";
import { useState } from "react";
import { AiCandidateReviewCard } from "@/components/features/workload/AiCandidateReviewCard";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shared/Card";
import { Label, Textarea } from "@/components/shared/FormControls";
import { Spinner } from "@/components/shared/LoadingState";
import {
  AI_INTAKE_MAX_CHARS,
  AI_INTAKE_MIN_CHARS,
  type ExtractedWorkloadCandidate,
  type NormalizedExtractionResponse,
} from "@/lib/validation/ai-intake";
import type { WorkloadFormInput } from "@/lib/validation/workload";

const EXAMPLE_DESCRIPTION =
  "We process 100,000 customer support requests every month using GPT-6 Luna. Each request uses approximately 2,000 input tokens and 500 output tokens. We need medium-quality responses. Around 40% of prompts share a repeated prefix.";

interface AiWorkloadIntakeProps {
  readonly onConfirmWorkload: (values: WorkloadFormInput) => {
    readonly success: boolean;
    readonly error?: string;
  };
}

export function AiWorkloadIntake({ onConfirmWorkload }: AiWorkloadIntakeProps) {
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<ExtractedWorkloadCandidate[]>(
    [],
  );
  const [globalWarnings, setGlobalWarnings] = useState<string[]>([]);
  const [confirmedBanner, setConfirmedBanner] = useState<string | null>(null);

  async function handleAnalyze(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setConfirmedBanner(null);

    const trimmed = description.trim();
    if (trimmed.length < AI_INTAKE_MIN_CHARS) {
      setErrorMessage(
        `Please enter at least ${AI_INTAKE_MIN_CHARS} characters describing your workload, or configure workloads manually below.`,
      );
      return;
    }

    if (trimmed.length > AI_INTAKE_MAX_CHARS) {
      setErrorMessage(
        `Description must be ${AI_INTAKE_MAX_CHARS.toLocaleString("en-US")} characters or fewer.`,
      );
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/extract-workload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: trimmed }),
      });

      const data = (await response.json()) as
        | NormalizedExtractionResponse
        | { error?: string };

      if (!response.ok || !("workloads" in data)) {
        const message =
          ("error" in data && typeof data.error === "string" && data.error) ||
          "Could not extract workload details automatically. Please configure your workload manually below.";
        setErrorMessage(message);
        return;
      }

      setCandidates([...data.workloads]);
      setGlobalWarnings([...data.globalWarnings]);
    } catch {
      setErrorMessage(
        "Unable to reach the extraction service right now. You can still add and edit workloads manually below.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleConfirmCandidate(tempId: string, values: WorkloadFormInput) {
    const result = onConfirmWorkload(values);
    if (!result.success) {
      setErrorMessage(
        result.error ?? "Unable to add workload. Please verify the fields.",
      );
      return;
    }

    setCandidates((prev) => prev.filter((item) => item.tempId !== tempId));
    setConfirmedBanner(
      `Added "${values.label.trim() || "Extracted workload"}" to your workload workspace.`,
    );
  }

  function handleDismissCandidate(tempId: string) {
    setCandidates((prev) => prev.filter((item) => item.tempId !== tempId));
  }

  return (
    <Card elevated>
      <CardHeader className="border-b border-slate-800/80 pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Plain-English AI Intake
              </Badge>
              <Badge variant="neutral">Review before saving</Badge>
            </div>
            <CardTitle className="mt-3">
              Describe your LLM workload in plain English
            </CardTitle>
            <CardDescription>
              Paste your usage notes to extract provider, model, token volume,
              and workload properties. Nothing is added until you review and
              confirm.
            </CardDescription>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setDescription(EXAMPLE_DESCRIPTION);
              setErrorMessage(null);
            }}
          >
            Use example description
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-5 sm:p-6">
        <form onSubmit={handleAnalyze} noValidate className="space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="ai-workload-description">
                Workload description
              </Label>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {description.length.toLocaleString("en-US")} /{" "}
                {AI_INTAKE_MAX_CHARS.toLocaleString("en-US")}
              </span>
            </div>
            <Textarea
              id="ai-workload-description"
              rows={4}
              maxLength={AI_INTAKE_MAX_CHARS}
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                if (errorMessage) {
                  setErrorMessage(null);
                }
              }}
              placeholder={EXAMPLE_DESCRIPTION}
              className="mt-2 min-h-32"
              disabled={isLoading}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-400">
              AI extracts workload parameters only—it never computes prices or
              overrides your manual form below.
            </p>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isLoading}
              className="shrink-0"
            >
              {isLoading ? (
                <>
                  <Spinner label="Analyzing workload" />
                  Analyzing workload...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Analyze workload
                </>
              )}
            </Button>
          </div>
        </form>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-300"
              aria-hidden="true"
            />
            <p>{errorMessage}</p>
          </div>
        )}

        {confirmedBanner && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
              aria-hidden="true"
            />
            <p>{confirmedBanner}</p>
          </div>
        )}

        {globalWarnings.length > 0 && candidates.length > 0 && (
          <div
            role="status"
            className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-100"
          >
            <ul className="space-y-1">
              {globalWarnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </div>
        )}

        {candidates.length > 0 && (
          <div className="space-y-4 border-t border-slate-800/80 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-100">
                Review extracted workloads ({candidates.length})
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <Badge variant="success" className="px-2 py-0.5 text-[11px]">
                  Explicit
                </Badge>
                <span>stated directly</span>
                <Badge variant="accent" className="px-2 py-0.5 text-[11px]">
                  Inferred
                </Badge>
                <span>from context</span>
                <Badge
                  variant="illustrative"
                  className="px-2 py-0.5 text-[11px]"
                >
                  Missing
                </Badge>
                <span>needs input</span>
              </div>
            </div>

            <div className="space-y-4">
              {candidates.map((candidate, index) => (
                <AiCandidateReviewCard
                  key={candidate.tempId}
                  candidate={candidate}
                  index={index}
                  onConfirm={handleConfirmCandidate}
                  onDismiss={handleDismissCandidate}
                />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

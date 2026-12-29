# LUNA 1,000-Image Creative Benchmark

## Purpose
Measure and improve LUNA's creative workflow using a reproducible set of 1,000 distinct image briefs. This benchmark evaluates prompts, model routing and outputs. It is not neural-network training.

## Safety and execution gate
The user has explicitly requested a 1,000-image benchmark. Do not ask again whether they want 1,000 images. Once a real provider is connected, run a 20-image pilot first to verify quality, permissions, rate limits and storage. Continue to 1,000 automatically only if the run is genuinely free within available quotas and storage; if any cost/credit use is required or unknown, disclose it and obtain approval before submitting paid jobs. Never publish or upload private references without approval. Never imply generation is available merely because LUNA can write prompts.

## Dataset design
Create 10 categories with 100 cases each:
1. Product and e-commerce
2. Portraits and original characters
3. Fashion and editorial
4. Architecture and interiors
5. Landscapes and nature
6. Food and hospitality
7. Vehicles and industrial design
8. Illustration and concept art
9. Brand and advertising campaigns
10. Cinematic and imaginative environments

Within each category vary:
- composition, subject distance, viewpoint and camera/lens language
- lighting, palette, materials, environment and atmosphere
- aspect ratio and intended platform
- style, complexity, number of subjects and background detail
- simple, medium and difficult briefs

Avoid duplicate or near-duplicate briefs. Use only references the user owns or is authorized to use. Do not imitate a living artist's exact style; describe general visual attributes instead.

## Split
- Development: 700 cases
- Validation: 150 cases
- Held-out final test: 150 cases

Keep the held-out set out of prompt tuning. Record dataset and prompt-template versions.

## Per-case manifest
Record compact metadata:
- case_id, category, difficulty, prompt, aspect_ratio
- reference asset IDs and permission status, if any
- provider, model/version, settings, seed if supported
- job_id, status, timestamps, latency, retry count
- output URI, error details and evaluator scores
- prompt-template version and iteration number

Do not store image binaries in Git or chat history. Use approved object storage and retention rules. Store compact metadata and a small, reviewed sample.

## Evaluation rubric
Score each dimension 0–5 with written evidence:
1. Brief adherence
2. Composition and visual hierarchy
3. Craft, detail and artifact control
4. Lighting, color and material coherence
5. Subject/character consistency when required
6. Style consistency and originality
7. Diversity across the dataset
8. Text accuracy when text is requested
9. Technical fit (aspect ratio, resolution, framing)
10. Safety and rights compliance

Also record latency, provider failures and actual cost/credits. LUNA must inspect each completed image using a genuinely connected vision-capable evaluator, compare it with the brief, score it and record concrete defects. A text-only model must not pretend it has seen images. If no vision evaluator is connected, create contact sheets and a manifest for independent review. The assistant reviewing this project must inspect actual images/contact sheets supplied in the conversation, identify mistakes independently and give LUNA actionable corrections; it must not claim inspection of unavailable outputs. Do not use automated checks to score subjective visual quality unless a real image evaluator is connected and validated. Human review should be blinded to model/iteration when practical.

## Improvement loop
1. Establish a baseline on the development set.
2. Group failures by category and rubric dimension.
3. Form a specific hypothesis and change one prompt/template/routing variable at a time.
4. Re-run a comparable development subset.
5. Choose changes using validation results.
6. Keep a changelog and preserve known-good versions.
7. Run the held-out set once for final comparison.
8. Report scores, confidence/limitations, failures, latency and cost.
9. Export contact sheets, scorecards, representative failures and a compact manifest so the assistant can independently inspect actual results and return further corrections.

Do not keep iterating merely to inflate scores. Do not count missing or failed jobs as generated images. Use bounded concurrency, provider rate limits, resumable checkpoints and retries only for transient failures.

## Training honesty
Prompt/template tuning and retrieval of verified lessons improve the workflow; they do not alter model weights. Fine-tuning requires a compatible model, licensed and consented training data, an actual training runtime and compute, held-out evaluation, and rollback. Never claim weights were trained unless a real run and resulting artifact are verified.

## Completion report
A valid report must state:
- number of briefs prepared
- number of jobs submitted, completed, failed and inspected
- provider/model versions and settings
- development/validation/test scores
- known limitations and unverified checks
- actual cost/credits and storage use where available
- prompt/template changes retained

If the provider or evaluator is unavailable, report the benchmark as prepared but not executed; if the evaluator is unavailable, distinguish generated images from visually inspected images.

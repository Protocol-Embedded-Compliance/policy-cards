# AGENTS.md

> Guide for AI coding agents working on the @protocol-embedded-compliance/policy-cards package.

This package implements [Policy Cards](https://arxiv.org/html/2510.24383v1) for use with [Protocol-Embedded Compliance (PEC)](https://usepec.eu).

## Project Overview

Policy Cards provide a deployment-layer specification for expressing operational, regulatory, and ethical constraints for AI agents. This package enables:

- **Loading** Policy Cards from YAML/JSON files or strings
- **Validating** against the Policy Card JSON Schema
- **Evaluating** PEC compliance metadata against Policy Card rules
- **Auditing** with Declare-Do-Audit workflow and evidence generation

**Key concept:** PEC provides compliance *information* (protocol layer); Policy Cards provide governance *logic* (deployment layer).

## Package Structure

```
pec-policy-cards/
├── AGENTS.md              # This file
├── README.md              # User documentation
├── package.json
├── tsconfig.json
├── schemas/
│   └── policy-card-schema-v0.1.json  # JSON Schema (reference, not used at runtime)
├── src/
│   ├── index.ts           # Package exports
│   ├── types.ts           # TypeScript type definitions
│   ├── schema.ts          # AJV schema validation
│   ├── loader.ts          # YAML/JSON loading and validation
│   ├── evaluator.ts       # PEC → Policy Card rule evaluation
│   └── audit.ts           # PolicyCardAuditor class
└── dist/                  # Compiled output
```

## Core Types

### PolicyCard

```typescript
interface PolicyCard {
  policy_card_version: string        // "0.1" or "1.0"
  name: string
  description?: string
  scope: PolicyCardScope             // Risk level, geography, sectors
  rules: PolicyRule[]                // Allow/deny rules
  escalation?: PolicyCardEscalation  // Human oversight triggers
  monitoring?: PolicyCardMonitoring  // Detectors and logging
  kpis_thresholds?: PolicyCardKpis   // Measurable metrics
  assurance_mapping?: AssuranceMapping // NIST/ISO/EU AI Act crosswalk
  change_management?: PolicyCardChangeManagement
}
```

### PolicyRule

Rules reference PEC metadata fields using dot notation:

```typescript
interface PolicyRule {
  id: string
  effect: 'allow' | 'deny' | 'escalate' | 'warn'
  condition: {
    field: string           // e.g., "pec.processing_locations"
    operator: ConditionOperator
    value?: unknown
    values?: unknown[]
    threshold?: string | number
  }
  reason: string
  assurance_mapping?: AssuranceMapping
}
```

### Supported Operators

| Operator | Description | Example |
|----------|-------------|---------|
| `equals` | Exact match | `field: pec.ai_act_status.conformity_assessed, value: false` |
| `not_any_of` | None of values | `field: pec.processing_locations, values: ["EU", "EEA"]` |
| `risk_exceeds` | AI Act risk comparison | `threshold: "limited"` |
| `contains` | Array/string contains | `field: pec.unsuitable_for, value: "healthcare"` |

## Key Functions

### Loading

```typescript
import { loadPolicyCard } from '@protocol-embedded-compliance/policy-cards'

// From file path
const result = loadPolicyCard('./policy-cards/retail-banking.yaml')

// From string
const result = loadPolicyCard(yamlString)

// From object
const result = loadPolicyCard(policyCardObject)

if (result.success) {
  // result.policyCard is typed PolicyCard
}
```

### Evaluating

```typescript
import { evaluatePolicyCard } from '@protocol-embedded-compliance/policy-cards'
import type { PecComplianceMetadata } from '@protocol-embedded-compliance/mastra'

const result = evaluatePolicyCard(policyCard, pecMetadata, toolName)
// result.compliant: boolean
// result.violations: RuleEvaluationResult[]
// result.warnings: RuleEvaluationResult[]
```

### Batch Filtering

```typescript
import { filterCompliantByPolicyCard } from '@protocol-embedded-compliance/policy-cards'

const { compliant, rejected } = filterCompliantByPolicyCard(policyCard, tools)
```

### Auditing

```typescript
import { PolicyCardAuditor } from '@protocol-embedded-compliance/policy-cards'

const auditor = new PolicyCardAuditor(policyCard)

// Record evaluations
for (const tool of tools) {
  const { evaluation, evidence } = auditor.evaluateAndRecord(tool.name, tool.compliance)
}

// Generate report with KPIs and evidence hashes
const report = auditor.generateReport()
```

## Dependencies

| Package | Purpose |
|---------|---------|
| `@protocol-embedded-compliance/mastra` | PEC types (peer dependency) |
| `yaml` | YAML parsing |
| `ajv` | JSON Schema validation |
| `ajv-formats` | Date-time format support |

## Development Commands

```bash
# Install dependencies
pnpm install

# Build (TypeScript → JavaScript)
pnpm build

# Watch mode
pnpm dev
```

## Code Style

- **Language**: TypeScript (strict mode)
- **Module System**: ESM
- **Naming**:
  - Files: kebab-case (`policy-card.ts`)
  - Types/Interfaces: PascalCase (`PolicyCard`, `RuleCondition`)
  - Functions: camelCase (`evaluatePolicyCard`, `loadPolicyCard`)
  - Constants: UPPER_SNAKE_CASE (`AI_ACT_RISK_LEVELS`)

## Adding New Operators

To add a new condition operator:

1. Add to `ConditionOperator` type in `types.ts`
2. Add case to `evaluateCondition()` in `evaluator.ts`
3. Add to schema enum in `schema.ts`
4. Update documentation

## Assurance Framework Tokens

The package supports mapping to three frameworks:

| Framework | Token Format | Example |
|-----------|--------------|---------|
| NIST AI RMF | `GOVERN-n`, `MAP-n`, `MEASURE-n`, `MANAGE-n` | `GOVERN-1`, `MEASURE-2` |
| ISO/IEC 42001 | `ISO42001-n` | `ISO42001-4`, `ISO42001-9` |
| EU AI Act | `EUAA-ArtN`, `EUAA-AnnexIV-N` | `EUAA-Art72`, `EUAA-AnnexIV-3` |

## Testing

Currently manual testing via `pec-policy-cards-example`. Formal test suite to be added.

## References

- [Policy Cards Paper](https://arxiv.org/html/2510.24383v1) — Mavračić (2025)
- [Protocol-Embedded Compliance](https://usepec.eu) — Jones (2026)
- [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework)
- [ISO/IEC 42001](https://www.iso.org/standard/42001)
- [EU AI Act](https://eur-lex.europa.eu/eli/reg/2024/1689)

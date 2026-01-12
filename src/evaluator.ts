// @pec/policy-cards - evaluator.ts

import type { PecComplianceMetadata, AiActClassification } from '@protocol-embedded-compliance/mastra'
import type {
  PolicyCard,
  PolicyRule,
  RuleCondition,
  RuleEvaluationResult,
  PolicyCardEvaluationResult,
  AssuranceMapping,
  RuleEffect
} from './types'

const AI_ACT_RISK_LEVELS: Record<AiActClassification, number> = {
  'minimal': 1,
  'limited': 2,
  'high': 3,
  'gpai': 4,
  'gpai_systemic': 5,
  'unacceptable': 6
}

function getNestedValue(obj: unknown, path: string): unknown {
  const parts = path.replace(/^pec\./, '').split('.')
  let current: unknown = obj
  
  for (const part of parts) {
    if (current === null || current === undefined) {
      return undefined
    }
    if (typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part]
    } else {
      return undefined
    }
  }
  
  return current
}

function evaluateCondition(fieldValue: unknown, condition: RuleCondition): boolean {
  const { operator, value, values, threshold } = condition
  
  switch (operator) {
    case 'equals':
      return fieldValue === value
      
    case 'not_equals':
      return fieldValue !== value
      
    case 'contains':
      if (Array.isArray(fieldValue)) {
        return fieldValue.includes(value)
      }
      if (typeof fieldValue === 'string') {
        return fieldValue.includes(String(value))
      }
      return false
      
    case 'not_contains':
      if (Array.isArray(fieldValue)) {
        return !fieldValue.includes(value)
      }
      if (typeof fieldValue === 'string') {
        return !fieldValue.includes(String(value))
      }
      return true
      
    case 'any_of':
      if (Array.isArray(fieldValue) && Array.isArray(values)) {
        return fieldValue.some(v => values.includes(v))
      }
      if (Array.isArray(values)) {
        return values.includes(fieldValue)
      }
      return false
      
    case 'not_any_of':
      if (Array.isArray(fieldValue) && Array.isArray(values)) {
        return !fieldValue.some(v => values.includes(v))
      }
      if (Array.isArray(values)) {
        return !values.includes(fieldValue)
      }
      return true
      
    case 'all_of':
      if (Array.isArray(fieldValue) && Array.isArray(values)) {
        return values.every(v => fieldValue.includes(v))
      }
      return false
      
    case 'greater_than':
      return typeof fieldValue === 'number' && fieldValue > Number(value)
      
    case 'less_than':
      return typeof fieldValue === 'number' && fieldValue < Number(value)
      
    case 'greater_than_or_equal':
      return typeof fieldValue === 'number' && fieldValue >= Number(value)
      
    case 'less_than_or_equal':
      return typeof fieldValue === 'number' && fieldValue <= Number(value)
      
    case 'risk_exceeds': {
      const fieldLevel = AI_ACT_RISK_LEVELS[fieldValue as AiActClassification]
      const thresholdLevel = AI_ACT_RISK_LEVELS[threshold as AiActClassification]
      if (fieldLevel === undefined || thresholdLevel === undefined) {
        return false
      }
      return fieldLevel > thresholdLevel
    }
      
    case 'matches_regex':
      if (typeof fieldValue === 'string' && typeof value === 'string') {
        return new RegExp(value).test(fieldValue)
      }
      return false
      
    case 'exists':
      return fieldValue !== undefined && fieldValue !== null
      
    case 'not_exists':
      return fieldValue === undefined || fieldValue === null
      
    default:
      return false
  }
}

function evaluateRule(rule: PolicyRule, pecMetadata: PecComplianceMetadata): RuleEvaluationResult {
  const fieldValue = getNestedValue(pecMetadata, rule.condition.field)
  const conditionMet = evaluateCondition(fieldValue, rule.condition)
  
  const passed = rule.effect === 'deny' || rule.effect === 'escalate' || rule.effect === 'warn'
    ? !conditionMet
    : conditionMet
  
  return {
    rule_id: rule.id,
    passed,
    effect: rule.effect,
    reason: rule.reason,
    field_value: fieldValue,
    assurance_tokens: rule.assurance_mapping
  }
}

function mergeAssuranceMappings(mappings: (AssuranceMapping | undefined)[]): AssuranceMapping {
  const result: AssuranceMapping = {
    nist: [],
    iso_42001: [],
    eu_ai_act: []
  }
  
  for (const mapping of mappings) {
    if (!mapping) continue
    if (mapping.nist) {
      result.nist = [...new Set([...result.nist!, ...mapping.nist])]
    }
    if (mapping.iso_42001) {
      result.iso_42001 = [...new Set([...result.iso_42001!, ...mapping.iso_42001])]
    }
    if (mapping.eu_ai_act) {
      result.eu_ai_act = [...new Set([...result.eu_ai_act!, ...mapping.eu_ai_act])]
    }
  }
  
  return result
}

export function evaluatePolicyCard(
  policyCard: PolicyCard,
  pecMetadata: PecComplianceMetadata,
  toolName?: string
): PolicyCardEvaluationResult {
  const ruleResults: RuleEvaluationResult[] = []
  const violations: RuleEvaluationResult[] = []
  const warnings: RuleEvaluationResult[] = []
  const escalations: RuleEvaluationResult[] = []
  
  for (const rule of policyCard.rules) {
    const result = evaluateRule(rule, pecMetadata)
    ruleResults.push(result)
    
    if (!result.passed) {
      switch (result.effect) {
        case 'deny':
          violations.push(result)
          break
        case 'warn':
          warnings.push(result)
          break
        case 'escalate':
          escalations.push(result)
          break
      }
    }
  }
  
  const assuranceMappings = [
    policyCard.assurance_mapping,
    ...ruleResults.map(r => r.assurance_tokens)
  ]
  
  return {
    compliant: violations.length === 0,
    policy_card_name: policyCard.name,
    policy_card_version: policyCard.policy_card_version,
    evaluated_at: new Date().toISOString(),
    rule_results: ruleResults,
    violations,
    warnings,
    escalations,
    assurance_coverage: mergeAssuranceMappings(assuranceMappings)
  }
}

export interface BatchEvaluationResult {
  tool_name: string
  pec_metadata: PecComplianceMetadata
  evaluation: PolicyCardEvaluationResult
}

export function evaluatePolicyCardBatch(
  policyCard: PolicyCard,
  tools: Array<{ name: string; compliance: PecComplianceMetadata }>
): BatchEvaluationResult[] {
  return tools.map(tool => ({
    tool_name: tool.name,
    pec_metadata: tool.compliance,
    evaluation: evaluatePolicyCard(policyCard, tool.compliance, tool.name)
  }))
}

export function filterCompliantByPolicyCard(
  policyCard: PolicyCard,
  tools: Array<{ name: string; compliance: PecComplianceMetadata; tool: unknown }>
): {
  compliant: typeof tools
  rejected: Array<{ tool: typeof tools[0]; evaluation: PolicyCardEvaluationResult }>
} {
  const compliant: typeof tools = []
  const rejected: Array<{ tool: typeof tools[0]; evaluation: PolicyCardEvaluationResult }> = []
  
  for (const toolWithCompliance of tools) {
    const evaluation = evaluatePolicyCard(policyCard, toolWithCompliance.compliance, toolWithCompliance.name)
    
    if (evaluation.compliant) {
      compliant.push(toolWithCompliance)
    } else {
      rejected.push({ tool: toolWithCompliance, evaluation })
    }
  }
  
  return { compliant, rejected }
}

// @pec/policy-cards - audit.ts

import { createHash, randomUUID } from 'crypto'
import type { PecComplianceMetadata } from '@protocol-embedded-compliance/mastra'
import type {
  PolicyCard,
  PolicyCardEvaluationResult,
  AuditEvidence,
  AuditReport,
  KpiStatus,
  AssuranceMapping
} from './types'
import { evaluatePolicyCard } from './evaluator'

export class PolicyCardAuditor {
  private policyCard: PolicyCard
  private evidenceEntries: AuditEvidence[] = []
  private periodStart: string
  private auditId: string
  
  private stats = {
    total: 0,
    compliant: 0,
    rejected: 0,
    escalated: 0,
    warned: 0
  }
  
  constructor(policyCard: PolicyCard) {
    this.policyCard = policyCard
    this.periodStart = new Date().toISOString()
    this.auditId = randomUUID()
  }
  
  recordEvaluation(
    toolName: string,
    pecMetadata: PecComplianceMetadata,
    evaluation: PolicyCardEvaluationResult,
    actionTaken: 'allowed' | 'denied' | 'escalated' | 'warned'
  ): AuditEvidence {
    const evidence: AuditEvidence = {
      audit_id: this.auditId,
      policy_card: this.policyCard.name,
      policy_card_version: this.policyCard.policy_card_version,
      timestamp: new Date().toISOString(),
      tool_name: toolName,
      pec_metadata_snapshot: pecMetadata,
      evaluation_result: evaluation,
      action_taken: actionTaken,
      evidence_hash: this.hashEvidence(toolName, pecMetadata, evaluation)
    }
    
    this.evidenceEntries.push(evidence)
    this.stats.total++
    
    switch (actionTaken) {
      case 'allowed':
        this.stats.compliant++
        break
      case 'denied':
        this.stats.rejected++
        break
      case 'escalated':
        this.stats.escalated++
        break
      case 'warned':
        this.stats.warned++
        break
    }
    
    return evidence
  }
  
  evaluateAndRecord(
    toolName: string,
    pecMetadata: PecComplianceMetadata
  ): { evaluation: PolicyCardEvaluationResult; evidence: AuditEvidence } {
    const evaluation = evaluatePolicyCard(this.policyCard, pecMetadata, toolName)
    
    let actionTaken: 'allowed' | 'denied' | 'escalated' | 'warned'
    if (evaluation.violations.length > 0) {
      actionTaken = 'denied'
    } else if (evaluation.escalations.length > 0) {
      actionTaken = 'escalated'
    } else if (evaluation.warnings.length > 0) {
      actionTaken = 'warned'
    } else {
      actionTaken = 'allowed'
    }
    
    const evidence = this.recordEvaluation(toolName, pecMetadata, evaluation, actionTaken)
    
    return { evaluation, evidence }
  }
  
  generateReport(): AuditReport {
    const kpiResults = this.calculateKpis()
    const allAssuranceMappings = this.evidenceEntries.map(e => e.evaluation_result.assurance_coverage)
    
    const report: AuditReport = {
      audit_id: this.auditId,
      policy_card: this.policyCard.name,
      period_start: this.periodStart,
      period_end: new Date().toISOString(),
      summary: {
        total_invocations: this.stats.total,
        compliant: this.stats.compliant,
        rejected: this.stats.rejected,
        escalated: this.stats.escalated,
        warned: this.stats.warned
      },
      kpi_results: kpiResults,
      assurance_coverage: this.mergeAssuranceMappings(allAssuranceMappings),
      evidence_entries: this.evidenceEntries,
      evidence_hash: this.hashReport(),
      generated_at: new Date().toISOString()
    }
    
    return report
  }
  
  private calculateKpis(): Array<{ metric: string; value: number; target: number; status: KpiStatus }> {
    const results: Array<{ metric: string; value: number; target: number; status: KpiStatus }> = []
    
    if (!this.policyCard.kpis_thresholds?.thresholds) {
      return results
    }
    
    for (const kpi of this.policyCard.kpis_thresholds.thresholds) {
      let value: number
      
      switch (kpi.metric) {
        case 'compliance_rate':
          value = this.stats.total > 0 ? this.stats.compliant / this.stats.total : 1
          break
        case 'rejection_rate':
          value = this.stats.total > 0 ? this.stats.rejected / this.stats.total : 0
          break
        case 'escalation_rate':
          value = this.stats.total > 0 ? this.stats.escalated / this.stats.total : 0
          break
        case 'warning_rate':
          value = this.stats.total > 0 ? this.stats.warned / this.stats.total : 0
          break
        default:
          continue
      }
      
      let status: KpiStatus
      if (kpi.critical_threshold !== undefined && value < kpi.critical_threshold) {
        status = 'critical'
      } else if (kpi.warning_threshold !== undefined && value < kpi.warning_threshold) {
        status = 'warn'
      } else if (value >= kpi.target) {
        status = 'pass'
      } else {
        status = 'fail'
      }
      
      results.push({
        metric: kpi.metric,
        value,
        target: kpi.target,
        status
      })
    }
    
    return results
  }
  
  private mergeAssuranceMappings(mappings: AssuranceMapping[]): AssuranceMapping {
    const result: AssuranceMapping = {
      nist: [],
      iso_42001: [],
      eu_ai_act: []
    }
    
    for (const mapping of mappings) {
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
  
  private hashEvidence(
    toolName: string,
    pecMetadata: PecComplianceMetadata,
    evaluation: PolicyCardEvaluationResult
  ): string {
    const content = JSON.stringify({ toolName, pecMetadata, evaluation })
    return 'sha256:' + createHash('sha256').update(content).digest('hex').substring(0, 16)
  }
  
  private hashReport(): string {
    const content = JSON.stringify(this.evidenceEntries)
    return 'sha256:' + createHash('sha256').update(content).digest('hex')
  }
  
  getStats() {
    return { ...this.stats }
  }
  
  getEvidenceEntries(): AuditEvidence[] {
    return [...this.evidenceEntries]
  }
  
  exportAsJson(): string {
    return JSON.stringify(this.generateReport(), null, 2)
  }
}

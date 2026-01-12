import type { PecComplianceMetadata } from '@protocol-embedded-compliance/mastra';
import type { PolicyCard, PolicyCardEvaluationResult, AuditEvidence, AuditReport } from './types';
export declare class PolicyCardAuditor {
    private policyCard;
    private evidenceEntries;
    private periodStart;
    private auditId;
    private stats;
    constructor(policyCard: PolicyCard);
    recordEvaluation(toolName: string, pecMetadata: PecComplianceMetadata, evaluation: PolicyCardEvaluationResult, actionTaken: 'allowed' | 'denied' | 'escalated' | 'warned'): AuditEvidence;
    evaluateAndRecord(toolName: string, pecMetadata: PecComplianceMetadata): {
        evaluation: PolicyCardEvaluationResult;
        evidence: AuditEvidence;
    };
    generateReport(): AuditReport;
    private calculateKpis;
    private mergeAssuranceMappings;
    private hashEvidence;
    private hashReport;
    getStats(): {
        total: number;
        compliant: number;
        rejected: number;
        escalated: number;
        warned: number;
    };
    getEvidenceEntries(): AuditEvidence[];
    exportAsJson(): string;
}
//# sourceMappingURL=audit.d.ts.map
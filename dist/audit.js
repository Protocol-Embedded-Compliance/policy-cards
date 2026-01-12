// @pec/policy-cards - audit.ts
import { createHash, randomUUID } from 'crypto';
import { evaluatePolicyCard } from './evaluator';
export class PolicyCardAuditor {
    policyCard;
    evidenceEntries = [];
    periodStart;
    auditId;
    stats = {
        total: 0,
        compliant: 0,
        rejected: 0,
        escalated: 0,
        warned: 0
    };
    constructor(policyCard) {
        this.policyCard = policyCard;
        this.periodStart = new Date().toISOString();
        this.auditId = randomUUID();
    }
    recordEvaluation(toolName, pecMetadata, evaluation, actionTaken) {
        const evidence = {
            audit_id: this.auditId,
            policy_card: this.policyCard.name,
            policy_card_version: this.policyCard.policy_card_version,
            timestamp: new Date().toISOString(),
            tool_name: toolName,
            pec_metadata_snapshot: pecMetadata,
            evaluation_result: evaluation,
            action_taken: actionTaken,
            evidence_hash: this.hashEvidence(toolName, pecMetadata, evaluation)
        };
        this.evidenceEntries.push(evidence);
        this.stats.total++;
        switch (actionTaken) {
            case 'allowed':
                this.stats.compliant++;
                break;
            case 'denied':
                this.stats.rejected++;
                break;
            case 'escalated':
                this.stats.escalated++;
                break;
            case 'warned':
                this.stats.warned++;
                break;
        }
        return evidence;
    }
    evaluateAndRecord(toolName, pecMetadata) {
        const evaluation = evaluatePolicyCard(this.policyCard, pecMetadata, toolName);
        let actionTaken;
        if (evaluation.violations.length > 0) {
            actionTaken = 'denied';
        }
        else if (evaluation.escalations.length > 0) {
            actionTaken = 'escalated';
        }
        else if (evaluation.warnings.length > 0) {
            actionTaken = 'warned';
        }
        else {
            actionTaken = 'allowed';
        }
        const evidence = this.recordEvaluation(toolName, pecMetadata, evaluation, actionTaken);
        return { evaluation, evidence };
    }
    generateReport() {
        const kpiResults = this.calculateKpis();
        const allAssuranceMappings = this.evidenceEntries.map(e => e.evaluation_result.assurance_coverage);
        const report = {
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
        };
        return report;
    }
    calculateKpis() {
        const results = [];
        if (!this.policyCard.kpis_thresholds?.thresholds) {
            return results;
        }
        for (const kpi of this.policyCard.kpis_thresholds.thresholds) {
            let value;
            switch (kpi.metric) {
                case 'compliance_rate':
                    value = this.stats.total > 0 ? this.stats.compliant / this.stats.total : 1;
                    break;
                case 'rejection_rate':
                    value = this.stats.total > 0 ? this.stats.rejected / this.stats.total : 0;
                    break;
                case 'escalation_rate':
                    value = this.stats.total > 0 ? this.stats.escalated / this.stats.total : 0;
                    break;
                case 'warning_rate':
                    value = this.stats.total > 0 ? this.stats.warned / this.stats.total : 0;
                    break;
                default:
                    continue;
            }
            let status;
            if (kpi.critical_threshold !== undefined && value < kpi.critical_threshold) {
                status = 'critical';
            }
            else if (kpi.warning_threshold !== undefined && value < kpi.warning_threshold) {
                status = 'warn';
            }
            else if (value >= kpi.target) {
                status = 'pass';
            }
            else {
                status = 'fail';
            }
            results.push({
                metric: kpi.metric,
                value,
                target: kpi.target,
                status
            });
        }
        return results;
    }
    mergeAssuranceMappings(mappings) {
        const result = {
            nist: [],
            iso_42001: [],
            eu_ai_act: []
        };
        for (const mapping of mappings) {
            if (mapping.nist) {
                result.nist = [...new Set([...result.nist, ...mapping.nist])];
            }
            if (mapping.iso_42001) {
                result.iso_42001 = [...new Set([...result.iso_42001, ...mapping.iso_42001])];
            }
            if (mapping.eu_ai_act) {
                result.eu_ai_act = [...new Set([...result.eu_ai_act, ...mapping.eu_ai_act])];
            }
        }
        return result;
    }
    hashEvidence(toolName, pecMetadata, evaluation) {
        const content = JSON.stringify({ toolName, pecMetadata, evaluation });
        return 'sha256:' + createHash('sha256').update(content).digest('hex').substring(0, 16);
    }
    hashReport() {
        const content = JSON.stringify(this.evidenceEntries);
        return 'sha256:' + createHash('sha256').update(content).digest('hex');
    }
    getStats() {
        return { ...this.stats };
    }
    getEvidenceEntries() {
        return [...this.evidenceEntries];
    }
    exportAsJson() {
        return JSON.stringify(this.generateReport(), null, 2);
    }
}
//# sourceMappingURL=audit.js.map
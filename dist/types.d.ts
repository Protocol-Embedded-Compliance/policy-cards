export type RuleEffect = 'allow' | 'deny' | 'escalate' | 'warn';
export type ConditionOperator = 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'any_of' | 'not_any_of' | 'all_of' | 'greater_than' | 'less_than' | 'greater_than_or_equal' | 'less_than_or_equal' | 'risk_exceeds' | 'matches_regex' | 'exists' | 'not_exists';
export type EscalationAction = 'human_approval_required' | 'log_and_continue' | 'block_and_log' | 'alert' | 'queue_for_review';
export type MonitoringAction = 'alert' | 'warn' | 'log' | 'block';
export type KpiStatus = 'pass' | 'warn' | 'fail' | 'critical';
export type AiActRiskLevel = 'minimal' | 'limited' | 'high' | 'unacceptable' | 'gpai' | 'gpai_systemic';
export interface RuleCondition {
    field: string;
    operator: ConditionOperator;
    value?: unknown;
    values?: unknown[];
    threshold?: string | number;
}
export interface PolicyRule {
    id: string;
    description?: string;
    effect: RuleEffect;
    condition: RuleCondition;
    reason: string;
    assurance_mapping?: AssuranceMapping;
}
export interface EscalationTrigger {
    id?: string;
    condition: string;
    action: EscalationAction;
    timeout_seconds?: number;
    fallback_action?: EscalationAction;
}
export interface MonitoringDetector {
    name: string;
    description?: string;
    threshold?: number;
    threshold_ms?: number;
    threshold_percent?: number;
    action: MonitoringAction;
    window_seconds?: number;
}
export interface KpiThreshold {
    metric: string;
    description?: string;
    target: number;
    warning_threshold?: number;
    critical_threshold?: number;
    unit?: string;
}
export interface AssuranceMapping {
    nist?: string[];
    iso_42001?: string[];
    eu_ai_act?: string[];
}
export interface PolicyCardScope {
    ai_act_risk_level?: AiActRiskLevel;
    model_id?: string;
    model_version?: string;
    intended_uses?: string[];
    prohibited_uses?: string[];
    geography?: string[];
    sectors?: string[];
    data_categories?: string[];
}
export interface PolicyCardEscalation {
    default_action?: EscalationAction;
    triggers: EscalationTrigger[];
    human_oversight?: {
        required_for?: string[];
        timeout_seconds?: number;
        fallback?: EscalationAction;
    };
}
export interface PolicyCardMonitoring {
    enabled?: boolean;
    detectors: MonitoringDetector[];
    logging?: {
        level?: 'minimal' | 'standard' | 'comprehensive';
        retention_days?: number;
        include_pec_metadata?: boolean;
    };
    review?: {
        cadence?: 'daily' | 'weekly' | 'monthly' | 'quarterly';
        required_approvers?: number;
    };
}
export interface PolicyCardKpis {
    thresholds: KpiThreshold[];
    critical_auto_fail?: string[];
    reporting?: {
        frequency?: 'real_time' | 'hourly' | 'daily' | 'weekly';
        include_in_audit?: boolean;
    };
}
export interface PolicyCardChangeManagement {
    version: string;
    last_updated: string;
    approved_by?: string;
    next_review?: string;
    change_log?: Array<{
        version: string;
        date: string;
        description: string;
        author?: string;
    }>;
}
export interface PolicyCard {
    policy_card_version: string;
    name: string;
    description?: string;
    scope: PolicyCardScope;
    rules: PolicyRule[];
    escalation?: PolicyCardEscalation;
    monitoring?: PolicyCardMonitoring;
    kpis_thresholds?: PolicyCardKpis;
    obligations?: {
        regulatory?: string[];
        contractual?: string[];
        internal?: string[];
    };
    assurance_mapping?: AssuranceMapping;
    change_management?: PolicyCardChangeManagement;
    references?: Array<{
        type: string;
        uri: string;
        description?: string;
    }>;
}
export interface RuleEvaluationResult {
    rule_id: string;
    passed: boolean;
    effect: RuleEffect;
    reason: string;
    field_value?: unknown;
    assurance_tokens?: AssuranceMapping;
}
export interface PolicyCardEvaluationResult {
    compliant: boolean;
    policy_card_name: string;
    policy_card_version: string;
    evaluated_at: string;
    rule_results: RuleEvaluationResult[];
    violations: RuleEvaluationResult[];
    warnings: RuleEvaluationResult[];
    escalations: RuleEvaluationResult[];
    assurance_coverage: AssuranceMapping;
}
export interface AuditEvidence {
    audit_id: string;
    policy_card: string;
    policy_card_version: string;
    timestamp: string;
    tool_name: string;
    pec_metadata_snapshot: unknown;
    evaluation_result: PolicyCardEvaluationResult;
    action_taken: 'allowed' | 'denied' | 'escalated' | 'warned';
    evidence_hash?: string;
}
export interface AuditReport {
    audit_id: string;
    policy_card: string;
    period_start: string;
    period_end: string;
    summary: {
        total_invocations: number;
        compliant: number;
        rejected: number;
        escalated: number;
        warned: number;
    };
    kpi_results: Array<{
        metric: string;
        value: number;
        target: number;
        status: KpiStatus;
    }>;
    assurance_coverage: AssuranceMapping;
    evidence_entries: AuditEvidence[];
    evidence_hash: string;
    generated_at: string;
}
//# sourceMappingURL=types.d.ts.map
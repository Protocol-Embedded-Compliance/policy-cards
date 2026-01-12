import type { PecComplianceMetadata } from '@protocol-embedded-compliance/mastra';
import type { PolicyCard, PolicyCardEvaluationResult } from './types';
export declare function evaluatePolicyCard(policyCard: PolicyCard, pecMetadata: PecComplianceMetadata, toolName?: string): PolicyCardEvaluationResult;
export interface BatchEvaluationResult {
    tool_name: string;
    pec_metadata: PecComplianceMetadata;
    evaluation: PolicyCardEvaluationResult;
}
export declare function evaluatePolicyCardBatch(policyCard: PolicyCard, tools: Array<{
    name: string;
    compliance: PecComplianceMetadata;
}>): BatchEvaluationResult[];
export declare function filterCompliantByPolicyCard(policyCard: PolicyCard, tools: Array<{
    name: string;
    compliance: PecComplianceMetadata;
    tool: unknown;
}>): {
    compliant: typeof tools;
    rejected: Array<{
        tool: typeof tools[0];
        evaluation: PolicyCardEvaluationResult;
    }>;
};
//# sourceMappingURL=evaluator.d.ts.map
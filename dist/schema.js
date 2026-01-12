// @pec/policy-cards - schema.ts
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
const policyCardSchema = {
    "$id": "https://usepec.eu/schemas/policy-card-v0.1.json",
    "title": "Policy Card Schema",
    "description": "Machine-readable runtime governance specification for AI agents",
    "type": "object",
    "required": ["policy_card_version", "name", "scope", "rules"],
    "properties": {
        "policy_card_version": {
            "type": "string",
            "enum": ["0.1", "1.0"]
        },
        "name": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
        },
        "description": { "type": "string" },
        "scope": {
            "type": "object",
            "properties": {
                "ai_act_risk_level": {
                    "type": "string",
                    "enum": ["minimal", "limited", "high", "unacceptable", "gpai", "gpai_systemic"]
                },
                "model_id": { "type": "string" },
                "model_version": { "type": "string" },
                "intended_uses": { "type": "array", "items": { "type": "string" } },
                "prohibited_uses": { "type": "array", "items": { "type": "string" } },
                "geography": { "type": "array", "items": { "type": "string" } },
                "sectors": { "type": "array", "items": { "type": "string" } },
                "data_categories": { "type": "array", "items": { "type": "string" } }
            }
        },
        "rules": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["id", "effect", "condition", "reason"],
                "properties": {
                    "id": { "type": "string" },
                    "description": { "type": "string" },
                    "effect": { "type": "string", "enum": ["allow", "deny", "escalate", "warn"] },
                    "condition": {
                        "type": "object",
                        "required": ["field", "operator"],
                        "properties": {
                            "field": { "type": "string" },
                            "operator": {
                                "type": "string",
                                "enum": [
                                    "equals", "not_equals", "contains", "not_contains",
                                    "any_of", "not_any_of", "all_of",
                                    "greater_than", "less_than", "greater_than_or_equal", "less_than_or_equal",
                                    "risk_exceeds", "matches_regex", "exists", "not_exists"
                                ]
                            },
                            "value": {},
                            "values": { "type": "array" },
                            "threshold": {}
                        }
                    },
                    "reason": { "type": "string" },
                    "assurance_mapping": { "$ref": "#/$defs/assurance_mapping" }
                }
            },
            "minItems": 1
        },
        "escalation": { "type": "object" },
        "monitoring": { "type": "object" },
        "kpis_thresholds": { "type": "object" },
        "obligations": { "type": "object" },
        "assurance_mapping": { "$ref": "#/$defs/assurance_mapping" },
        "change_management": { "type": "object" },
        "references": { "type": "array" }
    },
    "$defs": {
        "assurance_mapping": {
            "type": "object",
            "properties": {
                "nist": { "type": "array", "items": { "type": "string" } },
                "iso_42001": { "type": "array", "items": { "type": "string" } },
                "eu_ai_act": { "type": "array", "items": { "type": "string" } }
            }
        }
    }
};
const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validatePolicyCard = ajv.compile(policyCardSchema);
export function validateSchema(policyCard) {
    const valid = validatePolicyCard(policyCard);
    if (valid) {
        return { valid: true, errors: [] };
    }
    const errors = validatePolicyCard.errors?.map(err => {
        const path = err.instancePath || '/';
        const message = err.message || 'Unknown error';
        return `${path}: ${message}`;
    }) || ['Unknown validation error'];
    return { valid: false, errors };
}
export { policyCardSchema };
//# sourceMappingURL=schema.js.map
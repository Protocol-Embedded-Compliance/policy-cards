declare const policyCardSchema: {
    $id: string;
    title: string;
    description: string;
    type: string;
    required: string[];
    properties: {
        policy_card_version: {
            type: string;
            enum: string[];
        };
        name: {
            type: string;
            minLength: number;
            maxLength: number;
        };
        description: {
            type: string;
        };
        scope: {
            type: string;
            properties: {
                ai_act_risk_level: {
                    type: string;
                    enum: string[];
                };
                model_id: {
                    type: string;
                };
                model_version: {
                    type: string;
                };
                intended_uses: {
                    type: string;
                    items: {
                        type: string;
                    };
                };
                prohibited_uses: {
                    type: string;
                    items: {
                        type: string;
                    };
                };
                geography: {
                    type: string;
                    items: {
                        type: string;
                    };
                };
                sectors: {
                    type: string;
                    items: {
                        type: string;
                    };
                };
                data_categories: {
                    type: string;
                    items: {
                        type: string;
                    };
                };
            };
        };
        rules: {
            type: string;
            items: {
                type: string;
                required: string[];
                properties: {
                    id: {
                        type: string;
                    };
                    description: {
                        type: string;
                    };
                    effect: {
                        type: string;
                        enum: string[];
                    };
                    condition: {
                        type: string;
                        required: string[];
                        properties: {
                            field: {
                                type: string;
                            };
                            operator: {
                                type: string;
                                enum: string[];
                            };
                            value: {};
                            values: {
                                type: string;
                            };
                            threshold: {};
                        };
                    };
                    reason: {
                        type: string;
                    };
                    assurance_mapping: {
                        $ref: string;
                    };
                };
            };
            minItems: number;
        };
        escalation: {
            type: string;
        };
        monitoring: {
            type: string;
        };
        kpis_thresholds: {
            type: string;
        };
        obligations: {
            type: string;
        };
        assurance_mapping: {
            $ref: string;
        };
        change_management: {
            type: string;
        };
        references: {
            type: string;
        };
    };
    $defs: {
        assurance_mapping: {
            type: string;
            properties: {
                nist: {
                    type: string;
                    items: {
                        type: string;
                    };
                };
                iso_42001: {
                    type: string;
                    items: {
                        type: string;
                    };
                };
                eu_ai_act: {
                    type: string;
                    items: {
                        type: string;
                    };
                };
            };
        };
    };
};
export interface ValidationResult {
    valid: boolean;
    errors: string[];
}
export declare function validateSchema(policyCard: unknown): ValidationResult;
export { policyCardSchema };
//# sourceMappingURL=schema.d.ts.map
// @pec/policy-cards - loader.ts
import { readFileSync } from 'fs';
import { parse as parseYaml } from 'yaml';
import { validateSchema } from './schema';
export function loadPolicyCardFromFile(filePath) {
    try {
        const content = readFileSync(filePath, 'utf-8');
        return loadPolicyCardFromString(content, filePath);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return {
            success: false,
            errors: [`Failed to read file: ${message}`]
        };
    }
}
export function loadPolicyCardFromString(content, sourcePath) {
    let parsed;
    try {
        if (sourcePath?.endsWith('.json') || content.trim().startsWith('{')) {
            parsed = JSON.parse(content);
        }
        else {
            parsed = parseYaml(content);
        }
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return {
            success: false,
            errors: [`Failed to parse content: ${message}`]
        };
    }
    const validation = validateSchema(parsed);
    if (!validation.valid) {
        return {
            success: false,
            errors: validation.errors
        };
    }
    return {
        success: true,
        policyCard: parsed,
        errors: []
    };
}
export function loadPolicyCard(source) {
    if (typeof source === 'string') {
        if (source.includes('\n') || source.startsWith('{') || source.startsWith('policy_card_version')) {
            return loadPolicyCardFromString(source);
        }
        return loadPolicyCardFromFile(source);
    }
    const validation = validateSchema(source);
    if (!validation.valid) {
        return {
            success: false,
            errors: validation.errors
        };
    }
    return {
        success: true,
        policyCard: source,
        errors: []
    };
}
//# sourceMappingURL=loader.js.map
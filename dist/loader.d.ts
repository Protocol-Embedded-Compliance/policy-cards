import type { PolicyCard } from './types';
export interface LoadResult {
    success: boolean;
    policyCard?: PolicyCard;
    errors: string[];
}
export declare function loadPolicyCardFromFile(filePath: string): LoadResult;
export declare function loadPolicyCardFromString(content: string, sourcePath?: string): LoadResult;
export declare function loadPolicyCard(source: string | PolicyCard): LoadResult;
//# sourceMappingURL=loader.d.ts.map
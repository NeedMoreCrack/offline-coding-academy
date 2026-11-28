export type TestCase = { args: unknown[]; want: unknown }
export type TestResult = TestCase & { actual: string; pass: boolean }
export type TableResult = { fields: string[]; rows: Record<string, unknown>[] }
export type RunRequest = { language: string; source: string; stdin: string; base: string; fixture: boolean; tests?: TestCase[]; functionName?: string }
export type RunResult = { output: string; tables?: TableResult[]; tests?: TestResult[]; error?: string; details?: string; exitCode?: number | null }

/** Query params carried through the customer booking funnel. */
export interface FunnelParams {
    service?: string;
    address?: string;
    scheduledAt?: string;
    description?: string;
    provider?: string;
    category?: string;
    problemImageUrl?: string;
    aiConfidence?: string;
    aiProblem?: string;
    aiAnalysisId?: string;
    aiRequestId?: string;
    aiServiceName?: string;
    severity?: string;
    explanation?: string;
    followUpQuestion?: string;
}

const KEYS: (keyof FunnelParams)[] = [
    "service",
    "address",
    "scheduledAt",
    "description",
    "provider",
    "category",
    "problemImageUrl",
    "aiConfidence",
    "aiProblem",
    "aiAnalysisId",
    "aiRequestId",
    "aiServiceName",
    "severity",
    "explanation",
    "followUpQuestion",
];

export function readFunnelParams(searchParams: URLSearchParams): FunnelParams {
    const out: FunnelParams = {};
    for (const key of KEYS) {
        const value = searchParams.get(key);
        if (value) out[key] = value;
    }
    return out;
}

/** Build a URL that preserves funnel params plus optional extras. */
export function withFunnelParams(
    base: string,
    params: FunnelParams,
    extra?: Record<string, string | undefined>
): string {
    const query = new URLSearchParams();
    for (const key of KEYS) {
        const value = params[key];
        if (value) query.set(key, value);
    }
    if (extra) {
        for (const [key, value] of Object.entries(extra)) {
            if (value) query.set(key, value);
        }
    }
    const suffix = query.toString();
    return suffix ? `${base}?${suffix}` : base;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string | null | undefined): value is string {
    return !!value && UUID_RE.test(value);
}

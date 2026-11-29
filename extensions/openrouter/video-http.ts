import { fetchWithTimeoutGuarded } from "openclaw/plugin-sdk/provider-http";

type GuardedFetchResult = Awaited<ReturnType<typeof fetchWithTimeoutGuarded>>;
type FetchGuardOptions = NonNullable<Parameters<typeof fetchWithTimeoutGuarded>[4]>;
export type OpenRouterVideoDispatcherPolicy = FetchGuardOptions["dispatcherPolicy"];

function headersForOpenRouterGet(url: string, baseUrl: string, requestHeaders: Headers): Headers {
  const origin = URL.parse(url)?.origin;
  if (origin === undefined || origin !== URL.parse(baseUrl)?.origin) {
    return new Headers();
  }
  const headers = new Headers(requestHeaders);
  headers.delete("content-type");
  return headers;
}

export function resolveOpenRouterVideoUrl(url: string, baseUrl: string): string {
  return new URL(url, `${baseUrl}/`).href;
}

export async function fetchOpenRouterVideoGet(params: {
  url: string;
  baseUrl: string;
  headers: Headers;
  timeoutMs: number;
  dispatcherPolicy: OpenRouterVideoDispatcherPolicy;
  auditContext: string;
}): Promise<GuardedFetchResult> {
  const url = resolveOpenRouterVideoUrl(params.url, params.baseUrl);
  // An absolute result URL points at provider output, not the configured
  // endpoint, so it keeps the default resolved-IP policy.
  const isResultUrl = URL.parse(url)?.origin !== URL.parse(params.baseUrl)?.origin;
  return await fetchWithTimeoutGuarded(
    url,
    {
      method: "GET",
      headers: headersForOpenRouterGet(url, params.baseUrl, params.headers),
    },
    params.timeoutMs,
    fetch,
    {
      ...(isResultUrl ? { resultUrl: true } : {}),
      ...(params.dispatcherPolicy ? { dispatcherPolicy: params.dispatcherPolicy } : {}),
      auditContext: params.auditContext,
    },
  );
}

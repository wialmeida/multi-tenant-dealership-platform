import "server-only";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
};

export function apiJson(body: unknown, init?: { status?: number }): Response {
  return new Response(JSON.stringify(body), {
    status: init?.status ?? 200,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

export function apiOptions(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export function unauthorized(): Response {
  return apiJson({ error: "Chave de API inválida ou ausente." }, { status: 401 });
}

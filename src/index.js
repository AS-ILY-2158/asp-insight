
const GOOGLE_REDIRECT_URI =
  "https://asp-insight.abdullahshahparacha.workers.dev/api/auth/google/callback";

const GOOGLE_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/youtube.readonly",
  "https://www.googleapis.com/auth/yt-analytics.readonly",
  "https://www.googleapis.com/auth/yt-analytics-monetary.readonly"
];

function base64url(bytes) {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function sha256(value) {
  const data = new TextEncoder().encode(value);
  return await crypto.subtle.digest("SHA-256", data);
}

function jsonResponse(data, status = 200) {
  return Response.json(data, { status });
}

async function startGoogleLogin(request, env) {
  if (!env.GOOGLE_CLIENT_ID) {
    return jsonResponse({
      success: false,
      error: "Google OAuth Client ID is not configured."
    }, 500);
  }

  const stateBytes = crypto.getRandomValues(new Uint8Array(32));
  const verifierBytes = crypto.getRandomValues(new Uint8Array(32));

  const state = base64url(stateBytes);
  const verifier = base64url(verifierBytes);

  const challenge = base64url(
    new Uint8Array(await sha256(verifier))
  );

  const sessionData = {
    state,
    verifier,
    createdAt: Date.now()
  };

  const cookieValue = base64url(
    new TextEncoder().encode(JSON.stringify(sessionData))
  );

  const authorizationUrl = new URL(
    "https://accounts.google.com/o/oauth2/v2/auth"
  );

  authorizationUrl.searchParams.set(
    "client_id",
    env.GOOGLE_CLIENT_ID
  );

  authorizationUrl.searchParams.set(
    "redirect_uri",
    GOOGLE_REDIRECT_URI
  );

  authorizationUrl.searchParams.set("response_type", "code");
  authorizationUrl.searchParams.set(
    "scope",
    GOOGLE_SCOPES.join(" ")
  );

  authorizationUrl.searchParams.set("access_type", "offline");
  authorizationUrl.searchParams.set("prompt", "consent");
  authorizationUrl.searchParams.set("include_granted_scopes", "true");
  authorizationUrl.searchParams.set("state", state);
  authorizationUrl.searchParams.set("code_challenge", challenge);
  authorizationUrl.searchParams.set("code_challenge_method", "S256");

  return new Response(null, {
    status: 302,
    headers: {
      Location: authorizationUrl.toString(),
      "Cache-Control": "no-store",
      "Set-Cookie":
        `asp_google_oauth=${cookieValue}; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/google; Max-Age=600`
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (
      request.method === "GET" &&
      url.pathname === "/api/auth/google"
    ) {
      return await startGoogleLogin(request, env);
    }

    if (
      request.method === "GET" &&
      url.pathname === "/api/health"
    ) {
      let database = "not_configured";

      if (env.DB) {
        try {
          await env.DB.prepare("SELECT 1 AS ok").first();
          database = "connected";
        } catch {
          database = "error";
        }
      }

      return jsonResponse({
        success: true,
        application: "ASP INSIGHT",
        status: "running",
        database
      });
    }

    return jsonResponse({
      success: true,
      application: "ASP INSIGHT",
      message: "API is running"
    });
  }
};

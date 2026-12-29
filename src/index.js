
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      let database = "not_configured";

      if (env.DB) {
        try {
          await env.DB.prepare("SELECT 1 AS ok").first();
          database = "connected";
        } catch (error) {
          database = "error";
        }
      }

      return Response.json({
        success: true,
        application: "ASP INSIGHT",
        status: "running",
        database
      });
    }

    return Response.json({
      success: true,
      application: "ASP INSIGHT",
      message: "API is running"
    });
  }
};
s

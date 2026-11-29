export async function onRequestPost(context) {
  const headers = {
    "Cache-Control": "no-store"
  };

  try {
    const data = await context.request.json();

    if (
      !context.env.ADMIN_PASSWORD ||
      data.password !== context.env.ADMIN_PASSWORD
    ) {
      return Response.json(
        { success: false, error: "Accès refusé" },
        { status: 401, headers }
      );
    }

    const { results } = await context.env.DB.prepare(
      "SELECT * FROM commandes ORDER BY id DESC"
    ).all();

    return Response.json(
      { success: true, commandes: results },
      { headers }
    );

  } catch (error) {
    return Response.json(
      { success: false, error: "Erreur serveur" },
      { status: 500, headers }
    );
  }
}

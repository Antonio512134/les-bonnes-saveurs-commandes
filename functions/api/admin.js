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

    if (data.action === "modifier_statut") {
      const statuts = [
        "en_attente",
        "en_preparation",
        "prete",
        "terminee",
        "annulee"
      ];

      if (
        !Number.isSafeInteger(data.id) ||
        data.id <= 0 ||
        !statuts.includes(data.statut)
      ) {
        return Response.json(
          { success: false, error: "Données invalides" },
          { status: 400, headers }
        );
      }

      const resultat = await context.env.DB.prepare(
        "UPDATE commandes SET statut = ? WHERE id = ?"
      ).bind(data.statut, data.id).run();

      if (!resultat.meta.changes) {
        return Response.json(
          { success: false, error: "Commande introuvable" },
          { status: 404, headers }
        );
      }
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

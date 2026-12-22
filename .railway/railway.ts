import { defineRailway, github, project, service } from "railway/iac";

/* Réglages du service web sur Railway. Railway ne lit pas ce fichier au déploiement : après un changement,
   `railway config plan` montre ce qui bougera, `railway config apply` l'applique. */

// Une ressource absente d'un fichier de projet serait supprimée. Avec ce nom, le fichier ne possède que le service
// qu'il déclare : Postgres se règle dans Railway et n'est jamais touché d'ici. Ne pas retirer cette ligne.
export const partial = "limon";

export default defineRailway(() => {
  const limon = service("limon", {
    source: github("Birdiz/limon", { branch: "main", checkSuites: true }),
    build: { buildCommand: "npm run build", buildEnvironment: "V3", builder: "RAILPACK" },
    // Pas `npm start` : npm resterait en mémoire à côté du serveur.
    start: "node dist-server/main.js",
    healthcheck: "/api/sante",
    replicas: { "europe-west4-drams3a": 1 },
    domains: ["quart-de-tour.fr", "www.quart-de-tour.fr"],
  });

  return project("Quart de tour", {
    // Les variables (DATABASE_URL, BREVO_API_KEY, Stripe) restent dans Railway : ni lues ni écrites d'ici.
    variables: { managed: false },
    resources: [limon],
  });
});

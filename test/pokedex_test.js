import request from "supertest";       // ✅ supertest pour tester l'API
import app from "../index.js";          // ton serveur Express
import { sequelize } from "../db.js";
import { Pokemon } from "../models/Pokemon.js";

import { strict as assert } from "assert";  // assertions simples

describe("Tests API Pokédex", () => {
  before(async () => {
    await sequelize.sync({ force: true });
    await Pokemon.bulkCreate([
      { name: "Pikachu", type: "electrique" },
      { name: "Salameche", type: "feu" },
      { name: "Carapuce", type: "eau" },
      { name: "Bulbizarre", type: "plante" },
    ]);
  });

  it("devrait retourner la liste complète des Pokémon", async () => {
    const res = await request(app).get("/pokedex");
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body));
    assert.ok(res.body.length > 0);
  });

  it("devrait retourner les infos météo et faiblesse de Salameche à Paris", async () => {
    const res = await request(app).get("/pokedex/Salameche/Paris");
    assert.equal(res.status, 200);
    assert.equal(res.body.pokemon, "Salameche");
    assert.ok("weather" in res.body);
    assert.ok("status" in res.body);
  });

  it("devrait renvoyer 404 si le Pokémon n'existe pas", async () => {
    const res = await request(app).get("/pokedex/Kevin/Paris");
    assert.equal(res.status, 404);
    assert.ok("error" in res.body);
  });
});

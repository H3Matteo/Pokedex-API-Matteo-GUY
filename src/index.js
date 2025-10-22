import express from "express";
import { metricsMiddleware, promClient } from "./metrics.js";
import fetch from "node-fetch";
import dotenv from "dotenv";
import { sequelize } from "../db.js";
import { Pokemon } from "./models/Pokemon.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/metrics", metricsMiddleware);

async function getWeather(city) {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
  const response = await fetch(url);
  const data = await response.json();

  if (data.cod !== 200) throw new Error(data.message);
  return data.weather[0].main.toLowerCase();
}

function checkWeakness(type, weather) {
  if (weather.includes("rain") && type === "feu") return "désavantagé (feu et pluie)";
  if (weather.includes("clear") && type === "eau") return "désavantagé (eau et soleil)";
  if (weather.includes("cloud") && type === "plante") return "désavantagé (plante et nuage)";
  return "aucune faiblesse notable";
}

app.get("/pokedex", async (req, res) => {
  const pokemons = await Pokemon.findAll();
  res.json(pokemons);
});

app.post("/pokedex", async (req, res) => {
  const { name, type } = req.body;
  try {
    const newPokemon = await Pokemon.create({ name, type });
    res.status(201).json(newPokemon);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/pokedex/:name/:city", async (req, res) => {
  const { name, city } = req.params;
  const pokemon = await Pokemon.findOne({ where: { name } });

  if (!pokemon) return res.status(404).json({ error: "Pokémon non trouvé" });

  try {
    const weather = await getWeather(city);
    const status = checkWeakness(pokemon.type, weather);

    res.json({ pokemon: pokemon.name, type: pokemon.type, city, weather, status });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

async function startServer() {
  await sequelize.sync({ force: true });
  console.log("Base SQLite prête");

  await Pokemon.bulkCreate([
    { name: "Pikachu", type: "electrique" },
    { name: "Salameche", type: "feu" },
    { name: "Carapuce", type: "eau" },
    { name: "Bulbizarre", type: "plante" },
  ]);

  if (process.env.NODE_ENV !== "test") {
    app.listen(PORT, () => console.log(`Serveur sur http://localhost:${PORT}`));
 }
}
if(process.env.NODE_ENV !== "test"){
startServer();
}
export default app;

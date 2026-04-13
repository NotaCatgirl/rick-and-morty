import express from "express";
import mysql from "mysql2/promise";
const app = express();
app.set("view engine", "ejs");
app.use(express.static("public"));
//for Express to get values using the POST method
app.use(express.urlencoded({ extended: true }));

app.get("/", async (req, res) => {
  try {
    const listResponse = await fetch(
      "https://rickandmortyapi.com/api/character",
    );
    const listData = await listResponse.json();
    const randomCharacterId =
      Math.floor(Math.random() * listData.info.count) + 1;

    const characterResponse = await fetch(
      `https://rickandmortyapi.com/api/character/${randomCharacterId}`,
    );
    const character = await characterResponse.json();

    res.render("home.ejs", { character, user: createRandomUser() });
  } catch (err) {
    console.error("API error:", err);
    res.status(500).send("Failed to load a character.", err);
  }
});

app.get("/characters", async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1;
    const listResponse = await fetch(
      `https://rickandmortyapi.com/api/character?page=${page}`,
    );

    if (!listResponse.ok) {
      throw new Error(
        `Character API request failed with ${listResponse.status}`,
      );
    }

    const listData = await listResponse.json();
    res.render("characters.ejs", {
      characters: listData.results,
      page,
      totalPages: listData.info.pages,
    });
  } catch (err) {
    console.error("API error:", err);
    res.status(500).send("Failed to load characters.");
  }
});

app.get("/search", async (req, res) => {
  const query = (req.query.q || "").trim();

  if (!query) {
    return res.render("search.ejs", { query, characters: [] });
  }

  try {
    const searchResponse = await fetch(
      `https://rickandmortyapi.com/api/character/?name=${encodeURIComponent(query)}`,
    );

    if (searchResponse.status === 404) {
      return res.render("search.ejs", { query, characters: [] });
    }

    const searchData = await searchResponse.json();
    res.render("search.ejs", { query, characters: searchData.results || [] });
  } catch (err) {
    console.error("Search API error:", err);
    res.render("search.ejs", { query, characters: [] });
  }
});

app.get("/locations", async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1;
    const response = await fetch(
      `https://rickandmortyapi.com/api/location?page=${page}`,
    );

    if (!response.ok) {
      throw new Error(`Location API request failed with ${response.status}`);
    }

    const data = await response.json();
    res.render("locations.ejs", {
      locations: data.results,
      page,
      totalPages: data.info.pages,
    });
  } catch (err) {
    console.error("API error:", err);
    res.status(500).send("Failed to load locations.");
  }
});

// ESM
import { faker } from '@faker-js/faker';

export function createRandomUser() {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
  };
}


app.listen(4000, () => {
  console.log("Express server running");
});


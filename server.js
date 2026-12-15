import express from "express";
import { redis } from "./redis.js";
import { getProductFromDb, updateProductPrice } from "./db.js";
import { rateLimiter } from "./ratelimit.js";

const app = express();
app.use(express.json()); // let us read json data
app.use(rateLimiter);

const CACHE_TTL_SECONDS = 60;

app.get("/products/:id", async (req, res) => {
  const { id } = req.params;
  const key = `cache:product:${id}`;
  const info = await redis.info("server");

  const port = info.match(/tcp_port:(\d+)/)?.[1];

  console.log("Redis is listening on port:", port);
  // check redis first, if it contains key then we will return
  const cached = await redis.get(key);
  if (cached) {
    return res.json({ source: "cached", data: JSON.parse(cached) });
  }

  // cache miss: means data is not present in the cache, then we will ask for db, save it in redis and then return that data
  const product = await getProductFromDb(id);
  if (!product) {
    return res.status(404).json({ error: "Product NOT FOUND" });
  }
  await redis.set(key, JSON.stringify(product), "EX", CACHE_TTL_SECONDS);
  return res.json({ source: "database", data: product });
});
app.put("/products/:id", async (req, res) => {
  const { id } = req.params;
  const price = Number(req.body.price);

  const product = await updateProductPrice(id, price);
  if (!product) {
    return res.status(404).json({ error: "Product Not found" });
  }
  await redis.del(`cache:product:${id}`); // delete the old copy, so that when request will come it fetches fresh updated data
  return res.json({ data: product });
});

// leader board
const LEADERBOARD_KEY = "leaderboard";

app.post("/scores", async (req, res) => {
  const { player, points } = req.body;

  // Basic input check (a real app would validate more)
  if (
    typeof player !== "string" ||
    !player.trim() ||
    !Number.isFinite(points)
  ) {
    return res
      .status(400)
      .json({ error: "Send a player (string) and points (number)" });
  }

  // ZINCRBY adds points, and creates the player if they don't exist yet
  const newScore = await redis.zincrby(LEADERBOARD_KEY, points, player.trim());
  res.json({ player: player.trim(), score: Number(newScore) });
});

app.get("/leaderboard", async (req, res) => {
  // Default to the top 10, and never allow more than 100
  const limit = Math.min(Number(req.query.limit) || 10, 100);

  // Returns a flat array: [player1, score1, player2, score2, ...]
  const raw = await redis.zrevrange(
    LEADERBOARD_KEY,
    0,
    limit - 1,
    "WITHSCORES",
  );

  const leaderboard = [];
  for (let i = 0; i < raw.length; i += 2) {
    leaderboard.push({
      rank: i / 2 + 1,
      player: raw[i],
      score: Number(raw[i + 1]),
    });
  }

  res.json(leaderboard);
});
app.get("/leaderboard/:player", async (req, res) => {
  const { player } = req.params;

  const [rank, score] = await Promise.all([
    redis.zrevrank(LEADERBOARD_KEY, player),
    redis.zscore(LEADERBOARD_KEY, player),
  ]);

  if (rank === null) {
    return res.status(404).json({ error: "Player not found" });
  }

  // Redis ranks start at 0, humans start at 1
  res.json({ player, rank: rank + 1, score: Number(score) });
});

app.listen(3000, () => {
  console.log("server is live on port 3000");
});

import { redis } from "./redis.js";

const LIMIT = 5;
const WINDOWW_SECONDS = 10;

export async function rateLimiter(req, res, next) {
  const key = `rate:${req.ip}`;

  try {
    const results = await redis
      .multi()
      .incr(key)
      .expire(key, WINDOWW_SECONDS, "NX")
      .ttl(key)
      .exec();
    //  console.log("Result: ", results);
    const count = results[0][1]; // result = [error, value]
    const ttl = results[2][1];

    res.set({
      "X-RateLimit-Limit": LIMIT,

      "X-RateLimit-Remaining": Math.max(0, LIMIT - count),
    });

    if (count > LIMIT) {
      res.set("Retry-After", ttl);
      return res.status(429).json({
        error: "Too many requests. Take a breath.",
        retryAfterSecond: ttl,
      });
    }
    next();
  } catch (err) {
    // if redis is down, let requests through instead of blocking
    // This is called falling open
    //
    console.error("Rate Limiter error: ", err.message);
    next();
  }
}

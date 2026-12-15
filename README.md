# Redis – A Practical Introduction

This repository contains the code examples and hands-on project from my blog:

**[Your First Step into Redis: A Complete Developer's Guide](https://formal-syntax.pages.dev/posts/redis/redis/)**

The goal is to understand Redis by exploring its concepts and implementing practical examples rather than just learning theory.

## What You'll Learn

- Introduction to Redis and how it works.
- Redis data types: Strings, Hashes, Lists, Sets, and Sorted Sets.
- TTL (Time To Live) and key expiration.
- Connecting Redis with Node.js and Express.
- Building a response caching system.
- Implementing a rate limiter.
- Building a leaderboard using Sorted Sets.
- Redis persistence: RDB and AOF.
- Common Redis pitfalls and best practices.

## Tech Stack

- Node.js
- Express.js
- Redis
- ioredis
- Docker

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/byte-curious/learning_redis.git
```

```bash
cd learning_redis
```

### 2. Install dependencies

Before running the project, install the required dependencies:

```bash
npm install
```

### 3. Start Redis using Docker

Make sure Docker is installed and running, then execute:

```bash
docker run -d --name redis-demo -p 6379:6379 redis:7
```

Verify that Redis is running:

```bash
docker ps
```

You can also test the connection:

```bash
docker exec -it redis-demo redis-cli PING
```

Expected output:

```text
PONG
```

### 4. Run the project

Start the Express application using the configured start script or its entry point.

For example:

```bash
node server.js
```

The API will be available at:

```text
http://localhost:3000
```

## Contributing

Feel free to explore the code, experiment with the examples, and suggest improvements.

If you find something useful or learn something new, don't forget to leave a ⭐!

---

**Happy Learning & Keep Building! 🚀**

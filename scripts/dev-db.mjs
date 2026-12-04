// Local development database.
// Runs a real MongoDB server (downloaded and managed by mongodb-memory-server)
// on port 27017 with data persisted under ./.mongo-data, so the app keeps its
// data between restarts without a system-wide MongoDB install.
import { MongoMemoryServer } from "mongodb-memory-server";
import fs from "node:fs/promises";
import path from "node:path";

const dbPath = path.join(process.cwd(), ".mongo-data");
await fs.mkdir(dbPath, { recursive: true });

const mongo = await MongoMemoryServer.create({
  instance: {
    port: 27017,
    dbPath,
    storageEngine: "wiredTiger",
  },
});

console.log(`[dev-db] MongoDB listening at ${mongo.getUri()} (data: ${dbPath})`);
console.log("[dev-db] Press Ctrl+C to stop.");

async function shutdown() {
  await mongo.stop({ doCleanup: false, force: true });
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

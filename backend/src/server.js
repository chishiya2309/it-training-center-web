import "dotenv/config";
import app from "./app.js";
import { connectDatabase, seedDatabaseIfEmpty } from "./config/db.js";

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDatabase();
    await seedDatabaseIfEmpty();

    app.listen(PORT, () => {
      console.log(`IT Training Center API (MongoDB) đang chạy tại http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("[Startup Error]", err.message);
    process.exit(1);
  }
}

startServer();

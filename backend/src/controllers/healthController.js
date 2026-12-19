import { getDatabaseStatus } from "../config/db.js";

export function getHealth(req, res) {
  const dbStatus = getDatabaseStatus();
  res.status(200).json({
    success: true,
    status: "OK",
    message: "Server đang hoạt động bình thường",
    storage: "mongodb",
    database: dbStatus,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime())
  });
}

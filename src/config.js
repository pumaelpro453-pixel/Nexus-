import "dotenv/config";

function readList(name) {
  return new Set(
    (process.env[name] ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean),
  );
}

export const config = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  allowedGuildIds: readList("ALLOWED_GUILD_IDS"),
  allowedUserIds: readList("ALLOWED_USER_IDS"),
};

export const CHANNEL_NAMES = ["nuke-nexus", "nexus-on-top", "top-nexus"];

export function validateConfig() {
  const missing = [];
  if (!config.token) missing.push("DISCORD_TOKEN");
  if (!config.clientId) missing.push("CLIENT_ID");
  if (config.allowedGuildIds.size === 0) missing.push("ALLOWED_GUILD_IDS");
  if (config.allowedUserIds.size === 0) missing.push("ALLOWED_USER_IDS");

  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }
}

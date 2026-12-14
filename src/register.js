import { REST, Routes, PermissionFlagsBits } from "discord.js";
import { config, validateConfig } from "./config.js";

validateConfig();

const commands = [
  {
    name: "nexus-panel",
    description: "Opens the restricted Nexus channel-management panel.",
    default_member_permissions: PermissionFlagsBits.Administrator.toString(),
    dm_permission: false,
  },
];

const rest = new REST({ version: "10" }).setToken(config.token);

await Promise.all(
  [...config.allowedGuildIds].map((guildId) =>
    rest.put(Routes.applicationGuildCommands(config.clientId, guildId), {
      body: commands,
    }),
  ),
);

console.log(`Registered commands in ${config.allowedGuildIds.size} authorized guild(s).`);

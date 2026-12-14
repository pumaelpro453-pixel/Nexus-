import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  Client,
  EmbedBuilder,
  GatewayIntentBits,
  PermissionFlagsBits,
  Events,
} from "discord.js";
import { CHANNEL_NAMES, config, validateConfig } from "./config.js";

validateConfig();

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

function isAuthorized(interaction) {
  if (!interaction.guildId || !config.allowedGuildIds.has(interaction.guildId)) {
    return false;
  }
  if (!config.allowedUserIds.has(interaction.user.id)) {
    return false;
  }

  return (
    interaction.memberPermissions?.has(PermissionFlagsBits.Administrator) &&
    interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)
  );
}

function panelEmbed(guild) {
  return new EmbedBuilder()
    .setTitle("Nexus - Panel de configuración")
    .setDescription(
      "Este panel crea únicamente los canales autorizados. Nunca elimina canales existentes.",
    )
    .setColor(0x5865f2)
    .addFields(
      { name: "Servidor", value: `${guild.name} (${guild.id})` },
      { name: "Canales a crear", value: CHANNEL_NAMES.map((name) => `• \u0023${name}`).join("\n") },
    );
}

function panelButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("nexus-preview")
      .setLabel("Vista previa")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("nexus-create")
      .setLabel("Crear canales")
      .setStyle(ButtonStyle.Success),
  );
}

async function rejectUnauthorized(interaction) {
  await interaction.reply({
    content: "Acceso denegado: servidor, usuario o permisos insuficientes.",
    ephemeral: true,
  });
}

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Nexus bot ready as ${readyClient.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand() && interaction.commandName === "nexus-panel") {
      if (!isAuthorized(interaction)) {
        await rejectUnauthorized(interaction);
        return;
      }

      await interaction.reply({
        embeds: [panelEmbed(interaction.guild)],
        components: [panelButtons()],
        ephemeral: true,
      });
      return;
    }

    if (!interaction.isButton()) return;
    if (!isAuthorized(interaction)) {
      await rejectUnauthorized(interaction);
      return;
    }

    if (interaction.customId === "nexus-preview") {
      const existing = CHANNEL_NAMES.filter((name) =>
        interaction.guild.channels.cache.some(
          (channel) => channel.type === ChannelType.GuildText && channel.name === name,
        ),
      );

      const missing = CHANNEL_NAMES.filter((name) => !existing.includes(name));
      await interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle("Vista previa")
            .setColor(missing.length === 0 ? 0x57f287 : 0xfee75c)
            .addFields(
              { name: "Ya existen", value: existing.length ? existing.map((name) => `• \u0023${name}`).join("\n") : "Ninguno" },
              { name: "Se crearían", value: missing.length ? missing.map((name) => `• \u0023${name}`).join("\n") : "Nada" },
            ),
        ],
        ephemeral: true,
      });
      return;
    }

    if (interaction.customId === "nexus-create") {
      await interaction.deferReply({ ephemeral: true });

      const me = await interaction.guild.members.fetchMe();
      if (!me.permissions.has(PermissionFlagsBits.ManageChannels)) {
        await interaction.editReply("El bot no tiene permiso para gestionar canales.");
        return;
      }

      const created = [];
      const skipped = [];

      for (const name of CHANNEL_NAMES) {
        const exists = interaction.guild.channels.cache.some(
          (channel) => channel.type === ChannelType.GuildText && channel.name === name,
        );

        if (exists) {
          skipped.push(name);
          continue;
        }

        await interaction.guild.channels.create({
          name,
          type: ChannelType.GuildText,
          reason: `Creación autorizada desde Nexus por ${interaction.user.tag}`,
        });
        created.push(name);
        await new Promise((resolve) => setTimeout(resolve, 750));
      }

      await interaction.editReply(
        [
          created.length ? `Creados: ${created.map((name) => `\u0023${name}`).join(", ")}` : "No se creó ningún canal nuevo.",
          skipped.length ? `Ya existían: ${skipped.map((name) => `\u0023${name}`).join(", ")}` : "Todos los canales solicitados fueron nuevos.",
        ].join("\n"),
      );
    }
  } catch (error) {
    console.error(error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("Ocurrió un error seguro; no se realizaron cambios adicionales.");
    } else {
      await interaction.reply({
        content: "Ocurrió un error seguro; no se realizaron cambios adicionales.",
        ephemeral: true,
      });
    }
  }
});

client.login(config.token);

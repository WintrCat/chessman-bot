import {
    ChatInputCommandInteraction,
    EmbedBuilder,
    InteractionContextType,
    MessageFlags,
    SlashCommandBuilder,
    PermissionFlagsBits
} from "discord.js";
import { getActiveEloRoles } from "@/lib/eloRoles";

export default {
    data: new SlashCommandBuilder()
        .setName("eloroles")
        .setDescription("View active Elo roles.")
        .setContexts(InteractionContextType.Guild)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
    async execute(interaction: ChatInputCommandInteraction) {
        if (!interaction.guildId) return;
        const activeEloRoles = await getActiveEloRoles(interaction.guildId);

        const description = activeEloRoles.length > 0
            ? activeEloRoles
                .sort((a, b) => (b.minimumElo || 0) - (a.minimumElo || 0))
                .map(role => `<@&${role.id}> - ≥**${role.minimumElo}** Elo`)
                .join("\n")
            : "*No active Elo roles.*";

        await interaction.reply({
            flags: MessageFlags.Ephemeral,
            embeds: [new EmbedBuilder()
                .setColor("#47acff")
                .setTitle("Active Elo Roles")
                .setFooter({
                    text: interaction.guild?.name || "Chessman",
                    iconURL: interaction.guild?.iconURL() || undefined
                })
                .setDescription(description + "\n\n" + [
                    "Use `/addelorole` to add a new Elo role.",
                    "Use `/removeelorole` to remove an Elo role.",
                    "Use `/cleareloroles` to remove all Elo roles."
                ].join("\n"))
            ]
        });
    }
};
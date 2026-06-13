import {
    ChatInputCommandInteraction,
    InteractionContextType,
    MessageFlags,
    SlashCommandBuilder,
    PermissionFlagsBits
} from "discord.js";
import ActiveEloRoles from "../../models/ActiveEloRoles";

export default {
    data: new SlashCommandBuilder()
        .setName("cleareloroles")
        .setDescription("Remove all active Elo roles.")
        .setContexts(InteractionContextType.Guild)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
    async execute(interaction: ChatInputCommandInteraction) {
        await ActiveEloRoles.deleteOne({ guildId: interaction.guildId });

        await interaction.reply({
            content: `✅ Removed all active Elo roles.`,
            flags: MessageFlags.Ephemeral
        });
    }
};
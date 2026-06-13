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
        .setName("removeelorole")
        .setDescription("Remove an active Elo role.")
        .setContexts(InteractionContextType.Guild)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addIntegerOption(option => option
            .setName("elo")
            .setDescription("The minimum Elo for the role to remove.")
            .setRequired(true)
        ),
    async execute(interaction: ChatInputCommandInteraction) {
        const minimumElo = interaction.options.getInteger("elo");
        if (!minimumElo) return;

        const update = await ActiveEloRoles.updateOne(
            { guildId: interaction.guildId },
            { $pull: { roles: { minimumElo } } }
        );

        if (update.modifiedCount > 0)
            return await interaction.reply({
                content: `✅ Removed the ≥**${minimumElo}** Elo role.`,
                flags: MessageFlags.Ephemeral
            });

        await interaction.reply({
            content: "❌ Could not find a role with that minimum Elo.",
            flags: MessageFlags.Ephemeral
        });
    }
};
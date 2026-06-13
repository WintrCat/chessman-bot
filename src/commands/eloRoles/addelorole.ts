import {
    ChatInputCommandInteraction,
    InteractionContextType,
    MessageFlags,
    PermissionFlagsBits,
    SlashCommandBuilder
} from "discord.js";
import ActiveEloRoles from "../../models/ActiveEloRoles";

export default {
    data: new SlashCommandBuilder()
        .setName("addelorole")
        .setDescription("Add a new Elo role.")
        .setContexts(InteractionContextType.Guild)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addIntegerOption(option => option
            .setName("elo")
            .setDescription("The minimum Elo required for this role.")
            .setRequired(true)
            .setMinValue(100)
            .setMaxValue(3500)
        )
        .addRoleOption(option => option
            .setName("role")
            .setDescription("The role given for this Elo.")
            .setRequired(true)
        ),
    async execute(interaction: ChatInputCommandInteraction) {
        const minimumElo = interaction.options.getInteger("elo");
        if (!minimumElo) return;

        const role = interaction.options.getRole("role");
        if (!role) return;

        const updateAttempt = await ActiveEloRoles.updateOne(
            { guildId: interaction.guildId },
            { $push: { roles: { id: role.id, minimumElo } } }
        );

        if (updateAttempt.matchedCount == 0)
            await ActiveEloRoles.insertOne({
                guildId: interaction.guildId,
                roles: [{ id: role.id, minimumElo }]
            });

        await interaction.reply({
            content: `✅ Added <@&${role.id}> at ≥**${minimumElo}** Elo.`,
            flags: MessageFlags.Ephemeral
        });
    }
};
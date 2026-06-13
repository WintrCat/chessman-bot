import { Interaction, MessageFlags } from "discord.js";
import { giveMemberEloRole } from "@/lib/eloRoles";

async function onEloRoleMenuSelect(interaction: Interaction) {
    if (!interaction.isStringSelectMenu()) return;
    if (interaction.customId != "eloRoleMenu") return;

    const roleId = interaction.values[0];
    if (!roleId) return;

    const member = await interaction.guild?.members.fetch(
        interaction.user.id
    );
    if (!member) return;

    try {
        await giveMemberEloRole(member, roleId);

        await interaction.reply({
            content: `✅ Selected the <@&${roleId}> Elo role.`,
            flags: MessageFlags.Ephemeral
        });
    } catch {
        await interaction.reply({
            content: `❌ Failed to select this Elo role.`,
            flags: MessageFlags.Ephemeral
        });
    }
}

export default onEloRoleMenuSelect;
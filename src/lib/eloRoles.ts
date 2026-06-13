import { pick } from "es-toolkit";
import { EloRole } from "@/types/EloRole";
import ActiveEloRoles from "@/models/ActiveEloRoles";
import { GuildMember } from "discord.js";

export async function getActiveEloRoles(guildId: string) {
    const eloRoles = await ActiveEloRoles.findOne({ guildId }).lean();
    if (!eloRoles) return [];

    return eloRoles.roles
        .map(role => pick(role, ["id", "minimumElo"]))
        .filter(role => (
            typeof role.id == "string"
            && typeof role.minimumElo == "number"
        )) as EloRole[];
}

export async function giveMemberEloRole(
    member: GuildMember,
    roleId: string
) {
    const eloRoles = await getActiveEloRoles(member.guild.id);

    await member.roles.remove(eloRoles
        .map(role => String(role.id))
        .filter(role => role != roleId)
    );
    await member.roles.add(roleId);
}
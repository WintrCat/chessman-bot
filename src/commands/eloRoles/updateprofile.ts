import {
    ChatInputCommandInteraction,
    InteractionContextType,
    MessageFlags,
    SlashCommandBuilder,
    EmbedBuilder
} from "discord.js";
import { StatusCodes } from "http-status-codes";
import { maxBy } from "es-toolkit";
import { RatedProfile } from "@/types/RatedProfile";
import {
    getChessComProfile,
    getLichessProfile,
    upsertProfile
} from "@/lib/profiles";
import { getActiveEloRoles, giveMemberEloRole } from "@/lib/eloRoles";

const chessComHelpEmbed = (username: string) => new EmbedBuilder()
    .setColor("#47acff")
    .setTitle("Update Chess.com profile")
    .setDescription(
        "To update your Chess.com profile, you must change the "
        + "`Location` field in your profile settings to your "
        + `Discord username, \`${username}\`. This is case-sensitive!`
    )
    .setImage(
        "https://cdn.discordapp.com/attachments/1514199621075861634/"
        + "1514325206825566348/image.png?ex=6a2af4c0&is=6a29a340&hm="
        + "2a2c5a82514ff3203c48254caa3843466cede872122209a6a49a4600e"
        + "d24ad83&"
    );

const lichessHelpEmbed = (username: string) => new EmbedBuilder()
    .setColor("#47acff")
    .setTitle("Update Lichess profile")
    .setDescription(
        "To update your Lichess profile, you must change the "
        + "`Location` field in your profile settings to your "
        + `Discord username, \`${username}\`. This is case-sensitive!`
    )
    .setImage(
        "https://cdn.discordapp.com/attachments/1514199621075861634/1"
        + "514325825107918868/image.png?ex=6a2af553&is=6a29a3d3&hm=0e"
        + "196416b8de708142f8758c1f6e7461b8cac2e69bcf2572a27edfdce1c3"
        + "01ac&"
    );

async function errorResponse(
    interaction: ChatInputCommandInteraction,
    status: StatusCodes
) {
    await interaction.reply({
        content: status == StatusCodes.NOT_FOUND
            ? "❌ A player with this username could not be found."
            : "❌ There was an error while trying to update your profile."
                + "\nYou may have been ratelimited; please try again later!",
        flags: MessageFlags.Ephemeral
    });
}

async function successResponse(
    interaction: ChatInputCommandInteraction,
    platform: "Chess.com" | "Lichess",
    profile: { username: string, rating: number }
) {
    await interaction.reply({
        content: `✅ Linked your ${platform} account,`
            + ` **${profile.username}** *(${profile.rating})*`
            + " to your Discord account!",
        flags: MessageFlags.Ephemeral
    });
}

export default {
    data: new SlashCommandBuilder()
        .setName("updateprofile")
        .setDescription("Update your Chess profiles to receive an Elo role.")
        .setContexts(InteractionContextType.Guild)
        .addStringOption(option => option
            .setName("platform")
            .setDescription("The platform where your account is.")
            .setRequired(true)
            .setChoices([
                { name: "Chess.com", value: "chesscom" },
                { name: "Lichess", value: "lichess" }
            ])
        )
        .addStringOption(option => option
            .setName("username")
            .setDescription("Your username on this Chess platform.")
            .setRequired(true)
            .setMaxLength(128)
        ),
    async execute(interaction: ChatInputCommandInteraction) {
        const platform = interaction.options.getString("platform");
        if (!platform) return;

        const chessUsername = interaction.options.getString("username");
        if (!chessUsername) return;

        let ratedProfile: RatedProfile;

        // Verify their account Location and link rating
        if (platform == "chesscom") {
            const profile = await getChessComProfile(chessUsername);
            if (typeof profile == "number")
                return await errorResponse(interaction, profile);

            if (profile.location != interaction.user.username)
                return await interaction.reply({
                    embeds: [chessComHelpEmbed(interaction.user.username)],
                    flags: MessageFlags.Ephemeral
                });

            ratedProfile = {
                username: chessUsername,
                rating: profile.rating
            };

            await upsertProfile(interaction.user.id, "chessCom", ratedProfile);
            await successResponse(interaction, "Chess.com", ratedProfile);
        } else {
            const profile = await getLichessProfile(chessUsername);
            if (typeof profile == "number")
                return await errorResponse(interaction, profile);

            if (profile.location != interaction.user.username)
                return await interaction.reply({
                    embeds: [lichessHelpEmbed(interaction.user.username)],
                    flags: MessageFlags.Ephemeral
                });

            ratedProfile = {
                username: chessUsername,
                rating: profile.rating
            };

            await upsertProfile(interaction.user.id, "lichess", ratedProfile);
            await successResponse(interaction, "Lichess", ratedProfile);
        }

        // Find the best Elo role user is eligible for
        if (!interaction.guildId) return;
        const eloRoles = await getActiveEloRoles(interaction.guildId);

        const bestRole = maxBy(
            eloRoles.filter(role => (
                ratedProfile.rating >= (role.minimumElo || 0)
            )),
            role => role.minimumElo || 0
        )?.id;
        if (!bestRole) return;

        // Remove all other Elo roles from member and give them new one
        const member = await interaction.guild?.members.fetch(
            interaction.user.id
        );
        if (!member) return;

        try {
            await giveMemberEloRole(member, bestRole);
        } catch {
            return;
        }
    }
};
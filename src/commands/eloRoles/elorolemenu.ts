import {
    ActionRowBuilder,
    ChannelType,
    ChatInputCommandInteraction,
    EmbedBuilder,
    InteractionContextType,
    MessageFlags,
    PermissionFlagsBits,
    SlashCommandBuilder,
    StringSelectMenuBuilder,
    TextChannel
} from "discord.js";
import { getActiveEloRoles } from "@/lib/eloRoles";

const desc = "Create a menu for members to select their own Elo role.";

export default {
    data: new SlashCommandBuilder()
        .setName("elorolemenu")
        .setDescription(desc)
        .setContexts(InteractionContextType.Guild)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addChannelOption(option => option
            .addChannelTypes(ChannelType.GuildText)
            .setName("channel")
            .setDescription("The channel to post the role menu to.")
            .setRequired(true)
        )
        .addStringOption(option => option
            .setName("title")
            .setDescription("Title of the embed. Default: `Elo Roles`")
            .setRequired(false)
        )
        .addStringOption(option => option
            .setName("description")
            .setDescription("Configure the default description of the embed.")
            .setRequired(false)
        ),
    async execute(interaction: ChatInputCommandInteraction) {
        const channel = interaction.options.getChannel("channel");
        if (!(channel instanceof TextChannel)) return;

        const title = interaction.options.getString("title");
        const description = interaction.options.getString("description");

        if (!interaction.guildId) return;
        const eloRoles = await getActiveEloRoles(interaction.guildId);

        const roleDropdown = new StringSelectMenuBuilder()
            .setCustomId("eloRoleMenu")
            .setOptions(eloRoles.map(role => ({
                label: String(role.minimumElo),
                value: role.id
            })));

        await channel.send({
            embeds: [new EmbedBuilder()
                .setColor("#47acff")
                .setTitle(title || "Elo Roles")
                .setDescription(description
                    || "Use the dropdown to select your Elo range!"
                )
            ],
            components: [new ActionRowBuilder<StringSelectMenuBuilder>()
                .addComponents(roleDropdown)
            ]
        });

        await interaction.reply({
            content: `✅ Sent an Elo roles menu to <#${channel.id}>`,
            flags: MessageFlags.Ephemeral
        });
    }
};
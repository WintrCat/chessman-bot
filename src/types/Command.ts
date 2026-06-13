import {
    ChatInputCommandInteraction,
    Interaction,
    SharedSlashCommand
} from "discord.js";

export interface Command {
    data: SharedSlashCommand;
    execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
    onInteraction?: (interaction: Interaction) => Promise<void>;
}
import {
    ChatInputCommandInteraction,
    InteractionContextType,
    MessageFlags,
    SlashCommandBuilder
} from "discord.js";
import { capitalize } from "es-toolkit";
import { puzzleDifficulties, PuzzleDifficulty } from "@/types/Puzzle";
import { getPuzzlePayload, getRandomPuzzle } from "@/lib/puzzles";

function errorResponse(interaction: ChatInputCommandInteraction) {
    return interaction.reply({
        content: "❌ Failed to fetch a puzzle; try again later.",
        flags: MessageFlags.Ephemeral
    });
}

export default {
    data: new SlashCommandBuilder()
        .setName("puzzle")
        .setDescription("Get a random Chess puzzle.")
        .setContexts(InteractionContextType.Guild)
        .addStringOption(option => option
            .setName("difficulty")
            .setDescription("The difficulty of the puzzle.")
            .setRequired(false)
            .setChoices(puzzleDifficulties.map(diff => ({
                name: capitalize(diff),
                value: diff
            })))
        ),
    async execute(interaction: ChatInputCommandInteraction) {
        const difficulty = (
            interaction.options.getString("difficulty") || undefined
        ) as PuzzleDifficulty | undefined;

        try {
            const puzzle = await getRandomPuzzle(difficulty);
            if (typeof puzzle == "number") throw new Error();

            await interaction.reply(await getPuzzlePayload(puzzle));
        } catch (err) {
            console.error(err);
            return await errorResponse(interaction);
        }
    }
};
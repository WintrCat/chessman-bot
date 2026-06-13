import {
    AttachmentBuilder,
    ChatInputCommandInteraction,
    EmbedBuilder,
    InteractionContextType,
    MessageFlags,
    SlashCommandBuilder
} from "discord.js";
import { makeFen } from "chessops/fen";
import { makeSanAndPlay } from "chessops/san";
import { capitalize } from "es-toolkit";
import { getPositionImage, getRandomPuzzle } from "@/lib/puzzles";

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
        .setContexts(InteractionContextType.Guild),
    async execute(interaction: ChatInputCommandInteraction) {
        const puzzle = await getRandomPuzzle();

        if (typeof puzzle == "number")
            return await errorResponse(interaction);

        // Generate image for the puzzle position
        const attachment = new AttachmentBuilder(
            await getPositionImage(makeFen(puzzle.position.toSetup())),
            { name: "puzzle.png" }
        );
        
        // Convert solution Move objects into SANs
        const sanBoard = puzzle.position.clone();
        const solutionSans: string[] = [];
        for (const move of puzzle.solution) {
            solutionSans.push(makeSanAndPlay(sanBoard, move));
        }

        await interaction.reply({
            embeds: [new EmbedBuilder()
                .setColor("#47acff")
                .setTitle("Chess Puzzle")
                .setURL(puzzle.url)
                .setDescription(
                    "Can you solve this puzzle?"
                    + `\n\n**${capitalize(puzzle.position.turn)} to move.**`
                    + `\nSolution: ||${solutionSans.join(" ")}||`
                )
                .setImage("attachment://puzzle.png")
            ],
            files: [attachment]
        });
    }
};
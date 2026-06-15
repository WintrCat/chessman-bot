import { Lichess } from "@lichess/api";
import { Chess, COLORS, parseUci, ROLE_CHARS, roleToChar } from "chessops";
import { parsePgn } from "chessops/pgn";
import { makeFen } from "chessops/fen";
import { makeSanAndPlay, parseSan } from "chessops/san";
import { chessFromFen } from "wintrchess/utils";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import {
    AttachmentBuilder,
    BaseMessageOptions,
    EmbedBuilder
} from "discord.js";
import { capitalize } from "es-toolkit";
import { Puzzle, PuzzleDifficulty } from "@/types/Puzzle";

const pieceImages = Object.fromEntries(await Promise.all(
    COLORS.map(colour => ROLE_CHARS.map(async role => {
        const piece = colour.charAt(0) + role.toUpperCase();
        const image = await loadImage(`assets/pieces/${piece}.png`);

        return [piece, image] as const;
    })).flat()
));

export async function getRandomPuzzle(
    difficulty?: PuzzleDifficulty
): Promise<Puzzle | number> {
    const { data, response } = await new Lichess({ token: null })
        .apiPuzzleNext({ difficulty });
    if (!response.ok) return response.status;

    const [ pgn ] = parsePgn(data.game.pgn);
    if (!pgn) return response.status;

    // Get the FEN of the initial puzzle position
    const position = Chess.default();
    for (const move of pgn.moves.mainline()) {
        const parsedMove = parseSan(position, move.san);
        if (!parsedMove) return response.status;

        position.play(parsedMove);
    }

    // Get the solution as Move objects
    const solution = data.puzzle.solution
        .map(move => parseUci(move))
        .filter(move => move != undefined);

    if (solution.length != data.puzzle.solution.length)
        return response.status;

    // Get the Lichess link to the game
    const url = `https://lichess.org/${data.game.id}`;

    return { position, solution, url };
}

export async function getPositionImage(fen: string) {
    const { board, turn } = chessFromFen(fen);

    const canvas = createCanvas(1024, 1024);
    const ctx = canvas.getContext("2d");

    for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
            ctx.fillStyle = (x + y) % 2 == 0
                ? "#f0d9b5" : "#b58863";

            ctx.fillRect(x * 128, y * 128, 128, 128);

            const index = y * 8 + x;
            const piece = board.get(turn == "white" ? 63 - index : index);
            if (!piece) continue;

            const pieceImage = pieceImages[
                piece.color.charAt(0)
                + roleToChar(piece.role).toUpperCase()
            ];
            if (!pieceImage) continue;

            ctx.drawImage(pieceImage, x * 128, y * 128, 128, 128);
        }
    }

    return canvas.encode("png");
}

export async function getPuzzlePayload(puzzle: Puzzle, title?: string) {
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

    return {
        embeds: [new EmbedBuilder()
            .setColor("#47acff")
            .setTitle(title || "Chess Puzzle")
            .setURL(puzzle.url)
            .setDescription(
                "Can you solve this puzzle?"
                + `\n\n**${capitalize(puzzle.position.turn)} to move.**`
                + `\nSolution: ||${solutionSans.join(" ")}||`
            )
            .setImage("attachment://puzzle.png")
        ],
        files: [attachment]
    } satisfies BaseMessageOptions;
}
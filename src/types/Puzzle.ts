import { Chess, Move } from "chessops";

export interface Puzzle {
    position: Chess;
    solution: Move[];
    url: string;
}

export const puzzleDifficulties = [
    "easiest",
    "easier",
    "normal",
    "harder",
    "hardest"
] as const;

export type PuzzleDifficulty = typeof puzzleDifficulties[number];
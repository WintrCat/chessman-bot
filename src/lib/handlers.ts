import { readdirSync } from "fs";
import { Interaction } from "discord.js";
import { Command } from "../types/Command";

export async function fetchCommands() {
    const commands = readdirSync("src/commands", { recursive: true })
        .filter(path => /\..+$/.test(String(path)))
        .map(async path => {
            const extless = String(path).split(".").slice(0, -1).join(".");

            const module = await import(`../commands/${extless}.js`);
            const command: Command = module.default;

            return [command.data.name, command];
        });

    return Object.fromEntries(
        await Promise.all(commands)
    ) as Record<string, Command>;
}

export async function fetchHandlers() {
    const handlers = readdirSync("src/handlers", { recursive: true })
        .filter(path => /\..+$/.test(String(path)))
        .map(async path => {
            const extless = String(path).split(".").slice(0, -1).join(".");
            const module = await import(`../handlers/${extless}.js`);

            return module.default as (inter: Interaction) => Promise<void>;
        });

    return Promise.all(handlers);
}
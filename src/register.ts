import { config } from "dotenv";
import { REST, Routes } from "discord.js";
import { fetchCommands } from "./lib/handlers";

config({ quiet: true });

if (!process.env.APPLICATION_ID)
    throw new Error("application id not specified.");

if (!process.env.TOKEN)
    throw new Error("bot token not specified.");

const client = new REST().setToken(process.env.TOKEN);

const commands = Object.values(await fetchCommands())
    .map(command => command.data.toJSON());

try {
    await client.put(
        Routes.applicationCommands(process.env.APPLICATION_ID),
        { body: commands }
    );

    console.log(`registered ${commands.length} command(s).`);
} catch (err) {
    console.error(err);
}
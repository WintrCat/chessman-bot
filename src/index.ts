import { config } from "dotenv";
import { connect } from "mongoose";
import { Client } from "discord.js";
import { fetchCommands, fetchHandlers } from "./lib/handlers";

config({ quiet: true });

// Connect to Database
if (!process.env.MONGO_URI)
    throw new Error("no mongo uri specified.");

await connect(process.env.MONGO_URI);

// Connect to Discord Gateway
const client = new Client({
    intents: [
        "Guilds",
        "GuildMessages",
        "MessageContent",
        "GuildMembers"
    ]
});

const commands = await fetchCommands();
const handlers = await fetchHandlers();

client.once("clientReady", readyClient => {
    console.log(`Ready! Logged in as ${readyClient.user.tag}`);
});

client.on("interactionCreate", async interaction => {
    for (const handler of handlers) await handler(interaction);

    if (!interaction.isChatInputCommand()) return;
    if (interaction.replied || interaction.deferred) return;

    const command = commands[interaction.commandName];
    if (!command) return;

    try {
        await command.execute(interaction);
    } catch (err) {
        console.error(err);
    }
});

client.login(process.env.TOKEN);
import { config } from "dotenv";
import { Client } from "discord.js";

config({ quiet: true });

const client = new Client({
    intents: ["MessageContent"]
});

client.once("ready", readyClient => {
    console.log(`Ready! Logged in as ${readyClient.user.tag}`);
});

client.login(process.env.TOKEN);
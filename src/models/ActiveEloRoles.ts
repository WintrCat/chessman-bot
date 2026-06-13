import { model, Schema } from "mongoose";

export default model("activeEloRoles", new Schema({
    guildId: String,
    roles: [new Schema({
        id: String,
        minimumElo: Number
    })]
}), "activeEloRoles");
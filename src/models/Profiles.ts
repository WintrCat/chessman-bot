import { model, Schema } from "mongoose";

export default model("profiles", new Schema({
    userId: String,
    chessCom: new Schema({
        username: String,
        rating: Number
    }),
    lichess: new Schema({
        username: String,
        rating: Number
    })
}), "profiles");
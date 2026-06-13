import { Lichess } from "@lichess/api";
import { PerfType } from "@lichess/api/schemas";
import { StatusCodes } from "http-status-codes";
import { RatedProfile } from "../types/RatedProfile";
import Profiles from "../models/Profiles";

const eligibleChessComTimeControls = [
    "chess_bullet",
    "chess_blitz",
    "chess_rapid",
    "chess_daily"
];

const eligibleLichessTimeControls: PerfType[] = [
    "bullet",
    "blitz",
    "rapid",
    "classical",
    "correspondence"
];

/** Returns a Chess.com profile or an HTTP status code on error. */
export async function getChessComProfile(username: string) {
    const profileRes = await fetch(
        `https://api.chess.com/pub/player/${username}`
    );
    if (!profileRes.ok) return profileRes.status;

    const profile = await profileRes.json();
    if (!("location" in profile)) return profileRes.status;

    const statsRes = await fetch(
        `https://api.chess.com/pub/player/${username}/stats`
    );
    if (!statsRes.ok) return statsRes.status;

    const stats = await statsRes.json();
    
    return {
        location: String(profile.location),
        rating: Math.max(...eligibleChessComTimeControls.map(
            con => Number(stats[con]?.last?.rating) || 0
        ))
    };
}

/** Returns a Lichess profile or an HTTP status code on error. */
export async function getLichessProfile(username: string) {
    const { data: user, response } = await new Lichess({ token: null })
        .apiUser({ username });

    if (!response.ok) return response.status;
    if (!user.profile || !user.perfs) return StatusCodes.NOT_FOUND;
    
    return {
        location: String(user.profile.location),
        rating: Math.max(...eligibleLichessTimeControls.map(
            con => Number(user.perfs?.[con]?.rating) || 0
        ))
    };
}

/** Update a user's attached profile in the database. */
export async function upsertProfile(
    userId: string,
    platform: "chessCom" | "lichess",
    profile: RatedProfile
) {
    const updateAttempt = await Profiles.updateOne(
        { userId },
        { $set: { [platform]: profile } }
    );

    if (updateAttempt.matchedCount == 0)
        await Profiles.insertOne({ userId, [platform]: profile });
}
import { NextResponse } from "next/server";
import Parser from "rss-parser";
import OpenAI from "openai";

const parser = new Parser();

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST() {
    try {
        const newsFeed = await parser.parseURL(
            "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml"
        );
        const businessFeed = await parser.parseURL(
            "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml"
        );
        const popFeed = await parser.parseURL(
            "https://rss.nytimes.com/services/xml/rss/nyt/Arts.xml"
        );

        const news = newsFeed.items
            .slice(0, 3)
            .map((item) => item.title)
            .filter(Boolean);

        const business = businessFeed.items
            .slice(0, 3)
            .map((item) => item.title)
            .filter(Boolean);

        const pop = popFeed.items
            .slice(0, 3)
            .map((item) => item.title)
            .filter(Boolean);

        const prompt = `
You are writing a short, natural-sounding morning podcast briefing.

Write a concise script in a friendly but polished tone.
Keep it around 1 to 2 minutes when spoken.
Do not use bullet points.
Do not invent facts beyond the headlines provided.
Organize the script into this flow:
1. Quick intro
2. News
3. Business
4. Pop culture
5. Short sign-off

Here are the headlines:

News:
${news.join("\n")}

Business:
${business.join("\n")}

Pop Culture:
${pop.join("\n")}
`;

        const textResponse = await client.responses.create({
            model: "gpt-5-nano",
            input: prompt,
        });

        const script =
            textResponse.output_text || "Unable to generate a briefing right now.";

        const speechResponse = await client.audio.speech.create({
            model: "gpt-4o-mini-tts",
            voice: "alloy",
            input: script,
        });

        const audioBuffer = Buffer.from(await speechResponse.arrayBuffer());
        const audioBase64 = audioBuffer.toString("base64");

        return NextResponse.json({
            script,
            audioBase64,
        });
    } catch (error) {
        console.error("Generate briefing error:", error);

        return NextResponse.json(
            {
                script: "Something went wrong while generating your AI briefing.",
                audioBase64: null,
            },
            { status: 500 }
        );
    }
}
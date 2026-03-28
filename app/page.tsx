"use client";

import { useState } from "react";

export default function Home() {
  const [script, setScript] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const generateBriefing = async () => {
    try {
      setLoading(true);
      setScript("");
      setAudioUrl("");

      const response = await fetch("/api/generate-briefing", {
        method: "POST",
      });

      const data = await response.json();

      setScript(data.script || "");

      if (data.audioBase64) {
        setAudioUrl(`data:audio/mp3;base64,${data.audioBase64}`);
      }
    } catch (error) {
      console.error("Error generating briefing:", error);
      setScript("Something went wrong while generating your briefing.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Personalized Podcast MVP
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Build your own daily audio briefing
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">
            Choose your topics, preferred tone, voice style, and episode
            length. Then generate a custom audio briefing based on your
            interests.
          </p>
        </div>

        <div className="grid gap-8 rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
          <div>
            <h2 className="text-2xl font-semibold">Create your briefing</h2>
            <p className="mt-2 text-slate-600">
              Start with news, business, and pop culture.
            </p>
          </div>

          <button
            onClick={generateBriefing}
            disabled={loading}
            className="w-fit rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? "Generating..." : "Generate My Briefing"}
          </button>

          {script && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="mb-2 text-lg font-semibold">Your Briefing</h2>
              <p className="whitespace-pre-line text-slate-700">{script}</p>
            </div>
          )}

          {audioUrl && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="mb-3 text-lg font-semibold">Listen</h2>
              <p className="mb-3 text-sm text-slate-500">
                AI-generated voice preview
              </p>
              <audio controls className="w-full">
                <source src={audioUrl} type="audio/mpeg" />
                Your browser does not support the audio element.
              </audio>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
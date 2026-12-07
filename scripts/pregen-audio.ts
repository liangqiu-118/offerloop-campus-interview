import fs from "fs";
import path from "path";
import { TRACK_PRESETS, demoInterviewTurn } from "../src/data/presets";
import { TRACK_DEFAULT_COMPANIES } from "../src/data/company-profiles";
import { buildJudgeShowcaseState } from "../src/data/showcase-snapshot";
import {
  BREATH_GUIDE_TEXT,
  VOICE_PROFILES,
  VoiceRole,
  computeVoiceCacheKey,
} from "../src/lib/voice-config";
import { synthesizeNaturalSpeech } from "../src/lib/tts-synthesizer";
import { InterviewerPersona, TrackId } from "../src/types/offerloop";

const OUT_DIR = path.join(process.cwd(), "public", "audio", "pregen");
const MANIFEST_PATH = path.join(
  process.cwd(),
  "src",
  "data",
  "pregen-audio-manifest.json"
);

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const jobs: { key: string; role: VoiceRole; text: string; fileName: string }[] = [];
  const seenKeys = new Set<string>();

  const addJob = (role: VoiceRole, text: string, customFile?: string) => {
    const key = computeVoiceCacheKey(role, text);
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    jobs.push({
      key,
      role,
      text,
      fileName: customFile || `${key}.mp3`,
    });
  };

  // 1. Calming breathing guide with real inhale/exhale silences
  addJob("breath", BREATH_GUIDE_TEXT, "breath-guide.mp3");

  // 2. Persona voice sample previews for the lobby cards
  (["gentle", "strict", "hr"] as InterviewerPersona[]).forEach((p) => {
    addJob(p, VOICE_PROFILES[p].previewText, `preview-${p}.mp3`);
  });

  // 3. Round 1 conversational opening & closing lines for all 4 tracks x 3 personas (with default company profile)
  const tracks = Object.keys(TRACK_PRESETS) as TrackId[];
  const personas: InterviewerPersona[] = ["gentle", "strict", "hr"];

  for (const trackId of tracks) {
    const preset = TRACK_PRESETS[trackId];
    const companyProfile = TRACK_DEFAULT_COMPANIES[trackId];
    for (const persona of personas) {
      const opening = demoInterviewTurn({
        trackId,
        persona,
        resume: preset.resume,
        prepQuestions: [],
        messages: [],
        round: 1,
        companyProfile,
      });
      addJob(persona, opening.reply);

      const dummy4 = [1, 2, 3, 4].map((i) => ({
        id: `d-${i}`,
        role: "candidate" as const,
        content: "测试回答",
        timestamp: "10:00",
      }));
      const closing = demoInterviewTurn({
        trackId,
        persona,
        resume: preset.resume,
        prepQuestions: [],
        messages: dummy4,
        round: 1,
        companyProfile,
      });
      addJob(persona, closing.reply);
    }
  }

  // 4. ByteDance 2-round judge showcase messages so clicking "重听" works 100% offline on GitHub Pages
  const showcase = buildJudgeShowcaseState();
  for (const msg of showcase.interviewMessages) {
    if (msg.role === "interviewer") {
      addJob(showcase.persona, msg.content);
    }
  }

  // Clean up any stale files not in current job set
  const wantedFiles = new Set(jobs.map((j) => j.fileName));
  for (const existing of fs.readdirSync(OUT_DIR)) {
    if (!wantedFiles.has(existing)) {
      fs.rmSync(path.join(OUT_DIR, existing), { force: true });
    }
  }

  console.log(`Ensuring ${jobs.length} company-aligned natural MP3 assets...`);
  const manifest: Record<string, string> = {};

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    const fullPath = path.join(OUT_DIR, job.fileName);
    if (fs.existsSync(fullPath) && fs.statSync(fullPath).size > 5000) {
      manifest[job.key] = `/audio/pregen/${job.fileName}`;
      console.log(`[${i + 1}/${jobs.length}] Reused ${job.fileName}`);
      continue;
    }

    const buffer = await synthesizeNaturalSpeech(job.role, job.text);
    fs.writeFileSync(fullPath, buffer);
    manifest[job.key] = `/audio/pregen/${job.fileName}`;
    console.log(
      `[${i + 1}/${jobs.length}] Synthesized ${job.fileName} (${Math.round(buffer.length / 1024)} KB)`
    );
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), "utf-8");
  console.log(
    `Done! Manifest written to ${MANIFEST_PATH} with ${Object.keys(manifest).length} entries.`
  );
}

main().catch((err) => {
  console.error("Failed to pregen natural audio:", err);
  process.exit(1);
});

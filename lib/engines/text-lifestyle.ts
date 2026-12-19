import { roundTo } from "@/lib/utils/format";

export function analyzeText(text: string) {
  const charsWithSpaces = text.length;
  const charsNoSpaces = text.replace(/\s/g, "").length;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0) : [];
  const sentenceCount = sentences.length;
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0) : [];
  const lines = text ? text.split(/\r?\n/).length : 0;
  const readingMinutes = roundTo(wordCount / 200, 1);
  const speakingMinutes = roundTo(wordCount / 130, 1);

  return {
    charsWithSpaces,
    charsNoSpaces,
    wordCount,
    sentenceCount,
    paragraphCount: paragraphs.length,
    lineCount: lines,
    readingMinutes,
    speakingMinutes,
    avgWordLength:
      wordCount > 0
        ? roundTo(
            words.reduce((s, w) => s + w.replace(/[^a-zA-Z0-9]/g, "").length, 0) / wordCount,
            1
          )
        : 0,
  };
}

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length <= 3) return clean.length ? 1 : 0;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

export function analyzeReadability(text: string) {
  const stats = analyzeText(text);
  const words = text.trim() ? text.trim().split(/\s+/).filter(Boolean) : [];
  const syllables = words.reduce((s, w) => s + countSyllables(w), 0);
  const sentences = Math.max(1, stats.sentenceCount);
  const fleschEase =
    words.length > 0
      ? roundTo(206.835 - 1.015 * (words.length / sentences) - 84.6 * (syllables / words.length), 1)
      : 0;
  const gradeLevel =
    words.length > 0
      ? roundTo(0.39 * (words.length / sentences) + 11.8 * (syllables / words.length) - 15.59, 1)
      : 0;

  let label = "Not enough text";
  if (words.length >= 5) {
    if (fleschEase >= 80) label = "Easy to read";
    else if (fleschEase >= 60) label = "Plain / standard";
    else if (fleschEase >= 40) label = "Moderately complex";
    else label = "Dense / academic";
  }

  const tips: string[] = [];
  if (/\s{2,}/.test(text)) tips.push("Contains repeated spaces that can be trimmed.");
  if (/\b(\w+)\s+\1\b/i.test(text)) tips.push("Possible repeated word detected (e.g., 'the the').");
  if (stats.wordCount > 0 && stats.wordCount / sentences > 28) {
    tips.push("Average sentence length is above 28 words. Consider splitting long sentences.");
  }
  if (/^[a-z]/.test(text.trim())) tips.push("Text starts with a lowercase letter.");
  if (words.length > 5 && !/[.!?]$/.test(text.trim()))
    tips.push("Consider ending with proper punctuation.");

  return { ...stats, syllables, fleschEase, gradeLevel: Math.max(0, gradeLevel), label, tips };
}

export function convertTextCase(text: string, mode: string): string {
  switch (mode) {
    case "upper":
      return text.toUpperCase();
    case "lower":
      return text.toLowerCase();
    case "title":
      return text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
    case "sentence":
      return text.toLowerCase().replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (c) => c.toUpperCase());
    case "camel": {
      const words = text
        .trim()
        .split(/[\s_-]+/)
        .filter(Boolean);
      return words
        .map((w, i) =>
          i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
        .join("");
    }
    case "pascal":
      return text
        .trim()
        .split(/[\s_-]+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join("");
    case "snake":
      return text
        .trim()
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/[\s-]+/g, "_")
        .toLowerCase();
    case "kebab":
      return text
        .trim()
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/[\s_]+/g, "-")
        .toLowerCase();
    case "toggle":
      return text
        .split("")
        .map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))
        .join("");
    default:
      return text;
  }
}

export function removeDuplicateLines(
  text: string,
  caseSensitive = false,
  trimLines = true
): { output: string; removedCount: number } {
  const lines = text.split(/\r?\n/);
  const seen = new Set<string>();
  const kept: string[] = [];
  let removed = 0;
  for (const line of lines) {
    const cleaned = trimLines ? line.trim() : line;
    const key = caseSensitive ? cleaned : cleaned.toLowerCase();
    if (seen.has(key)) {
      removed++;
    } else {
      seen.add(key);
      kept.push(cleaned);
    }
  }
  return { output: kept.join("\n"), removedCount: removed };
}

/**
 * Strips angle-bracketed markup using a linear depth-tracking scanner
 * (avoids incomplete single-pass regex sanitization for nested tags like <scr<script>ipt>).
 */
export function stripHtmlTags(input: string): string {
  let out = "";
  let depth = 0;
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i]!;
    if (depth > 0) {
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === "<") {
        depth += 1;
      } else if (ch === ">") {
        depth -= 1;
      }
      continue;
    }
    if (ch === "<") {
      depth = 1;
      quote = null;
      continue;
    }
    out += ch;
  }
  return out;
}

export function calculateBmi(weightKg: number, heightCm: number) {
  if (weightKg <= 0 || heightCm <= 0) return null;
  const hM = heightCm / 100;
  const bmi = roundTo(weightKg / (hM * hM), 1);
  let category = "Normal weight";
  if (bmi < 18.5) category = "Underweight";
  else if (bmi < 25) category = "Normal weight";
  else if (bmi < 30) category = "Overweight";
  else category = "Obese range";
  const healthyMinKg = roundTo(18.5 * hM * hM, 1);
  const healthyMaxKg = roundTo(24.9 * hM * hM, 1);
  return { bmi, category, healthyMinKg, healthyMaxKg };
}

export function calculateCalories(
  age: number,
  sex: "male" | "female",
  weightKg: number,
  heightCm: number,
  activityMultiplier: number
) {
  if (age <= 0 || weightKg <= 0 || heightCm <= 0 || activityMultiplier <= 0) return null;
  // Mifflin-St Jeor equation
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
  const maintenance = Math.round(bmr * activityMultiplier);
  return {
    bmr: Math.round(bmr),
    maintenance,
    mildLoss: Math.max(1200, maintenance - 250),
    moderateLoss: Math.max(1200, maintenance - 500),
    mildGain: maintenance + 250,
  };
}

export function calculateWaterIntake(weightKg: number, exerciseMinutes = 0, warmClimate = false) {
  if (weightKg <= 0) return null;
  let litres = weightKg * 0.033;
  litres += (Math.max(0, exerciseMinutes) / 30) * 0.35;
  if (warmClimate) litres += 0.4;
  return {
    litres: roundTo(litres, 2),
    glasses250ml: Math.round((litres * 1000) / 250),
  };
}

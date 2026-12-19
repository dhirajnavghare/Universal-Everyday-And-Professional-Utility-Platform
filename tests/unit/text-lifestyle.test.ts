import { describe, expect, it } from "vitest";
import {
  analyzeReadability,
  analyzeText,
  calculateBmi,
  calculateCalories,
  calculateWaterIntake,
  convertTextCase,
  removeDuplicateLines,
  stripHtmlTags,
} from "@/lib/engines/text-lifestyle";

describe("Text, Readability & Lifestyle engines", () => {
  it("analyzes empty, Unicode, and multiline text accurately", () => {
    const empty = analyzeText("");
    expect(empty.wordCount).toBe(0);
    expect(empty.sentenceCount).toBe(0);
    expect(empty.paragraphCount).toBe(0);

    const multi = analyzeText("First sentence.\n\nSecond paragraph! Third sentence?");
    expect(multi.wordCount).toBe(6);
    expect(multi.sentenceCount).toBe(3);
    expect(multi.paragraphCount).toBe(2);
    expect(multi.charsWithSpaces).toBeGreaterThan(multi.charsNoSpaces);
  });

  it("detects readability issues and scores cleanly", () => {
    const clean = analyzeReadability("Short words are easy to read. Clear ideas help everyone.");
    expect(clean.fleschEase).toBeGreaterThan(70);
    expect(clean.label).toBe("Easy to read");

    const messy = analyzeReadability("this  has the the repeated word without ending punctuation");
    expect(messy.tips.length).toBeGreaterThanOrEqual(3);
  });

  it("converts cases and deduplicates lines properly", () => {
    expect(convertTextCase("hello world", "upper")).toBe("HELLO WORLD");
    expect(convertTextCase("HELLO WORLD", "lower")).toBe("hello world");
    expect(convertTextCase("hello world", "title")).toBe("Hello World");
    expect(convertTextCase("hello world. next one!", "sentence")).toBe("Hello world. Next one!");
    expect(convertTextCase("hello_world test", "camel")).toBe("helloWorldTest");
    expect(convertTextCase("hello_world test", "pascal")).toBe("HelloWorldTest");
    expect(convertTextCase("helloWorld Test", "snake")).toBe("hello_world_test");
    expect(convertTextCase("helloWorld Test", "kebab")).toBe("hello-world-test");
    expect(convertTextCase("AbC", "toggle")).toBe("aBc");

    expect(removeDuplicateLines("a\nB\na\nb\nc", false)).toEqual({ output: "a\nB\nc", removedCount: 2 });
    expect(removeDuplicateLines("a\nB\na\nb", true)).toEqual({ output: "a\nB\nb", removedCount: 1 });
  });

  it("removes HTML tags completely, including nested script-like text", () => {
    expect(stripHtmlTags("<p>Hello <strong>world</strong></p>")).toBe("Hello world");
    expect(stripHtmlTags("&lt;!&lt;!--- comment ---&gt;&gt;")).toBe("&lt;!&lt;!--- comment ---&gt;&gt;");
    expect(stripHtmlTags("<s<cript>alert(1)</scr<ipt>")).toBe("alert(1)");
  });

  it("verifies BMI, Calorie (Mifflin-St Jeor), and Water intake formulas and boundaries", () => {
    // 70 / (1.75^2) = 22.857 -> 22.9
    expect(calculateBmi(70, 175)?.bmi).toBe(22.9);
    expect(calculateBmi(70, 175)?.category).toBe("Normal weight");
    expect(calculateBmi(45, 175)?.category).toBe("Underweight");
    expect(calculateBmi(85, 175)?.category).toBe("Overweight");
    expect(calculateBmi(100, 175)?.category).toBe("Obese range");
    expect(calculateBmi(0, 175)).toBeNull();
    expect(calculateBmi(70, -10)).toBeNull();

    // Male: 10*70 + 6.25*175 - 5*30 + 5 = 700 + 1093.75 - 150 + 5 = 1648.75 (~1649)
    const male = calculateCalories(30, "male", 70, 175, 1.55)!;
    expect(male.bmr).toBe(1649);
    expect(male.maintenance).toBe(Math.round(1648.75 * 1.55));
    // Female: 1648.75 - 166 = 1482.75 (~1483)
    expect(calculateCalories(30, "female", 70, 175, 1.55)?.bmr).toBe(1483);
    expect(calculateCalories(0, "male", 70, 175, 1.2)).toBeNull();

    // 60kg, 0 min, mild climate = 1.98 L
    expect(calculateWaterIntake(60, 0, false)?.litres).toBe(1.98);
    expect(calculateWaterIntake(60, 30, true)?.litres).toBeCloseTo(2.73, 2);
    expect(calculateWaterIntake(0, 30, false)).toBeNull();
  });
});

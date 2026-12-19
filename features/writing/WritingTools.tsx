"use client";

import { useMemo, useState } from "react";
import { analyzeReadability } from "@/lib/engines/text-lifestyle";
import { downloadTextFile } from "@/lib/utils/format";
import {
  CopyButton,
  DownloadButton,
  PrintButton,
  ResultStat,
} from "@/components/tools/ActionButtons";

interface TemplateDef {
  title: string;
  body: string;
}

const TEMPLATE_PACKS: Record<string, TemplateDef[]> = {
  "meeting-agenda": [
    {
      title: "Team Sync Agenda",
      body: "Meeting Title: Weekly Team Sync\nDate / Time: [Date] · [Time & Time Zone]\nAttendees: [Names]\nDuration: 45 minutes\n\n1. Quick Check-in & Wins (5 min)\n2. Progress vs. Goals (15 min)\n3. Blockers & Decisions Needed (15 min)\n4. Action Items & Owners (5 min)\n5. Next Meeting Date (5 min)",
    },
    {
      title: "Project Kickoff Agenda",
      body: "Meeting Title: [Project Name] Kickoff\nGoal: Align on scope, milestones, roles, and communication.\n\n1. Context & Objectives (10 min)\n2. Scope & Out-of-Scope (15 min)\n3. Key Milestones & Deadlines (10 min)\n4. Roles & Responsibilities (10 min)\n5. Risks & Next Steps (15 min)",
    },
  ],
  "meeting-minutes": [
    {
      title: "Standard Minutes of Meeting (MoM)",
      body: "Meeting: [Title]\nDate: [YYYY-MM-DD]\nFacilitator: [Name]\nAttendees: [Names]\nAbsentees: [Names]\n\nKey Discussion Points:\n- [Point 1]\n- [Point 2]\n\nDecisions Made:\n- [Decision 1]\n\nAction Items:\n1. [Task] — Owner: [Name] — Due: [Date]\n2. [Task] — Owner: [Name] — Due: [Date]\n\nNext Meeting: [Date & Time]",
    },
  ],
  "professional-email": [
    {
      title: "Polite Follow-Up Email",
      body: "Subject: Following up on [Topic]\n\nHi [Name],\n\nI hope your week is going well. I am writing to kindly follow up on [topic/proposal/document] sent on [date].\n\nPlease let me know if you need any additional information or would like to discuss this on a quick call.\n\nBest regards,\n[Your Name]\n[Your Title]",
    },
    {
      title: "Status Update Email",
      body: "Subject: Project Update — [Project Name] ([Date])\n\nHi Team,\n\nHere is a brief update on [Project Name]:\n\nCompleted:\n- [Milestone 1]\n\nIn Progress:\n- [Milestone 2]\n\nBlockers / Help Needed:\n- [None / Describe blocker]\n\nNext Update: [Date]\n\nRegards,\n[Your Name]",
    },
  ],
  "leave-application": [
    {
      title: "Casual / Planned Leave Request",
      body: "Subject: Leave Request — [Start Date] to [End Date]\n\nDear [Manager Name],\n\nI would like to request planned leave from [Start Date] to [End Date] ([X] working days) due to [personal reasons / family commitment]. I will return to work on [Return Date].\n\nBefore leaving, I will complete [key tasks] and hand over urgent items to [Colleague Name]. I can be reached briefly for emergencies at [Phone].\n\nThank you for your understanding.\n\nSincerely,\n[Your Name]",
    },
    {
      title: "Sick Leave Notice",
      body: "Subject: Sick Leave Today — [Date]\n\nDear [Manager Name],\n\nI am unwell today ([optional brief note]) and will need to take sick leave on [Date]. I expect to resume work on [Date], and will update you if that changes.\n\nThank you,\n[Your Name]",
    },
  ],
  "formal-letter": [
    {
      title: "General Formal Request Letter",
      body: "[Your Name]\n[Your Address]\n[City, PIN/ZIP]\n[Email / Phone]\n\nDate: [YYYY-MM-DD]\n\nTo,\n[Recipient Name / Designation]\n[Organization Name]\n[Address]\n\nSubject: [Clear Subject Line]\n\nRespected Sir/Madam,\n\nI am writing to formally request [describe request clearly with reference numbers if applicable].\n\n[Second short paragraph providing supporting dates or details.]\n\nI would appreciate your prompt consideration and look forward to your response.\n\nYours sincerely,\n[Your Name]",
    },
  ],
  "meeting-summary": [
    {
      title: "Executive Meeting Recap",
      body: "Subject: Recap — [Meeting Name] ([Date])\n\nHi everyone,\n\nThanks for joining today. Here is a quick summary:\n\nSummary:\n[2–3 sentence overview]\n\nDecisions:\n- [Decision 1]\n\nNext Steps:\n- [Owner]: [Action] by [Date]\n\nPlease reply if I missed anything.\n\nBest,\n[Your Name]",
    },
  ],
  "thank-you": [
    {
      title: "Post-Interview Thank You",
      body: "Subject: Thank you — [Job Title] Interview\n\nDear [Interviewer Name],\n\nThank you for taking the time to speak with me today about the [Job Title] role at [Company]. I enjoyed learning about [specific project or team detail] and am excited about the opportunity to contribute my experience in [key skill].\n\nPlease let me know if I can share any further details.\n\nWarm regards,\n[Your Name]",
    },
    {
      title: "Client / Colleague Appreciation",
      body: "Hi [Name],\n\nI just wanted to send a quick note to thank you for your help with [project/task]. Your [specific contribution] made a real difference to the outcome.\n\nI truly appreciate working with you.\n\nBest,\n[Your Name]",
    },
  ],
  resume: [
    {
      title: "Simple Plain-Text Resume Template",
      body: "YOUR FULL NAME\nCity, Country | Email | Phone | LinkedIn/Portfolio URL\n\nPROFESSIONAL SUMMARY\n[2–3 concise sentences highlighting your role, years of experience, core strengths, and impact.]\n\nEXPERIENCE\nJob Title — Company Name | City | MMM YYYY – Present\n- Delivered [outcome] by [action], improving [metric] by [X%].\n- Led [initiative/team/tool] across [scope].\n\nPrevious Title — Company Name | City | MMM YYYY – MMM YYYY\n- Built/managed [deliverable] supporting [impact].\n\nEDUCATION\nDegree Name — Institution Name | YYYY – YYYY\nRelevant honors / coursework (optional)\n\nSKILLS\nTechnical / Core: [Skill 1], [Skill 2], [Skill 3]\nTools / Languages: [Tool 1], [Tool 2]",
    },
  ],
  "cover-letter": [
    {
      title: "Standard Cover Letter",
      body: "Dear [Hiring Manager Name / Hiring Team],\n\nI am excited to apply for the [Job Title] position at [Company Name]. With [X years] of experience in [field/domain], I have consistently delivered [key achievement relevant to the role].\n\nIn my recent role at [Current/Previous Company], I [specific accomplishment with measurable outcome]. I admire [Company Name]'s work in [specific area] and would love to bring my strengths in [Skill 1] and [Skill 2] to your team.\n\nThank you for your time and consideration. I look forward to the opportunity to discuss how I can contribute.\n\nSincerely,\n[Your Name]\n[Email] | [Phone]",
    },
  ],
  bio: [
    {
      title: "Short & Medium Professional Bio",
      body: "SHORT BIO (2 sentences):\n[Your Name] is a [role/profession] specializing in [area of expertise]. They help [audience] achieve [outcome] through [approach/work].\n\nMEDIUM BIO (LinkedIn / Speaker):\n[Your Name] is a [role] with [X+] years of experience in [industry]. Previously at [Company/Institution], they worked on [highlight]. Currently focused on [current focus], [Your Name] enjoys [teaching/building/writing about topic]. Outside of work, [optional personal touch].",
    },
  ],
  communication: [
    {
      title: "Polite Decline",
      body: "Hi [Name],\n\nThank you for thinking of me for [request/event]. Unfortunately, I won't be able to take this on due to current commitments. I wish you the very best with it and hope we can collaborate in the future.\n\nWarm regards,\n[Your Name]",
    },
    {
      title: "Gentle Reminder",
      body: "Hi [Name],\n\nJust sending a friendly reminder about [item/deadline] due on [date]. Please let me know if you have any questions or need more time.\n\nThanks,\n[Your Name]",
    },
  ],
  "lesson-plan": [
    {
      title: "Structured Lesson Plan",
      body: "LESSON PLAN\nSubject: [Subject] | Grade/Class: [Grade] | Duration: [45 min]\nTopic: [Lesson Title]\n\n1. Learning Objectives:\n- Students will be able to [objective 1].\n- Students will be able to [objective 2].\n\n2. Materials Needed:\n- [Textbook, board, slides, worksheet]\n\n3. Warm-Up / Hook (5 min):\n- [Opening question or activity]\n\n4. Direct Instruction (15 min):\n- [Key concepts explained]\n\n5. Guided Practice (15 min):\n- [Group or paired exercise]\n\n6. Assessment / Exit Ticket (10 min):\n- [Quick check for understanding]\n\n7. Homework / Extension:\n- [Assignment details]",
    },
  ],
  worksheet: [
    {
      title: "Classroom Practice Worksheet",
      body: "WORKSHEET: [Topic Name]\nName: ______________________    Date: ____________    Class: ________\n\nInstructions: Read each question carefully and show your work.\n\nSection A — Short Questions\n1. [Question 1]\n\n2. [Question 2]\n\n3. [Question 3]\n\nSection B — Applied Problem\n4. [Multi-step problem]\n\n--- ANSWER KEY (Remove before printing for students) ---\n1. [Answer]\n2. [Answer]\n3. [Answer]\n4. [Answer]",
    },
  ],
  "question-paper": [
    {
      title: "Standard Exam Question Paper",
      body: "[SCHOOL / INSTITUTION NAME]\n[EXAM NAME] — [SUBJECT]\nClass/Grade: [Grade]    Time Allowed: [2 Hours]    Max Marks: [50]\n\nGeneral Instructions:\n- All questions are compulsory unless stated otherwise.\n- Write neatly and number your answers clearly.\n\nSECTION A — Multiple Choice (10 × 1 = 10 marks)\n1. [Question text]  (a) ...  (b) ...  (c) ...  (d) ...\n\nSECTION B — Short Answers (5 × 4 = 20 marks)\n2. [Question text]\n\nSECTION C — Long Answers (2 × 10 = 20 marks)\n3. [Question text]",
    },
  ],
};

export function TemplateGeneratorTool({ pack = "professional-email" }: { pack?: string }) {
  const templates = TEMPLATE_PACKS[pack] ?? TEMPLATE_PACKS["professional-email"]!;
  const [idx, setIdx] = useState(0);
  const [content, setContent] = useState(templates[0]?.body ?? "");

  return (
    <div className="space-y-4">
      {templates.length > 1 && (
        <div className="no-print flex flex-wrap gap-2">
          {templates.map((t, i) => (
            <button
              key={t.title}
              type="button"
              onClick={() => {
                setIdx(i);
                setContent(t.body);
              }}
              className={idx === i ? "gk-btn-primary text-sm" : "gk-btn-secondary text-sm"}
            >
              {t.title}
            </button>
          ))}
        </div>
      )}
      <label className="gk-label" htmlFor="tpl-content">
        Customize template (edit brackets directly)
      </label>
      <textarea
        id="tpl-content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={16}
        className="w-full font-mono text-sm leading-relaxed"
      />
      <div className="no-print flex flex-wrap gap-2">
        <CopyButton text={content} label="Copy template" />
        <DownloadButton
          label="Download .txt"
          onClick={() => downloadTextFile(`${pack}-template.txt`, content)}
        />
        <PrintButton />
      </div>
    </div>
  );
}

export function ReadabilityCheckerTool() {
  const [text, setText] = useState(
    "Clear writing helps every reader understand your message quickly. Use short sentences, familiar words, and active verbs whenever you can."
  );
  const res = useMemo(() => analyzeReadability(text), [text]);

  return (
    <div className="space-y-5">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        className="w-full text-base"
        placeholder="Paste text to check readability…"
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <ResultStat
          label="Flesch Reading Ease"
          value={String(res.fleschEase)}
          sub={res.label}
          highlight
        />
        <ResultStat label="Approx. Grade Level" value={String(res.gradeLevel)} />
        <ResultStat label="Words / Sentences" value={`${res.wordCount} / ${res.sentenceCount}`} />
        <ResultStat label="Avg Word Length" value={`${res.avgWordLength} chars`} />
      </div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
        <p className="text-sm font-bold text-[var(--fg)] mb-2">Rule-based suggestions</p>
        {res.tips.length === 0 ? (
          <p className="text-sm text-emerald-800">
            Looks clean! No common formatting or sentence-length issues detected.
          </p>
        ) : (
          <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--fg-muted)]">
            {res.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { downloadTextFile, localTodayISO } from "@/lib/utils/format";
import { setHandoffText } from "@/lib/utils/handoff";
import {
  CopyButton,
  DownloadButton,
  PrintButton,
  ResetButton,
} from "@/components/tools/ActionButtons";

interface TemplateDef {
  id: string;
  group: string;
  title: string;
  body: string;
}

const TEMPLATES: TemplateDef[] = [
  {
    id: "professional-email-followup",
    group: "Email",
    title: "Polite Follow-Up Email",
    body: "Subject: Following up on [Topic]\n\nHi [Recipient],\n\nI hope your week is going well. I am writing to kindly follow up on [Topic] shared on [Date].\n\nPlease let me know if you need any additional information or would like to discuss this on a quick call.\n\nBest regards,\n[Your Name]\n[Role]",
  },
  {
    id: "professional-email-status",
    group: "Email",
    title: "Project Status Update",
    body: "Subject: Update — [Topic] ([Date])\n\nHi [Recipient],\n\nHere is a brief update on [Topic]:\n\nCompleted:\n- [Key milestone]\n\nIn Progress:\n- [Current work]\n\nBlockers / Help Needed:\n- None\n\nRegards,\n[Your Name]",
  },
  {
    id: "leave-casual",
    group: "HR / Leave",
    title: "Planned Leave Request",
    body: "Subject: Leave Request — [Topic]\n\nDear [Recipient],\n\nI would like to request planned leave starting [Date] for [Topic]. Before leaving, I will complete urgent tasks and hand over open items.\n\nThank you for your understanding.\n\nSincerely,\n[Your Name]\n[Role]",
  },
  {
    id: "leave-sick",
    group: "HR / Leave",
    title: "Sick Leave Notice",
    body: "Subject: Sick Leave — [Date]\n\nDear [Recipient],\n\nI am unwell today ([Date]) and will need to take sick leave. I will update you once I am ready to resume work.\n\nThank you,\n[Your Name]",
  },
  {
    id: "meeting-agenda",
    group: "Meetings",
    title: "Meeting Agenda",
    body: "Meeting: [Topic]\nDate: [Date] · Organizer: [Your Name]\nAttendees: [Recipient]\n\n1. Check-in & Goals (5 min)\n2. Progress Review (15 min)\n3. Blockers & Decisions (15 min)\n4. Action Items & Owners (5 min)",
  },
  {
    id: "meeting-minutes",
    group: "Meetings",
    title: "Minutes / Summary",
    body: "Meeting Summary: [Topic]\nDate: [Date] · Prepared by: [Your Name]\nAttendees: [Recipient]\n\nKey Discussion Points:\n- \n\nDecisions Made:\n- \n\nAction Items:\n1. Task — Owner — Due [Date]",
  },
  {
    id: "thank-you-interview",
    group: "Communication",
    title: "Post-Interview Thank You",
    body: "Subject: Thank you — [Role] Interview\n\nDear [Recipient],\n\nThank you for speaking with me on [Date] about the [Role] position at [Organization]. I enjoyed learning about [Topic] and look forward to next steps.\n\nWarm regards,\n[Your Name]",
  },
  {
    id: "polite-decline",
    group: "Communication",
    title: "Polite Decline",
    body: "Hi [Recipient],\n\nThank you for thinking of me for [Topic]. Unfortunately, I will not be able to take this on due to current commitments. Wishing you the best with it.\n\nWarm regards,\n[Your Name]",
  },
  {
    id: "cover-letter",
    group: "Career",
    title: "Cover Letter",
    body: "Dear [Recipient],\n\nI am excited to apply for the [Role] position at [Organization]. With relevant experience in [Topic], I focus on delivering reliable, measurable outcomes.\n\nThank you for your time and consideration.\n\nSincerely,\n[Your Name]",
  },
  {
    id: "bio",
    group: "Career",
    title: "Short Professional Bio",
    body: "[Your Name] is a [Role] at [Organization] focusing on [Topic]. They work on practical, high-impact projects that help teams and users solve everyday challenges.",
  },
  {
    id: "resume",
    group: "Career",
    title: "Plain-Text Resume Starter",
    body: "[Your Name]\n[Role] · [Organization]\n\nSUMMARY\nResults-oriented [Role] experienced in [Topic].\n\nEXPERIENCE\n[Role] — [Organization] | [Date]\n- Delivered key improvements across [Topic].\n\nEDUCATION & SKILLS\n- Add degree, certifications, and core tools here.",
  },
  {
    id: "lesson-plan",
    group: "Education",
    title: "Lesson Plan",
    body: "LESSON PLAN — [Topic]\nInstructor: [Your Name] · Institution: [Organization] · Date: [Date]\n\n1. Objectives\n2. Materials Needed\n3. Warm-Up (5 min)\n4. Core Concept (15 min)\n5. Guided Practice (15 min)\n6. Exit Check (10 min)",
  },
  {
    id: "question-paper",
    group: "Education",
    title: "Exam Question Paper Header",
    body: "[Organization]\nExam: [Topic] · Date: [Date] · Class: [Recipient]\nTime Allowed: 2 Hours · Max Marks: 50\n\nSection A — Short Questions\n1. \n\nSection B — Long Questions\n2. ",
  },
];

function applyFields(
  body: string,
  fields: {
    name: string;
    recipient: string;
    role: string;
    organization: string;
    topic: string;
    date: string;
  }
): string {
  return body
    .replaceAll("[Your Name]", fields.name || "[Your Name]")
    .replaceAll("[Recipient]", fields.recipient || "[Recipient]")
    .replaceAll("[Role]", fields.role || "[Role]")
    .replaceAll("[Organization]", fields.organization || "[Organization]")
    .replaceAll("[Topic]", fields.topic || "[Topic]")
    .replaceAll("[Date]", fields.date || "[Date]");
}

export function TemplateGeneratorTool() {
  const [selectedId, setSelectedId] = useState(TEMPLATES[0]!.id);
  const [fields, setFields] = useState({
    name: "",
    recipient: "",
    role: "",
    organization: "",
    topic: "",
    date: localTodayISO(),
  });
  const [manualOverride, setManualOverride] = useState<string | null>(null);

  const active = TEMPLATES.find((t) => t.id === selectedId) ?? TEMPLATES[0]!;
  const filled = useMemo(() => applyFields(active.body, fields), [active.body, fields]);
  const output = manualOverride ?? filled;

  const setField = (key: keyof typeof fields, val: string) => {
    setManualOverride(null);
    setFields((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="space-y-5">
      <div className="no-print grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="gk-label" htmlFor="tpl-select">
            Template
          </label>
          <select
            id="tpl-select"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setManualOverride(null);
            }}
            className="w-full"
          >
            {TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.group} — {t.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="gk-label" htmlFor="tpl-name">
            Your Name
          </label>
          <input
            id="tpl-name"
            type="text"
            placeholder="e.g. Asha Kulkarni"
            value={fields.name}
            onChange={(e) => setField("name", e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="tpl-recip">
            Recipient / Class
          </label>
          <input
            id="tpl-recip"
            type="text"
            placeholder="e.g. Hiring Manager"
            value={fields.recipient}
            onChange={(e) => setField("recipient", e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="tpl-date">
            Date
          </label>
          <input
            id="tpl-date"
            type="date"
            value={fields.date}
            onChange={(e) => setField("date", e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="tpl-role">
            Role / Title
          </label>
          <input
            id="tpl-role"
            type="text"
            placeholder="e.g. Software Engineer"
            value={fields.role}
            onChange={(e) => setField("role", e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="tpl-org">
            Organization / School
          </label>
          <input
            id="tpl-org"
            type="text"
            placeholder="e.g. Acme Pvt Ltd"
            value={fields.organization}
            onChange={(e) => setField("organization", e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="tpl-topic">
            Subject / Topic
          </label>
          <input
            id="tpl-topic"
            type="text"
            placeholder="e.g. Q1 Roadmap Review"
            value={fields.topic}
            onChange={(e) => setField("topic", e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      <div>
        <label className="gk-label" htmlFor="tpl-content">
          Ready-to-use output (live-filled — edit freely before copying)
        </label>
        <textarea
          id="tpl-content"
          value={output}
          onChange={(e) => setManualOverride(e.target.value)}
          rows={14}
          className="w-full font-mono text-sm leading-relaxed"
        />
      </div>

      <div className="no-print flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy template" />
        <DownloadButton
          label="Download .txt"
          onClick={() => downloadTextFile(`${active.id}.txt`, output)}
        />
        <PrintButton />
        <ResetButton
          label="Clear fields"
          onClick={() => {
            setManualOverride(null);
            setFields({
              name: "",
              recipient: "",
              role: "",
              organization: "",
              topic: "",
              date: localTodayISO(),
            });
          }}
        />
      </div>

      <div className="no-print flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4 text-xs text-[var(--fg-subtle)]">
        <span className="font-semibold">Continue with this text:</span>
        <Link
          href="/tools/word-counter"
          onClick={() => setHandoffText(output)}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-white px-3 py-1 font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          Word Counter <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
        <Link
          href="/tools/text-cleanup"
          onClick={() => setHandoffText(output)}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-white px-3 py-1 font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          Text Cleanup <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

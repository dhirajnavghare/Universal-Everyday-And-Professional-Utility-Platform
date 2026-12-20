# Free Utility Tools — Test Coverage Matrix

Generated automatically from `lib/tools/definitions/*.ts` via `npm run test:matrix`.

**Total registered tools:** 85

- **Integration coverage:** Every registered tool is validated by `tests/integration/registry-search.test.ts` (unique slug, valid category, existing related slugs, valid `componentKey` in `ToolRenderer.tsx`, SEO route generation).
- **Unit coverage:** Mapped to pure calculation/engine tests or interactive UI state tests.
- **Component / E2E / A11y / Security:** Marked `Covered` when directly exercised in dedicated suites, `Shared Shell` when covered via shared `ToolShell` / `ToolRenderer` / responsive layout tests.

| # | Tool ID (slug) | Feature Name | Category | Component Key | Unit Test | Component Test | Integration | E2E | A11y | Security | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `hourly-rate-calculator` | Hourly Rate Calculator | `business` | `hourly-rate` | `tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 2 | `freelance-project-estimator` | Project & Budget Estimator | `business` | `line-item-estimator` | `tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 3 | `payment-due-date-calculator` | Payment Due Date Calculator | `business` | `payment-due-date` | `tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 4 | `json-formatter` | JSON Formatter & Validator | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Direct | Covered | Direct | axe-core | Direct | Active |
| 5 | `xml-formatter` | XML Formatter & Validator | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 6 | `yaml-formatter` | YAML Formatter & Validator | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 7 | `html-formatter` | HTML Formatter | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 8 | `css-formatter` | CSS Formatter | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 9 | `javascript-formatter` | JavaScript Formatter | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 10 | `sql-formatter` | SQL Formatter | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 11 | `markdown-editor` | Markdown Editor & Preview | `developer` | `markdown-editor` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 12 | `base64-encoder-decoder` | Base64 Encoder & Decoder | `developer` | `encoder-decoder` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 13 | `url-encoder-decoder` | URL Encoder & Decoder | `developer` | `encoder-decoder` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 14 | `uuid-generator` | UUID Generator | `developer` | `uuid-generator` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 15 | `hash-generator` | Hash Generator | `developer` | `hash-generator` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 16 | `regex-tester` | Regex Tester | `developer` | `regex-tester` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 17 | `cron-expression-builder` | Cron Expression Builder | `developer` | `cron-builder` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 18 | `unix-timestamp-converter` | Unix Timestamp Converter | `developer` | `unix-timestamp` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 19 | `color-picker` | Color Picker & Converter | `developer` | `color-tool` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 20 | `qr-code-generator` | QR Code Generator | `developer` | `qr-generator` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | axe-core | CSP/Headers | Active |
| 21 | `csv-to-json-converter` | CSV ↔ JSON Converter | `developer` | `csv-json-tool` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 22 | `text-diff-tool` | Text Comparison / Diff Tool | `developer` | `text-diff` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 23 | `pdf-merge` | PDF Merge | `documents` | `pdf-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Direct | Covered | Direct | axe-core | Direct | Active |
| 24 | `pdf-split` | PDF Split | `documents` | `pdf-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 25 | `pdf-compressor` | PDF Compression | `documents` | `pdf-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 26 | `pdf-page-extractor` | PDF Page Extraction | `documents` | `pdf-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Direct | Shared Shell | Direct | Active |
| 27 | `pdf-rotator` | PDF Rotation | `documents` | `pdf-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 28 | `image-to-pdf` | Image to PDF | `documents` | `pdf-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 29 | `pdf-to-image` | PDF to Image | `documents` | `pdf-to-image` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Direct | Shared Shell | Direct | Active |
| 30 | `image-compressor` | Image Compression | `documents` | `image-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 31 | `image-resizer` | Image Resize | `documents` | `image-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 32 | `image-cropper` | Image Crop | `documents` | `image-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 33 | `image-format-converter` | Image Format Conversion | `documents` | `image-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 34 | `word-counter` | Word & Character Counter | `documents` | `text-counter` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Direct | Covered | Direct | axe-core | CSP/Headers | Active |
| 35 | `duplicate-line-remover` | Duplicate Line Remover | `documents` | `text-transform` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 36 | `text-cleanup` | Text Cleanup | `documents` | `text-transform` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 37 | `text-case-converter` | Text Case Converter | `documents` | `text-transform` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 38 | `marks-calculator` | Marks & Subject Average Calculator | `education` | `marks-calculator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 39 | `grade-calculator` | Grade & Grading Scale Calculator | `education` | `grade-calculator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 40 | `gpa-calculator` | GPA Calculator | `education` | `gpa-calculator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 41 | `cgpa-calculator` | CGPA Calculator | `education` | `cgpa-calculator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 42 | `study-timetable` | Study & Class Timetable | `education` | `timetable-builder` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 43 | `scientific-calculator` | Scientific Calculator | `education` | `scientific-calculator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 44 | `age-calculator` | Age & Birthday Calculator | `everyday` | `age-calculator` | `tests/unit/everyday.test.ts` | Direct | Covered | Direct | axe-core | CSP/Headers | Active |
| 45 | `date-difference-calculator` | Date Difference Calculator | `everyday` | `date-difference` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 46 | `date-add-subtract-calculator` | Date Addition & Subtraction | `everyday` | `date-add-subtract` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 47 | `percentage-calculator` | Percentage Calculator | `everyday` | `percentage-calculator` | `tests/unit/everyday.test.ts` | Direct | Covered | Route/Shell | axe-core | CSP/Headers | Active |
| 48 | `ratio-proportion-calculator` | Ratio & Proportion Calculator | `everyday` | `ratio-calculator` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 49 | `discount-calculator` | Discount Calculator | `everyday` | `discount-calculator` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 50 | `simple-interest-calculator` | Simple Interest Calculator | `everyday` | `simple-interest` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 51 | `compound-interest-calculator` | Compound Interest Calculator | `everyday` | `compound-interest` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Direct | Shared Shell | CSP/Headers | Active |
| 52 | `unit-price-comparison` | Unit Price Comparison | `everyday` | `unit-price` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 53 | `bill-splitter` | Bill Splitter & Tip Calculator | `everyday` | `tip-bill-splitter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 54 | `time-duration-calculator` | Time Duration Calculator | `everyday` | `time-duration` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 55 | `countdown-calculator` | Countdown Calculator | `everyday` | `countdown-timer` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 56 | `stopwatch` | Stopwatch | `everyday` | `stopwatch` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 57 | `world-clock` | World Clock | `everyday` | `world-clock` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 58 | `timezone-converter` | Time-Zone Converter | `everyday` | `timezone-converter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 59 | `unit-converter` | Unit Converter | `everyday` | `unit-converter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 60 | `number-to-words-converter` | Number to Words Converter | `everyday` | `number-to-words` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 61 | `roman-numeral-converter` | Roman Numeral Converter | `everyday` | `roman-numeral` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 62 | `monthly-budget-planner` | Monthly & Household Budget Planner | `finance` | `budget-planner` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Direct | axe-core | CSP/Headers | Active |
| 63 | `expense-splitter` | Expense Splitter | `finance` | `expense-splitter` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 64 | `profit-margin-calculator` | Profit, Margin & Markup Calculator | `finance` | `margin-markup` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 65 | `break-even-calculator` | Break-Even Calculator | `finance` | `break-even` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 66 | `electricity-bill-estimator` | Electricity Bill Estimator | `finance` | `electricity-estimator` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 67 | `fuel-cost-calculator` | Fuel Cost Calculator | `finance` | `fuel-cost` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 68 | `checklists` | Checklists & Goal Lists | `lifestyle` | `checklist-planner` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 69 | `working-days-calculator` | Working & Business Days Calculator | `productivity` | `working-days` | `tests/unit/productivity.test.ts` | Direct | Covered | Direct | axe-core | CSP/Headers | Active |
| 70 | `working-hours-calculator` | Working Hours Calculator | `productivity` | `working-hours` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 71 | `timesheet-calculator` | Timesheet Calculator | `productivity` | `timesheet` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 72 | `overtime-calculator` | Overtime Calculator | `productivity` | `overtime-calculator` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 73 | `attendance-percentage-calculator` | Attendance Percentage Calculator | `productivity` | `attendance-calculator` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 74 | `leave-balance-calculator` | Leave Balance Calculator | `productivity` | `leave-balance` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 75 | `work-experience-calculator` | Work Experience Calculator | `productivity` | `work-experience` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 76 | `notice-period-calculator` | Notice Period Calculator | `productivity` | `notice-period` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 77 | `salary-increment-calculator` | Salary Increment Calculator | `productivity` | `salary-increment` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Direct | Shared Shell | CSP/Headers | Active |
| 78 | `salary-comparison-calculator` | Salary Comparison Calculator | `productivity` | `salary-comparison` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 79 | `meeting-timezone-planner` | Meeting Time-Zone Planner | `productivity` | `meeting-timezone` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 80 | `project-duration-calculator` | Project Duration Calculator | `productivity` | `project-duration` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 81 | `task-priority-matrix` | Task Priority Matrix | `productivity` | `priority-matrix` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 82 | `pomodoro-timer` | Pomodoro Timer | `productivity` | `pomodoro-timer` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 83 | `daily-planner` | Printable Planner (Daily / Weekly / Monthly) | `productivity` | `planner-tool` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 84 | `work-timeline-generator` | Work Timeline Generator | `productivity` | `timeline-generator` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 85 | `writing-templates` | Writing & Document Templates | `writing` | `template-generator` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |

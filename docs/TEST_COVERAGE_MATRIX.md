# Free Utility Tools — Test Coverage Matrix

Generated automatically from `lib/tools/definitions/*.ts` via `npm run test:matrix`.

**Total registered tools:** 144

- **Integration coverage:** Every registered tool is validated by `tests/integration/registry-search.test.ts` (unique slug, valid category, existing related slugs, valid `componentKey` in `ToolRenderer.tsx`, SEO route generation).
- **Unit coverage:** Mapped to pure calculation/engine tests or interactive UI state tests.
- **Component / E2E / A11y / Security:** Marked `Covered` when directly exercised in dedicated suites, `Shared Shell` when covered via shared `ToolShell` / `ToolRenderer` / responsive layout tests.

| # | Tool ID (slug) | Feature Name | Category | Component Key | Unit Test | Component Test | Integration | E2E | A11y | Security | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `profit-calculator` | Profit Calculator | `business` | `margin-markup` | `tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 2 | `pricing-calculator` | Pricing Calculator | `business` | `margin-markup` | `tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 3 | `inventory-worksheet` | Inventory Worksheet | `business` | `inventory-worksheet` | `tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 4 | `expense-tracker` | Expense Tracker | `business` | `expense-tracker` | `tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 5 | `cash-flow-planner` | Cash-Flow Planner | `business` | `cash-flow-planner` | `tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 6 | `hourly-rate-calculator` | Hourly Rate Calculator | `business` | `hourly-rate` | `tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 7 | `freelance-project-estimator` | Freelance Project Estimator | `business` | `line-item-estimator` | `tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 8 | `client-project-timeline` | Client Project Timeline | `business` | `timeline-generator` | `tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 9 | `payment-due-date-calculator` | Payment Due Date Calculator | `business` | `payment-due-date` | `tests/unit/finance.test.ts` + `tests/components/calculators.test.tsx` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 10 | `json-formatter` | JSON Formatter & Validator | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Direct | Covered | Direct | axe-core | Direct | Active |
| 11 | `xml-formatter` | XML Formatter & Validator | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 12 | `yaml-formatter` | YAML Formatter & Validator | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 13 | `html-formatter` | HTML Formatter | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 14 | `css-formatter` | CSS Formatter | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 15 | `javascript-formatter` | JavaScript Formatter | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 16 | `sql-formatter` | SQL Formatter | `developer` | `code-formatter` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 17 | `markdown-editor` | Markdown Editor & Preview | `developer` | `markdown-editor` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 18 | `base64-encoder-decoder` | Base64 Encoder & Decoder | `developer` | `encoder-decoder` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 19 | `url-encoder-decoder` | URL Encoder & Decoder | `developer` | `encoder-decoder` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 20 | `uuid-generator` | UUID Generator | `developer` | `uuid-generator` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 21 | `hash-generator` | Hash Generator | `developer` | `hash-generator` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 22 | `regex-tester` | Regex Tester | `developer` | `regex-tester` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 23 | `cron-expression-builder` | Cron Expression Builder | `developer` | `cron-builder` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 24 | `unix-timestamp-converter` | Unix Timestamp Converter | `developer` | `unix-timestamp` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 25 | `http-status-reference` | HTTP Status Reference | `developer` | `reference-table` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 26 | `mime-type-reference` | MIME Type Reference | `developer` | `reference-table` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 27 | `color-picker` | Color Picker | `developer` | `color-tool` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 28 | `color-converter` | HEX / RGB / HSL Converter | `developer` | `color-tool` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 29 | `lorem-ipsum-generator` | Lorem Ipsum Generator | `developer` | `lorem-generator` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 30 | `qr-code-generator` | QR Code Generator | `developer` | `qr-generator` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | axe-core | CSP/Headers | Active |
| 31 | `csv-to-json-converter` | CSV to JSON Converter | `developer` | `csv-json-tool` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 32 | `json-to-csv-converter` | JSON to CSV Converter | `developer` | `csv-json-tool` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 33 | `text-diff-tool` | Text Comparison / Diff Tool | `developer` | `text-diff` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 34 | `git-command-reference` | Git Command Reference | `developer` | `reference-table` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 35 | `programming-reference` | Programming Reference Utilities | `developer` | `reference-table` | `tests/unit/developer.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 36 | `pdf-merge` | PDF Merge | `documents` | `pdf-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Direct | Covered | Direct | axe-core | Direct | Active |
| 37 | `pdf-split` | PDF Split | `documents` | `pdf-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 38 | `pdf-compressor` | PDF Compression | `documents` | `pdf-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 39 | `pdf-page-extractor` | PDF Page Extraction | `documents` | `pdf-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Direct | Shared Shell | Direct | Active |
| 40 | `pdf-rotator` | PDF Rotation | `documents` | `pdf-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 41 | `image-to-pdf` | Image to PDF | `documents` | `pdf-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 42 | `pdf-to-image` | PDF to Image | `documents` | `pdf-to-image` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Direct | Shared Shell | Direct | Active |
| 43 | `image-compressor` | Image Compression | `documents` | `image-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 44 | `image-resizer` | Image Resize | `documents` | `image-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 45 | `image-cropper` | Image Crop | `documents` | `image-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 46 | `image-format-converter` | Image Format Conversion | `documents` | `image-tool` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 47 | `word-counter` | Word Counter | `documents` | `text-counter` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Direct | Covered | Direct | axe-core | CSP/Headers | Active |
| 48 | `character-counter` | Character Counter | `documents` | `text-counter` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 49 | `duplicate-line-remover` | Duplicate Line Remover | `documents` | `text-transform` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 50 | `text-cleanup` | Text Cleanup | `documents` | `text-transform` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 51 | `text-case-converter` | Text Case Converter | `documents` | `text-transform` | `tests/unit/text-lifestyle.test.ts` + `tests/e2e/file-and-security.spec.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 52 | `marks-calculator` | Marks Calculator | `education` | `marks-calculator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 53 | `grade-calculator` | Grade Calculator | `education` | `grade-calculator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 54 | `gpa-calculator` | GPA Calculator | `education` | `gpa-calculator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 55 | `cgpa-calculator` | CGPA Calculator | `education` | `cgpa-calculator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 56 | `grading-system-builder` | Configurable Grading System | `education` | `grade-calculator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 57 | `subject-average-calculator` | Subject Average Calculator | `education` | `marks-calculator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 58 | `exam-countdown` | Exam Countdown | `education` | `countdown-timer` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 59 | `study-timetable` | Study Timetable | `education` | `timetable-builder` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 60 | `class-timetable` | Class Timetable | `education` | `timetable-builder` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 61 | `lesson-planner` | Lesson Planner | `education` | `template-generator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 62 | `worksheet-templates` | Worksheet Templates | `education` | `template-generator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 63 | `question-paper-templates` | Question Paper Templates | `education` | `template-generator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 64 | `random-student-selector` | Random Student Selector | `education` | `random-picker` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 65 | `multiplication-tables` | Multiplication Tables | `education` | `multiplication-tables` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 66 | `scientific-calculator` | Scientific Calculator | `education` | `scientific-calculator` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | Direct | Active |
| 67 | `assignment-deadline-planner` | Assignment Deadline Planner | `education` | `checklist-planner` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 68 | `academic-planner` | Printable Academic Planner | `education` | `planner-tool` | `tests/unit/education.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 69 | `age-calculator` | Age Calculator | `everyday` | `age-calculator` | `tests/unit/everyday.test.ts` | Direct | Covered | Direct | axe-core | CSP/Headers | Active |
| 70 | `date-difference-calculator` | Date Difference Calculator | `everyday` | `date-difference` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 71 | `date-add-subtract-calculator` | Date Addition & Subtraction | `everyday` | `date-add-subtract` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 72 | `percentage-calculator` | Percentage Calculator | `everyday` | `percentage-calculator` | `tests/unit/everyday.test.ts` | Direct | Covered | Route/Shell | axe-core | CSP/Headers | Active |
| 73 | `ratio-proportion-calculator` | Ratio & Proportion Calculator | `everyday` | `ratio-calculator` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 74 | `discount-calculator` | Discount Calculator | `everyday` | `discount-calculator` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 75 | `simple-interest-calculator` | Simple Interest Calculator | `everyday` | `simple-interest` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 76 | `compound-interest-calculator` | Compound Interest Calculator | `everyday` | `compound-interest` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Direct | Shared Shell | CSP/Headers | Active |
| 77 | `unit-price-comparison` | Unit Price Comparison | `everyday` | `unit-price` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 78 | `bill-splitter` | Bill Splitter | `everyday` | `tip-bill-splitter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 79 | `tip-calculator` | Tip Calculator | `everyday` | `tip-bill-splitter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 80 | `time-duration-calculator` | Time Duration Calculator | `everyday` | `time-duration` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 81 | `countdown-calculator` | Countdown Calculator | `everyday` | `countdown-timer` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 82 | `stopwatch` | Stopwatch | `everyday` | `stopwatch` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 83 | `world-clock` | World Clock | `everyday` | `world-clock` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 84 | `timezone-converter` | Time-Zone Converter | `everyday` | `timezone-converter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 85 | `temperature-converter` | Temperature Converter | `everyday` | `unit-converter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 86 | `length-converter` | Length Converter | `everyday` | `unit-converter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 87 | `weight-converter` | Weight Converter | `everyday` | `unit-converter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 88 | `volume-converter` | Volume Converter | `everyday` | `unit-converter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 89 | `speed-converter` | Speed Converter | `everyday` | `unit-converter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 90 | `digital-storage-converter` | Digital Storage Converter | `everyday` | `unit-converter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 91 | `cooking-measurement-converter` | Cooking Measurement Converter | `everyday` | `unit-converter` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 92 | `number-to-words-converter` | Number to Words Converter | `everyday` | `number-to-words` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 93 | `roman-numeral-converter` | Roman Numeral Converter | `everyday` | `roman-numeral` | `tests/unit/everyday.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 94 | `monthly-budget-planner` | Monthly Budget Planner | `finance` | `budget-planner` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Direct | axe-core | CSP/Headers | Active |
| 95 | `expense-splitter` | Expense Splitter | `finance` | `expense-splitter` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 96 | `profit-margin-calculator` | Profit Margin Calculator | `finance` | `margin-markup` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 97 | `markup-calculator` | Markup Calculator | `finance` | `margin-markup` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 98 | `break-even-calculator` | Break-Even Calculator | `finance` | `break-even` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 99 | `electricity-bill-estimator` | Electricity Bill Estimator | `finance` | `electricity-estimator` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 100 | `fuel-cost-calculator` | Fuel Cost Calculator | `finance` | `fuel-cost` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 101 | `home-renovation-estimator` | Home Renovation Estimator | `finance` | `line-item-estimator` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 102 | `household-expense-planner` | Household Expense Planner | `finance` | `budget-planner` | `tests/unit/finance.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 103 | `birthday-calculator` | Birthday Calculator | `lifestyle` | `birthday-calculator` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 104 | `date-planner` | Date Planner | `lifestyle` | `checklist-planner` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 105 | `travel-budget-calculator` | Travel Budget Calculator | `lifestyle` | `line-item-estimator` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 106 | `trip-planner` | Trip Planner | `lifestyle` | `planner-tool` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 107 | `packing-checklist` | Packing Checklist | `lifestyle` | `checklist-planner` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 108 | `shopping-checklist` | Shopping Checklist | `lifestyle` | `checklist-planner` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 109 | `household-maintenance-checklist` | Household Maintenance Checklist | `lifestyle` | `checklist-planner` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 110 | `goal-planner` | Goal Planner | `lifestyle` | `checklist-planner` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 111 | `habit-tracker` | Habit Tracker | `lifestyle` | `habit-tracker` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 112 | `working-days-calculator` | Working Days Calculator | `productivity` | `working-days` | `tests/unit/productivity.test.ts` | Direct | Covered | Direct | axe-core | CSP/Headers | Active |
| 113 | `business-days-calculator` | Business Days Calculator | `productivity` | `working-days` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 114 | `working-hours-calculator` | Working Hours Calculator | `productivity` | `working-hours` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 115 | `timesheet-calculator` | Timesheet Calculator | `productivity` | `timesheet` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 116 | `overtime-calculator` | Overtime Calculator | `productivity` | `overtime-calculator` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 117 | `attendance-percentage-calculator` | Attendance Percentage Calculator | `productivity` | `attendance-calculator` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 118 | `leave-balance-calculator` | Leave Balance Calculator | `productivity` | `leave-balance` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 119 | `work-experience-calculator` | Work Experience Calculator | `productivity` | `work-experience` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 120 | `notice-period-calculator` | Notice Period Calculator | `productivity` | `notice-period` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 121 | `salary-increment-calculator` | Salary Increment Calculator | `productivity` | `salary-increment` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Direct | Shared Shell | CSP/Headers | Active |
| 122 | `salary-comparison-calculator` | Salary Comparison Calculator | `productivity` | `salary-comparison` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 123 | `meeting-timezone-planner` | Meeting Time-Zone Planner | `productivity` | `meeting-timezone` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 124 | `project-duration-calculator` | Project Duration Calculator | `productivity` | `project-duration` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 125 | `deadline-calculator` | Deadline Calculator | `productivity` | `working-days` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 126 | `task-priority-matrix` | Task Priority Matrix | `productivity` | `priority-matrix` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 127 | `pomodoro-timer` | Pomodoro Timer | `productivity` | `pomodoro-timer` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 128 | `daily-planner` | Daily Planner | `productivity` | `planner-tool` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 129 | `weekly-planner` | Weekly Planner | `productivity` | `planner-tool` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 130 | `monthly-planner` | Monthly Planner | `productivity` | `planner-tool` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 131 | `meeting-agenda-generator` | Meeting Agenda Generator | `productivity` | `template-generator` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 132 | `meeting-minutes-template` | Meeting Minutes Template | `productivity` | `template-generator` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 133 | `professional-email-templates` | Professional Email Templates | `productivity` | `template-generator` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 134 | `work-timeline-generator` | Work Timeline Generator | `productivity` | `timeline-generator` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 135 | `shift-schedule-planner` | Shift Schedule Planner | `productivity` | `shift-planner` | `tests/unit/productivity.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 136 | `resume-content-builder` | Resume Content Builder | `writing` | `template-generator` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 137 | `cover-letter-builder` | Cover Letter Builder | `writing` | `template-generator` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 138 | `professional-bio-generator` | Professional Bio Generator | `writing` | `template-generator` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 139 | `leave-application-templates` | Leave Application Templates | `writing` | `template-generator` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 140 | `meeting-summary-templates` | Meeting Summary Templates | `writing` | `template-generator` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 141 | `thank-you-note-templates` | Thank-You Note Templates | `writing` | `template-generator` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 142 | `readability-checker` | Grammar & Readability Assistance | `writing` | `readability-checker` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 143 | `text-formatter` | Text Formatter | `writing` | `text-transform` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |
| 144 | `communication-templates` | Communication Templates | `writing` | `template-generator` | `tests/unit/text-lifestyle.test.ts` | Shared Shell | Covered | Route/Shell | Shared Shell | CSP/Headers | Active |

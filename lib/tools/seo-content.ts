import type { ToolDefinition, ToolFaq } from "./types";

export interface ToolSeoContent {
  seoTitle: string;
  seoDescription: string;
  formula?: string;
  instructions: string[];
  examples: string[];
  faqs: ToolFaq[];
}

export const TOOL_SEO_CONTENT: Record<string, ToolSeoContent> = {
  // === Everyday (18) ===
  "age-calculator": {
    seoTitle: "Age Calculator Online — Exact Years, Months & Days",
    seoDescription:
      "Calculate your exact age from date of birth in years, months, days, weeks, and hours, plus see the day you were born and next birthday countdown.",
    formula: "Exact age = target date minus date of birth, adjusting month length and leap years.",
    instructions: [
      "Pick your Date of Birth in the first date field.",
      "Keep today's date or choose any past/future target date.",
      "Read your exact age breakdown, weekday of birth, and next birthday countdown.",
    ],
    examples: [
      "Born 15 Aug 1995: check exact age for job applications or passport forms.",
      "Compare child age on a specific school admission cut-off date.",
    ],
    faqs: [
      {
        question: "How are leap years handled in this age calculator?",
        answer:
          "Dates on 29 February are handled using exact calendar month lengths, so years and remaining days match official age calculations.",
      },
      {
        question: "Can I calculate my age on a future or past date?",
        answer:
          "Yes. Change the 'Calculate as of' field to any date on or after your birth date to check age eligibility.",
      },
    ],
  },
  "date-difference-calculator": {
    seoTitle: "Date Difference Calculator — Days Between Two Dates",
    seoDescription:
      "Find the exact number of years, months, weeks, days, and hours between any two calendar dates. Free, private, works offline in your browser.",
    formula: "Duration = end date − start date (supports calendar breakdown and total days).",
    instructions: [
      "Enter the Start Date and End Date.",
      "Review total days, weeks, hours, and the years/months/days breakdown.",
      "Copy the summary for schedules, contracts, or leave planning.",
    ],
    examples: [
      "Measure exact days between project kickoff and launch milestone.",
      "Check warranty or visa stay duration between entry and exit dates.",
    ],
    faqs: [
      {
        question: "Does it matter if I enter the later date first?",
        answer:
          "The calculator computes the exact positive span between both dates so you can compare durations cleanly.",
      },
      {
        question: "How is it different from the Working Days Calculator?",
        answer:
          "Date Difference counts all calendar days, whereas Working Days lets you exclude weekends and public holidays.",
      },
    ],
  },
  "date-add-subtract-calculator": {
    seoTitle: "Add or Subtract Days, Weeks, Months & Years from a Date",
    seoDescription:
      "Find a past or future date by adding or subtracting days, weeks, months, or years from any starting date. Handy for deadlines, renewals, and due dates.",
    formula: "Result date = start date ± (years, months, weeks, or days).",
    instructions: [
      "Choose your starting calendar date.",
      "Select Add or Subtract and pick the number of days, weeks, months, or years.",
      "Read and copy the resulting date and weekday.",
    ],
    examples: [
      "Add 90 days to today to find a subscription or notice end date.",
      "Subtract 6 weeks from an event date to plan booking reminders.",
    ],
    faqs: [
      {
        question: "What happens when adding 1 month to January 31?",
        answer:
          "Calendar month lengths vary, so month-end dates adjust cleanly to the valid end of the target month.",
      },
      {
        question: "Is my date stored anywhere?",
        answer:
          "No. Everything runs locally in your browser with no account or server request needed.",
      },
    ],
  },
  "percentage-calculator": {
    seoTitle: "Percentage Calculator — % of Number, Change & Difference",
    seoDescription:
      "Solve all everyday percentage problems instantly: X% of Y, what percent X is of Y, and percentage increase or decrease between two numbers.",
    formula: "X% of Y = (X / 100) × Y · % Change = ((New − Old) / |Old|) × 100.",
    instructions: [
      "Fill in whichever calculator row matches your question.",
      "Results update live as you type decimals or whole numbers.",
      "Use Copy result to paste the formatted value.",
    ],
    examples: [
      "Find 18% of ₹2,500 (450) when estimating tax or commission.",
      "Compare monthly sales growth from 120 units to 150 units (+25%).",
    ],
    faqs: [
      {
        question: "How do I calculate percentage increase vs decrease?",
        answer:
          "Enter the original number first and the new value second. Positive output means increase; negative means decrease.",
      },
      {
        question: "What if the base value is zero?",
        answer:
          "Dividing by zero is mathematically undefined, so the calculator warns you instead of showing misleading infinity.",
      },
    ],
  },
  "ratio-proportion-calculator": {
    seoTitle: "Ratio & Proportion Calculator — Simplify & Solve A:B = C:D",
    seoDescription:
      "Simplify ratios to lowest terms and solve missing proportion values (A:B = C:D) instantly for recipes, screen scaling, maps, and study problems.",
    formula: "Simplified A:B = (A ÷ GCD) : (B ÷ GCD) · Missing D = (B × C) ÷ A.",
    instructions: [
      "Enter two numbers to simplify a ratio to lowest integer terms.",
      "Or fill three values of A:B = C:D to solve the missing fourth value.",
      "Copy the simplified ratio or solved value immediately.",
    ],
    examples: [
      "Simplify 1920:1080 to confirm a 16:9 widescreen aspect ratio.",
      "Scale a 2:3 paint or recipe mix from 4 cups to 6 cups.",
    ],
    faqs: [
      {
        question: "Can I use decimals in proportions?",
        answer:
          "Yes. Decimals work directly in the proportion solver, making it useful for resizing images or converting recipes.",
      },
      {
        question: "How does ratio simplification work?",
        answer:
          "Both numbers are divided by their greatest common divisor (GCD) to obtain the smallest equivalent whole-number ratio.",
      },
    ],
  },
  "discount-calculator": {
    seoTitle: "Discount Calculator — Final Price, Savings & Optional Tax",
    seoDescription:
      "Calculate final sale price, exact amount saved, and optional tax after applying a percentage discount while shopping or quoting prices.",
    formula: "Discounted = Price × (1 − Discount%/100) · Final = Discounted × (1 + Tax%/100).",
    instructions: [
      "Enter the original marked price.",
      "Set the discount percentage and optional sales tax/GST %.",
      "Check total savings, discounted subtotal, and final payable price.",
    ],
    examples: [
      "Check ₹3,999 with 25% off: you save ₹999.75 and pay ₹2,999.25 before tax.",
      "Compare two store offers by checking the exact post-tax final price.",
    ],
    faqs: [
      {
        question: "Is tax applied before or after the discount?",
        answer:
          "Tax is applied after the discount on the reduced subtotal, matching standard retail billing.",
      },
      {
        question: "Can I leave tax at 0%?",
        answer: "Yes. Set tax to 0 to calculate only the sale price and savings.",
      },
    ],
  },
  "simple-interest-calculator": {
    seoTitle: "Simple Interest Calculator — Principal, Rate & Maturity",
    seoDescription:
      "Compute simple interest earned and total maturity amount from principal, annual rate, and time period in years or months. Fast, private, no signup.",
    formula: "SI = (P × R × T) ÷ 100 · Total Amount = P + SI.",
    instructions: [
      "Enter principal amount, annual interest rate (%), and time period.",
      "Choose whether the duration is in years or months.",
      "Inspect exact interest earned and total maturity value.",
    ],
    examples: [
      "₹1,00,000 at 8% p.a. for 3 years yields ₹24,000 simple interest (₹1,24,000 total).",
      "Estimate short-term 6-month borrowing interest quickly.",
    ],
    faqs: [
      {
        question: "How is simple interest different from compound interest?",
        answer:
          "Simple interest grows linearly on the original principal only, while compound interest earns interest on previously earned interest.",
      },
      {
        question: "Is this financial advice?",
        answer:
          "No. It performs basic arithmetic from numbers you enter — always verify actual bank or lender terms.",
      },
    ],
  },
  "compound-interest-calculator": {
    seoTitle: "Compound Interest Calculator — Monthly, Quarterly & Yearly",
    seoDescription:
      "Estimate compound interest growth with yearly, half-yearly, quarterly, or monthly compounding. Compare total corpus against principal invested.",
    formula: "A = P × (1 + r / n)^(n × t), where n = compounding periods per year.",
    instructions: [
      "Enter principal, expected annual rate (%), and duration in years.",
      "Choose compounding frequency: monthly, quarterly, half-yearly, or yearly.",
      "Review final maturity value, total interest, and effective annual gain.",
    ],
    examples: [
      "₹50,000 at 7.5% compounded quarterly for 5 years grows to ₹72,497.41.",
      "Compare how switching from yearly to monthly compounding affects interest.",
    ],
    faqs: [
      {
        question: "Does compounding frequency change the result much?",
        answer:
          "More frequent compounding earns slightly more interest over the same nominal rate, especially over long durations.",
      },
      {
        question: "Are returns guaranteed?",
        answer:
          "No. Calculations use a fixed hypothetical rate you provide and exclude taxes, fees, or market fluctuations.",
      },
    ],
  },
  "unit-price-comparison": {
    seoTitle: "Unit Price Comparison Calculator — Best Value per kg/g/L/ml",
    seoDescription:
      "Compare two or more grocery or bulk packs by exact price per unit (kg, g, L, ml, or piece) to spot the cheapest real deal instantly.",
    formula: "Unit Price = Pack Price ÷ Quantity (normalized to a common unit).",
    instructions: [
      "Enter price and pack size/count for each product option.",
      "Compare the normalized cost per unit side by side.",
      "The highlighted option gives the lowest cost per unit.",
    ],
    examples: [
      "Compare a 500 g pack at ₹140 (₹0.28/g) vs a 1 kg pack at ₹255 (₹0.255/g).",
      "Check whether a 'value pack' really costs less per litre or per piece.",
    ],
    faqs: [
      {
        question: "Can I compare packs with different weights?",
        answer:
          "Yes — enter quantities in the same base unit (e.g., both in grams or both in millilitres) for an exact apples-to-apples comparison.",
      },
      {
        question: "Does it work on mobile while shopping?",
        answer:
          "Yes. Numeric keyboards open automatically and all calculations work instantly in the browser.",
      },
    ],
  },
  "bill-splitter": {
    seoTitle: "Bill Splitter & Tip Calculator — Split Restaurant Bills Evenly",
    seoDescription:
      "Split a single restaurant, cafe, or takeaway bill evenly across friends with optional tip percentage and exact per-person total. Fast & mobile-friendly.",
    formula: "Total = Bill × (1 + Tip%/100) · Per Person = Total ÷ People.",
    instructions: [
      "Enter the bill subtotal, optional tip percentage, and number of people.",
      "Read the tip amount, grand total, and exact amount each person pays.",
      "Copy the split summary to share in your group chat.",
    ],
    examples: [
      "₹2,400 dinner + 10% tip split among 4 diners = ₹660 per person.",
      "Set tip to 0% to split takeaway or delivery orders evenly.",
    ],
    faqs: [
      {
        question: "When should I use Group Expense Settlement Splitter instead?",
        answer:
          "Use this tool for splitting one bill evenly with tip. Use Group Expense Settlement Splitter for multi-day trips where different people paid different bills.",
      },
      {
        question: "Are rounding differences accounted for?",
        answer:
          "Per-person totals round to 2 decimals; check if a group needs a 1-paisa/cent tweak on the final share.",
      },
    ],
  },
  "time-duration-calculator": {
    seoTitle: "Time Duration Calculator — Hours & Minutes Between Times",
    seoDescription:
      "Calculate exact elapsed hours, minutes, and decimal hours between a start time and end time, including overnight shifts past midnight.",
    formula: "Duration = End Time − Start Time (+24 hours if End < Start).",
    instructions: [
      "Select the Start Time and End Time.",
      "Optionally deduct break minutes if calculating work shifts.",
      "Read the result in HH:MM format and decimal hours.",
    ],
    examples: [
      "09:15 to 17:45 = 8 hours 30 minutes (8.5 decimal hours).",
      "22:00 to 06:30 overnight shift = 8 hours 30 minutes.",
    ],
    faqs: [
      {
        question: "Does it support overnight durations across midnight?",
        answer:
          "Yes. If the end time is earlier than the start time, it automatically treats the duration as crossing midnight.",
      },
      {
        question: "Why show decimal hours?",
        answer:
          "Decimal hours (like 8.5 hrs) simplify multiplying time worked by an hourly billing rate.",
      },
    ],
  },
  "countdown-calculator": {
    seoTitle: "Countdown Timer & Days-Until Calculator — Live Event Clock",
    seoDescription:
      "Count down live to exams, birthdays, product launches, holidays, or deadlines in days, hours, minutes, and seconds right in your browser.",
    formula: "Remaining = Target Date & Time − Current Local Timestamp.",
    instructions: [
      "Select your target event date and time.",
      "Watch the live countdown tick down every second.",
      "Keep the tab open or bookmark the page for quick check-ins.",
    ],
    examples: [
      "Track exact days remaining until a board exam or entrance test.",
      "Count down hours and minutes until a travel departure or deadline.",
    ],
    faqs: [
      {
        question: "Which time zone does the countdown use?",
        answer: "It uses your device's local calendar date and time automatically.",
      },
      {
        question: "What happens after the event date arrives?",
        answer:
          "The display clearly notes that the target date has arrived rather than showing negative numbers.",
      },
    ],
  },
  stopwatch: {
    seoTitle: "Online Stopwatch with Lap Times — Precision Timer",
    seoDescription:
      "Free browser stopwatch with start, pause, reset, and lap recording for workouts, study sprints, cooking, and presentations. Zero ads or signup.",
    instructions: [
      "Press Start to begin tracking elapsed time.",
      "Tap Lap to record splits without stopping the timer.",
      "Pause anytime or Reset to clear elapsed time and laps.",
    ],
    examples: [
      "Time intervals during workouts or running laps.",
      "Measure how long tasks or mock presentation segments take.",
    ],
    faqs: [
      {
        question: "Is the stopwatch accurate if a browser tab slows down?",
        answer:
          "It calculates elapsed time from system timestamps rather than counting fixed ticks, avoiding drift.",
      },
      {
        question: "Are my lap times uploaded anywhere?",
        answer: "No. Everything runs strictly in your browser memory.",
      },
    ],
  },
  "world-clock": {
    seoTitle: "Live World Clock — IST, EST, GMT, PST, JST & More",
    seoDescription:
      "Check live local time and date across major global cities and IANA time zones (Mumbai, London, New York, San Francisco, Dubai, Singapore, Tokyo).",
    instructions: [
      "Open the page to see live clocks across major world hubs.",
      "Compare working hours before scheduling calls or sending messages.",
      "Pair with the Time-Zone Converter to check specific future dates.",
    ],
    examples: [
      "Check whether it is business hours in New York or London from India (IST).",
      "Coordinate remote stand-ups across Singapore, Tokyo, and Sydney.",
    ],
    faqs: [
      {
        question: "Does the world clock adjust for Daylight Saving Time?",
        answer:
          "Yes. Standard browser IANA time-zone data automatically accounts for DST transitions.",
      },
      {
        question: "Can I convert a future meeting time?",
        answer: "Yes — open the Time-Zone Converter or Meeting Time-Zone Planner.",
      },
    ],
  },
  "timezone-converter": {
    seoTitle: "Time-Zone Converter Online — DST-Aware Global Conversion",
    seoDescription:
      "Convert any date and time accurately between IST, EST/EDT, PST/PDT, GMT/BST, CET, GST, SGT, JST, and other IANA time zones with DST support.",
    instructions: [
      "Pick the source date and time.",
      "Select the From Time Zone and To Time Zone.",
      "Read and copy the exact converted weekday, date, and time.",
    ],
    examples: [
      "Convert 10:00 AM IST to New York (EST/EDT) or London (GMT/BST).",
      "Check summer vs winter offset differences for recurring webinars.",
    ],
    faqs: [
      {
        question: "Does it handle Daylight Saving Time automatically?",
        answer:
          "Yes. Using official IANA time-zone identifiers ensures offsets match the exact date you pick.",
      },
      {
        question: "How can I compare multiple team cities at once?",
        answer: "Use the Meeting Time-Zone Planner to compare overlap across several zones.",
      },
    ],
  },
  "unit-converter": {
    seoTitle: "Unit Converter — Length, Weight, Temp, Volume, Speed & Data",
    seoDescription:
      "Convert length, temperature, weight, volume, speed, digital storage (KB/MB/GB), and cooking measurements in one fast tabbed unit converter.",
    formula: "Converted = Input × (Base Factor of Source Unit ÷ Base Factor of Target Unit).",
    instructions: [
      "Choose a measurement tab (Length, Temperature, Weight, Volume, Speed, Storage, or Cooking).",
      "Enter a number and select source and target units.",
      "Scan the full conversion table to see every equivalent unit at once.",
    ],
    examples: [
      "Convert 100 °C to 212 °F, 5 km to 3.11 mi, or 250 ml to cups.",
      "Convert MB to GB or MiB for file-size and storage checks.",
    ],
    faqs: [
      {
        question: "Does it handle decimal vs binary storage units?",
        answer:
          "Yes — check the Digital Storage tab for clear byte/KB/MB/GB/TB conversion factors.",
      },
      {
        question: "Can I see all units simultaneously?",
        answer: "Yes. The full equivalent table updates live below the input box.",
      },
    ],
  },
  "number-to-words-converter": {
    seoTitle: "Number to Words Converter — Indian (Lakh/Crore) & International",
    seoDescription:
      "Convert numbers into English words using Indian numbering (Thousand, Lakh, Crore) or International numbering (Million, Billion). Ideal for cheques and receipts.",
    instructions: [
      "Enter any whole number or decimal amount.",
      "Switch between Indian (Lakh/Crore) and International (Million/Billion) formats.",
      "Copy the spelled-out words cleanly for forms, cheques, or documents.",
    ],
    examples: [
      "1250000 → 'Twelve Lakh Fifty Thousand' (Indian) or 'One Million Two Hundred Fifty Thousand'.",
      "Double-check invoice or cheque wording to avoid spelling errors.",
    ],
    faqs: [
      {
        question: "Does it support Indian Lakh and Crore numbering?",
        answer:
          "Yes. Toggle between Indian and International numbering systems anytime with one click.",
      },
      {
        question: "What about zero or negative values?",
        answer: "Zero converts cleanly to 'Zero' and negative inputs are prefixed accordingly.",
      },
    ],
  },
  "roman-numeral-converter": {
    seoTitle: "Roman Numeral Converter — Number to Roman & Roman to Number",
    seoDescription:
      "Convert standard integers (1–3999) to Roman numerals (MCMXCIX) and decode Roman numerals back to Arabic numbers with validation.",
    instructions: [
      "Enter a number between 1 and 3999 to convert to Roman numerals.",
      "Or enter a Roman numeral (like MMXXVI) to convert back to an integer.",
      "Copy the verified output immediately.",
    ],
    examples: ["2026 → MMXXVI.", "XIV → 14 · XCIX → 99."],
    faqs: [
      {
        question: "Why is the standard range 1 to 3999?",
        answer:
          "Classical Roman notation without overline bars represents values up to MMMCMXCIX (3,999).",
      },
      {
        question: "Does it reject invalid Roman strings?",
        answer: "Yes. Invalid combinations trigger a clear validation error.",
      },
    ],
  },

  // === Productivity (16) ===
  "working-days-calculator": {
    seoTitle: "Working Days & Business Days Calculator — Custom Weekends",
    seoDescription:
      "Count working/business days between two dates or calculate a deadline date. Configure weekends (Sat/Sun, Fri/Sat, Sunday-only) and exclude holidays.",
    formula: "Working Days = calendar dates in range minus weekend days minus listed holidays.",
    instructions: [
      "Select Start Date and End Date (or switch to deadline mode).",
      "Choose your weekend days and optionally paste holiday dates (YYYY-MM-DD).",
      "View total working days, excluded weekends, and holidays.",
    ],
    examples: [
      "Count billable weekdays in a sprint after subtracting public holidays.",
      "Find a project deadline 15 working days from today.",
    ],
    faqs: [
      {
        question: "Can I customize weekends for Sunday-only or Middle East schedules?",
        answer: "Yes. Toggle whichever weekdays count as weekends for your organization or region.",
      },
      {
        question: "Are holidays excluded when they fall on a weekend?",
        answer:
          "No double-subtraction happens — a holiday on a weekend is counted once as excluded.",
      },
    ],
  },
  "working-hours-calculator": {
    seoTitle: "Working Hours Calculator — Shift Duration Minus Break",
    seoDescription:
      "Calculate total daily working hours and net paid time from clock-in, clock-out, and unpaid break duration in HH:MM and decimal hours.",
    formula: "Net Hours = (Clock Out − Clock In) − Unpaid Break.",
    instructions: [
      "Enter Clock-In and Clock-Out times.",
      "Enter unpaid break duration in minutes (e.g., 30 or 60).",
      "Read net hours worked in both HH:MM and decimal format.",
    ],
    examples: ["09:00 to 18:00 with a 60-minute lunch = 8:00 (8.00 decimal hours)."],
    faqs: [
      {
        question: "Does it support night shifts crossing midnight?",
        answer:
          "Yes. If clock-out is earlier than clock-in, it calculates across midnight accurately.",
      },
      {
        question: "Where should I total a whole week of shifts?",
        answer: "Use the Weekly Timesheet Calculator to sum all days and export CSV.",
      },
    ],
  },
  "timesheet-calculator": {
    seoTitle: "Weekly Timesheet Calculator — Total Hours & CSV Export",
    seoDescription:
      "Add daily shift hours and unpaid breaks across the week, calculate total regular/overtime hours, and download a clean CSV timesheet locally.",
    formula: "Weekly Total = Σ daily net hours (Clock Out − Clock In − Break).",
    instructions: [
      "Fill hours/breaks for each workday row.",
      "Optionally add your hourly rate for gross pay estimate.",
      "Download the CSV export for records or invoicing.",
    ],
    examples: ["Track a 5-day freelance week totaling 38.5 billable hours and export CSV."],
    faqs: [
      {
        question: "Is my timesheet uploaded to any server?",
        answer: "No. CSV export is built directly inside your browser.",
      },
      {
        question: "Can I account for lunch breaks?",
        answer: "Yes — enter unpaid break minutes per day to get accurate net hours.",
      },
    ],
  },
  "overtime-calculator": {
    seoTitle: "Overtime Pay Calculator — Regular, 1.5× & 2× Pay",
    seoDescription:
      "Calculate regular pay, overtime pay, and total earnings from hourly rate, standard hours, overtime hours, and multiplier (1.5×, 2×, or custom).",
    formula: "Total Pay = (Regular Hrs × Rate) + (OT Hrs × Rate × Multiplier).",
    instructions: [
      "Enter your base hourly rate and regular hours worked.",
      "Enter overtime hours and select your multiplier (e.g., 1.5× or 2×).",
      "Inspect regular, overtime, and combined gross earnings.",
    ],
    examples: ["40 regular hrs + 5 OT hrs at ₹500/hr (1.5×) = ₹20,000 + ₹3,750 = ₹23,750."],
    faqs: [
      {
        question: "Can I change the overtime multiplier?",
        answer: "Yes. Enter any multiplier matching your employment policy or local labor rules.",
      },
      {
        question: "Does this calculate statutory deductions?",
        answer: "No. It estimates gross pay only — verify payroll taxes with HR or payroll.",
      },
    ],
  },
  "attendance-percentage-calculator": {
    seoTitle: "Attendance Percentage Calculator — Classes Needed for 75%",
    seoDescription:
      "Check your current attendance percentage and find out exactly how many consecutive classes you must attend (or can skip) to hit 75% or any target.",
    formula: "Attendance % = (Attended ÷ Total) × 100 · Target check solves for sessions n.",
    instructions: [
      "Enter classes attended so far and total classes conducted.",
      "Set your target percentage (commonly 75% or 80%).",
      "See immediately whether you can skip sessions or need to attend more.",
    ],
    examples: [
      "30 attended out of 42 classes (71.4%): need 6 straight classes to reach 75%.",
      "45 attended out of 50 classes (90%): see buffer sessions before dipping below 75%.",
    ],
    faqs: [
      {
        question: "What if attended exceeds total classes?",
        answer: "A clear validation alert reminds you that attended cannot exceed total classes.",
      },
      {
        question: "Can employees use this too?",
        answer: "Yes — it works for college lectures, training workshops, or shift attendance.",
      },
    ],
  },
  "leave-balance-calculator": {
    seoTitle: "Leave Balance Calculator — Track Accrued, Taken & Remaining",
    seoDescription:
      "Estimate remaining paid/casual/sick leave balance by combining opening balance, monthly accrual, carried-forward cap, and days already used.",
    formula: "Remaining = min(Opening + Accrued, Cap) − Taken.",
    instructions: [
      "Enter opening leave balance and monthly accrual rate.",
      "Enter months elapsed, optional carry-forward cap, and leaves taken.",
      "View net remaining leave balance for planning time off.",
    ],
    examples: [
      "Start with 5 days, accrue 1.5/month for 6 months (14 days), take 4 → 10 days left.",
    ],
    faqs: [
      {
        question: "Does it reflect my employer's exact HR policy?",
        answer:
          "Use it as a planning estimate — enter your company's specific accrual and cap rules from HR.",
      },
      {
        question: "Are my leave entries private?",
        answer: "Yes. Everything calculates locally inside your browser.",
      },
    ],
  },
  "work-experience-calculator": {
    seoTitle: "Work Experience Calculator — Total Tenure Across Jobs",
    seoDescription:
      "Calculate total work experience in years, months, and days from one or multiple job start and end dates for resumes and job portals.",
    formula: "Total Tenure = sum of calendar durations across entered employment periods.",
    instructions: [
      "Enter Start Date and End Date for each role (add more rows as needed).",
      "Read exact tenure per role and combined total experience.",
      "Copy the formatted summary straight into your resume or profile.",
    ],
    examples: ["Combine 2 previous jobs plus your current role to get exact total Y/M/D."],
    faqs: [
      {
        question: "What if two roles overlap?",
        answer:
          "Enter non-overlapping dates when checking official cumulative experience on job applications.",
      },
      {
        question: "Can I leave my current role end date as today?",
        answer: "Yes — select today's date to calculate tenure up to now.",
      },
    ],
  },
  "notice-period-calculator": {
    seoTitle: "Notice Period Calculator — Last Working Day (LWD) Finder",
    seoDescription:
      "Find your exact last working day (LWD) from resignation date and notice period in days (30, 60, 90, or custom) with weekday preview.",
    formula: "Last Working Day = Resignation Date + Notice Period Days (or custom adjustment).",
    instructions: [
      "Select your resignation submission date.",
      "Pick 30, 60, 90 days or enter a custom notice length.",
      "Review your estimated last working day and copy it for handover planning.",
    ],
    examples: ["Resign on 1 May with 60 days notice → verify exact calendar LWD."],
    faqs: [
      {
        question: "Does the resignation date count as day 1?",
        answer:
          "Notice conventions differ by company — confirm with HR whether your submission date is inclusive.",
      },
      {
        question: "What if LWD falls on a weekend?",
        answer:
          "Check with HR if relieving paperwork moves to the preceding Friday or next working day.",
      },
    ],
  },
  "salary-increment-calculator": {
    seoTitle: "Salary Increment & Hike Percentage Calculator",
    seoDescription:
      "Calculate your new CTC/monthly salary from a hike percentage, or compute the exact percentage raise between your old and new salary.",
    formula: "New Salary = Current × (1 + Hike%/100) · Hike% = ((New − Old) / Old) × 100.",
    instructions: [
      "Enter current annual or monthly compensation.",
      "Enter hike percentage (or switch to compare old vs new figures).",
      "Inspect exact increase amount per month and per year.",
    ],
    examples: ["₹10,00,000 CTC with a 15% appraisal hike = ₹11,50,000 (+₹12,500/month gross)."],
    faqs: [
      {
        question: "Is this pre-tax gross or take-home pay?",
        answer:
          "Calculations reflect gross values you enter; actual net pay depends on deductions and taxes.",
      },
      {
        question: "Does it work for monthly salaries too?",
        answer: "Yes — enter monthly pay to compute monthly hike directly.",
      },
    ],
  },
  "salary-comparison-calculator": {
    seoTitle: "Salary & Job Offer Comparison Calculator",
    seoDescription:
      "Compare two job offers side by side across base pay, bonus, variable pay, benefits, and commute costs to see the real annual difference.",
    instructions: [
      "Enter fixed pay, variable bonus, and perks for Offer A and Offer B.",
      "Subtract optional commute/relocation expenses.",
      "Compare net annual and monthly differences objectively.",
    ],
    examples: ["Compare a higher base offer vs a lower base offer with larger annual bonus."],
    faqs: [
      {
        question: "Does this replace tax or ESOP valuation advice?",
        answer:
          "No. Use it to compare cash components side by side; verify equity terms and taxes independently.",
      },
      {
        question: "Are my offer figures saved remotely?",
        answer: "No. Offer comparisons stay strictly in your browser.",
      },
    ],
  },
  "meeting-timezone-planner": {
    seoTitle: "Meeting Time-Zone Planner — Find Overlap Across Cities",
    seoDescription:
      "Compare local working hours across multiple global time zones side by side to pick fair meeting times without midnight calls.",
    instructions: [
      "Pick a meeting date and add participant time zones.",
      "Slide/select a proposed hour and inspect every city's local time.",
      "Pick a slot inside overlapping business hours and share.",
    ],
    examples: ["Find a comfortable overlap between Bengaluru, London, and New York."],
    faqs: [
      {
        question: "Does it adjust for Daylight Saving Time?",
        answer: "Yes — IANA time zones automatically account for DST on your chosen meeting date.",
      },
      {
        question: "Can I check just two time zones quickly?",
        answer: "Yes — the Time-Zone Converter offers a fast single-pair view.",
      },
    ],
  },
  "project-duration-calculator": {
    seoTitle: "Project Duration & Effort Calculator — Hours to Weeks",
    seoDescription:
      "Estimate project calendar duration in days and weeks from total effort hours, team size, daily capacity, and optional buffer percentage.",
    formula: "Duration Days = (Total Hours × (1 + Buffer%)) ÷ (Team Size × Daily Hours).",
    instructions: [
      "Enter estimated effort hours, team size, and usable hours per person/day.",
      "Add a contingency buffer (e.g., 15–20%) for reviews or unknowns.",
      "Review total working days and approximate calendar weeks.",
    ],
    examples: ["200 hours with 2 devs at 6 hrs/day + 20% buffer = 20 working days (4 weeks)."],
    faqs: [
      {
        question: "Why use 6 productive hours instead of 8?",
        answer:
          "Meetings, code reviews, and context switching reduce pure maker capacity — lower daily hours give more realistic estimates.",
      },
      {
        question: "Does it skip weekends automatically?",
        answer: "Use the Working Days Calculator with the output day count to map exact dates.",
      },
    ],
  },
  "task-priority-matrix": {
    seoTitle: "Eisenhower Priority Matrix — Urgent vs Important Tasks",
    seoDescription:
      "Organize daily tasks into Do First, Schedule, Delegate, and Eliminate quadrants. Saved locally in your browser with optional account sync.",
    instructions: [
      "Type a task and pick its Urgent / Important quadrant.",
      "Move or remove tasks as priorities shift during the day.",
      "Use Print or Save to account to carry priorities across devices.",
    ],
    examples: ["Separate urgent client bugs (Do First) from quarterly strategy work (Schedule)."],
    faqs: [
      {
        question: "Do I need an account to save my matrix?",
        answer:
          "No. Tasks save automatically in your browser; sign in optionally only to sync across devices.",
      },
      {
        question: "What are the 4 Eisenhower quadrants?",
        answer:
          "Do First (urgent & important), Schedule (important, not urgent), Delegate (urgent, less important), Eliminate/Later (neither).",
      },
    ],
  },
  "pomodoro-timer": {
    seoTitle: "Pomodoro Timer Online — 25/5 Focus & Break Cycles",
    seoDescription:
      "Simple distraction-free Pomodoro focus timer with customizable work, short break, and long break durations to boost deep study or work.",
    instructions: [
      "Keep classic 25/5 intervals or customize your focus and break minutes.",
      "Press Start to begin a session and pause/reset anytime.",
      "Track completed focus cycles as you work.",
    ],
    examples: ["Run 4 focus blocks of 25 min separated by 5 min breaks for exam revision."],
    faqs: [
      {
        question: "Can I adjust session lengths?",
        answer:
          "Yes. Customize focus and break durations to match 50/10 or shorter sprint preferences.",
      },
      {
        question: "Does it collect any tracking data?",
        answer: "No. It runs silently and locally in your browser.",
      },
    ],
  },
  "daily-planner": {
    seoTitle: "Daily, Weekly, Monthly & Academic Planner — Local Save",
    seoDescription:
      "Free printable daily, weekly, monthly, academic, and trip planner with top priorities, time blocks, and automatic browser storage.",
    instructions: [
      "Select Daily, Weekly, Monthly, Academic, or Trip planner mode.",
      "Add tasks, goals, or schedule notes — saved automatically on your device.",
      "Print / Save PDF or sign in optionally to sync across devices.",
    ],
    examples: ["Plan top 3 priorities before starting work and print a clean daily sheet."],
    faqs: [
      {
        question: "Will my planner notes stay if I refresh?",
        answer:
          "Yes. Entries save automatically in localStorage (or your synced account when signed in).",
      },
      {
        question: "Can I export or print my plan?",
        answer:
          "Yes. Download a plain-text copy or click Print / Save PDF for a clean print layout.",
      },
    ],
  },
  "work-timeline-generator": {
    seoTitle: "Work & Project Timeline Generator — Visual Milestones",
    seoDescription:
      "Turn milestone names and start/end dates into a clean chronological project timeline you can review, copy, or print for stakeholders.",
    instructions: [
      "Add milestone titles and target start/end dates.",
      "Reorder or adjust durations to spot overlaps.",
      "Print or share the visual milestone list.",
    ],
    examples: ["Outline Discovery, Design, Build, QA, and Launch phases for a client proposal."],
    faqs: [
      {
        question: "Is my project roadmap sent to a server?",
        answer: "No. Milestones stay strictly in your browser.",
      },
      {
        question: "Can I print the timeline as a PDF?",
        answer: "Yes — use your browser's Print / Save PDF option for a clean layout.",
      },
    ],
  },

  // === Developer (19) ===
  "json-formatter": {
    seoTitle: "JSON Formatter, Validator & Minifier Online (Local-Only)",
    seoDescription:
      "Format, pretty-print, validate, minify, or convert JSON to YAML locally in your browser with line-and-column error positions. Zero uploads.",
    instructions: [
      "Paste JSON (auto-format-on-paste available) or load a sample.",
      "Click Format, Minify, or convert directly to YAML.",
      "Fix syntax issues immediately using the line/column error pointer.",
    ],
    examples: [
      "Prettify minified API responses for debugging.",
      "Spot missing commas or trailing quotes with exact Line X, Column Y feedback.",
    ],
    faqs: [
      {
        question: "Is my JSON payload ever uploaded to a server?",
        answer:
          "No. Parsing and formatting run 100% locally in JavaScript inside your browser tab.",
      },
      {
        question: "Can it handle large JSON payloads?",
        answer:
          "Yes, with a friendly 1 MB performance advisory so your browser stays responsive on mobile.",
      },
    ],
  },
  "xml-formatter": {
    seoTitle: "XML Formatter & Structure Validator Online (Private)",
    seoDescription:
      "Beautify, indent, and validate XML tag structure cleanly in your browser using a safe pure-JS parser with zero server uploads.",
    instructions: [
      "Paste raw or minified XML markup.",
      "Click Format & Validate to indent nested tags and check matching closures.",
      "Copy or download the formatted XML output.",
    ],
    examples: ["Clean up sitemap.xml, SOAP payloads, or Android/Maven config XML."],
    faqs: [
      {
        question: "Is it safe to paste sensitive config XML?",
        answer: "Yes — formatting and validation execute completely locally in your browser.",
      },
      {
        question: "Does it catch unclosed or mismatched tags?",
        answer:
          "Yes. The pure-JS stack validator detects mismatched or unclosed elements and reports them clearly.",
      },
    ],
  },
  "yaml-formatter": {
    seoTitle: "YAML Formatter, Validator & YAML-to-JSON Converter",
    seoDescription:
      "Validate, normalize indentation, and convert YAML configs (Docker, Kubernetes, GitHub Actions) directly in your browser without uploads.",
    instructions: [
      "Paste YAML content into the editor.",
      "Format and validate indentation, mappings, and sequences.",
      "Copy or download the clean YAML result.",
    ],
    examples: ["Catch tab/indentation mistakes in GitHub Actions workflows or docker-compose.yml."],
    faqs: [
      {
        question: "Why does YAML fail on tabs?",
        answer:
          "The YAML specification forbids tab characters for indentation; use consistent 2-space indents.",
      },
      {
        question: "Does it upload my config files?",
        answer: "No. Everything runs locally via js-yaml in the browser.",
      },
    ],
  },
  "html-formatter": {
    seoTitle: "HTML Formatter & Beautifier Online (Client-Side)",
    seoDescription:
      "Prettify and properly indent raw or minified HTML markup right in your browser with js-beautify. Free, private, zero server uploads.",
    instructions: [
      "Paste raw or minified HTML into the editor.",
      "Click Format to apply clean nested indentation.",
      "Copy or download the beautified HTML file.",
    ],
    examples: ["Inspect minified email HTML templates or copied DOM snippets cleanly."],
    faqs: [
      {
        question: "Does this execute scripts inside my HTML?",
        answer: "No. Input is treated strictly as plain text — never rendered or executed.",
      },
      {
        question: "Can I download the formatted result?",
        answer: "Yes. Click Download to save as an .html file locally.",
      },
    ],
  },
  "css-formatter": {
    seoTitle: "CSS Formatter, Beautifier & Minifier Online",
    seoDescription:
      "Beautify minified stylesheets or compress CSS locally in your browser with fast linear minification. No upload, no login.",
    instructions: [
      "Paste CSS rules into the input box.",
      "Choose Format to expand with clean indentation or Minify to shrink bytes.",
      "Copy or download the output stylesheet.",
    ],
    examples: ["Read minified vendor CSS snippets or shrink inline styles for email templates."],
    faqs: [
      {
        question: "Does minifying break CSS custom properties?",
        answer:
          "No. Safe whitespace and comment removal preserves CSS variables and selector specificity.",
      },
      {
        question: "Is my CSS uploaded anywhere?",
        answer: "No. Formatting runs completely client-side.",
      },
    ],
  },
  "javascript-formatter": {
    seoTitle: "JavaScript Formatter & Beautifier Online (Local-Only)",
    seoDescription:
      "Format and indent messy or minified JavaScript/JSON snippets locally in your browser using js-beautify. No execution, no server upload.",
    instructions: [
      "Paste JavaScript code into the editor.",
      "Click Format to indent blocks, callbacks, and object literals.",
      "Copy or download the formatted .js file.",
    ],
    examples: ["Make minified third-party snippet logic readable during debugging."],
    faqs: [
      {
        question: "Does this run my pasted JavaScript?",
        answer:
          "Never. It only parses formatting whitespace as text — zero eval() or script execution.",
      },
      {
        question: "Can I format TypeScript-like snippets too?",
        answer:
          "Simple JS/TS formatting works cleanly for indentation; use Prettier locally for full AST TS rules.",
      },
    ],
  },
  "sql-formatter": {
    seoTitle: "SQL Formatter Online — MySQL, PostgreSQL & SQLite",
    seoDescription:
      "Beautify complex SELECT, JOIN, CTE, and CREATE queries with clean indentation and keyword casing right inside your browser.",
    instructions: [
      "Paste any raw or single-line SQL query.",
      "Click Format to align SELECT, FROM, JOIN, WHERE, and GROUP BY clauses.",
      "Copy or download the readable SQL query.",
    ],
    examples: ["Untangle single-line ORM logs into clean multi-line queries for review."],
    faqs: [
      {
        question: "Does my SQL query leave my browser?",
        answer: "No. Formatting uses sql-formatter entirely inside your browser.",
      },
      {
        question: "Which SQL dialects work?",
        answer: "Standard ANSI SQL, MySQL, PostgreSQL, SQLite, and common JOIN/CTE syntax.",
      },
    ],
  },
  "markdown-editor": {
    seoTitle: "Markdown Editor & Live Preview — Safe Sanitized HTML",
    seoDescription:
      "Write Markdown with side-by-side sanitized live HTML preview (DOMPurify). Export .md or copy rendered output without any login or upload.",
    instructions: [
      "Type or paste Markdown syntax on the left editor pane.",
      "Inspect the live sanitized HTML preview beside it.",
      "Download as .md or copy the raw Markdown/HTML.",
    ],
    examples: ["Draft GitHub README.md sections, release notes, or technical documentation."],
    faqs: [
      {
        question: "Is the preview safe against XSS?",
        answer:
          "Yes. Rendered HTML is strictly sanitized with DOMPurify before displaying in the preview pane.",
      },
      {
        question: "Does it support tables and fenced code blocks?",
        answer: "Yes — GitHub Flavored Markdown tables, lists, headings, and code blocks render.",
      },
    ],
  },
  "base64-encoder-decoder": {
    seoTitle: "Base64 Encoder & Decoder Online (UTF-8 Safe, Private)",
    seoDescription:
      "Encode text to Base64 or decode Base64 strings back to UTF-8 text locally in your browser with emoji and Unicode support.",
    instructions: [
      "Paste plain text to encode or Base64 text to decode.",
      "Click Encode or Decode — UTF-8 multibyte characters work cleanly.",
      "Copy the verified output with one click.",
    ],
    examples: ["Inspect non-secret Basic header formats or decode embedded data strings."],
    faqs: [
      {
        question: "Is Base64 encryption?",
        answer:
          "No. Base64 is reversible encoding for safe transport, not security. Never treat it as encrypted.",
      },
      {
        question: "Does it support Hindi/Unicode/emoji text?",
        answer: "Yes — UTF-8 byte conversion preserves non-ASCII characters accurately.",
      },
    ],
  },
  "url-encoder-decoder": {
    seoTitle: "URL Encoder & Decoder Online — encodeURIComponent",
    seoDescription:
      "Safely percent-encode query parameters and special characters or decode encoded URLs locally in your browser. Zero uploads.",
    instructions: [
      "Paste a URL, query parameter value, or percent-encoded string.",
      "Click Encode or Decode to transform reserved characters.",
      "Copy the safe URL string for APIs or links.",
    ],
    examples: ["Encode spaces and symbols in redirect or UTM query strings safely."],
    faqs: [
      {
        question: "Does it decode %20 and special UTF-8 sequences?",
        answer: "Yes. Standard percent-encoded UTF-8 sequences decode back cleanly.",
      },
      {
        question: "What if the encoded string is malformed?",
        answer: "Malformed % escapes trigger a friendly error instead of crashing the page.",
      },
    ],
  },
  "uuid-generator": {
    seoTitle: "UUID v4 Generator Online — Bulk Cryptographic IDs",
    seoDescription:
      "Generate single or bulk RFC-4122 random UUID v4 identifiers using your browser's crypto.randomUUID() API. Private, instant, copy all.",
    instructions: [
      "Choose how many UUIDs to generate (1 to bulk list).",
      "Toggle uppercase or no-hyphens formatting if needed.",
      "Click Generate and copy one or all UUIDs.",
    ],
    examples: ["Generate mock database primary keys, request trace IDs, or fixture IDs."],
    faqs: [
      {
        question: "Are generated UUIDs cryptographically random?",
        answer:
          "Yes. Generation uses the browser Web Crypto API (crypto.randomUUID() / getRandomValues()).",
      },
      {
        question: "Are generated IDs logged anywhere?",
        answer: "No. Every UUID is generated solely inside your device memory.",
      },
    ],
  },
  "hash-generator": {
    seoTitle: "SHA-256 & SHA-512 Hash Generator Online (Web Crypto)",
    seoDescription:
      "Compute cryptographic SHA-1, SHA-256, SHA-384, and SHA-512 digests locally using Web Crypto subtle.digest(). Fast, private, zero uploads.",
    instructions: [
      "Type or paste the text string to hash.",
      "Inspect hex digests generated locally via Web Crypto.",
      "Copy the checksum you need.",
    ],
    examples: ["Verify integrity checksums or compare deterministic test fixture digests."],
    faqs: [
      {
        question: "Should I use SHA-256 alone to store passwords?",
        answer:
          "No. Passwords require salted slow KDFs like Argon2, scrypt, or bcrypt — never raw SHA hashes.",
      },
      {
        question: "Does my input leave my device?",
        answer: "Never. Web Crypto hashes directly inside your browser.",
      },
    ],
  },
  "regex-tester": {
    seoTitle: "Regex Tester & Match Highlighter Online (JavaScript)",
    seoDescription:
      "Test JavaScript regular expressions live with flags (g, i, m, s), highlighted matches, capture groups, and clear invalid-pattern errors.",
    instructions: [
      "Enter a regular expression pattern and select flags (g, i, m).",
      "Paste sample text to test against.",
      "Review highlighted matches and capture groups in real time.",
    ],
    examples: ["Validate email-like strings, ISO dates (\\d{4}-\\d{2}-\\d{2}), or log lines."],
    faqs: [
      {
        question: "Which regex flavor is used?",
        answer: "Native JavaScript RegExp (ECMAScript) syntax inside your browser.",
      },
      {
        question: "What happens if my pattern has a syntax error?",
        answer: "An inline alert explains the regex syntax error cleanly without freezing.",
      },
    ],
  },
  "cron-expression-builder": {
    seoTitle: "Cron Expression Builder & Plain-English Explainer",
    seoDescription:
      "Build 5-field cron schedules visually (minute, hour, day, month, weekday) and read plain-English explanations like 'every 15 minutes'.",
    instructions: [
      "Enter a 5-field cron expression or click a quick preset.",
      "Read the plain-English schedule description.",
      "Copy the verified expression into your scheduler or CI workflow.",
    ],
    examples: ["*/15 * * * * → runs every 15 minutes.", "0 9 * * 1-5 → 9:00 AM Mon–Fri."],
    faqs: [
      {
        question: "Does it support step expressions like */15?",
        answer: "Yes — minute and hour step patterns explain clearly in plain English.",
      },
      {
        question: "Are cron times in UTC or local time?",
        answer:
          "That depends on your target scheduler (Linux cron, GitHub Actions, etc.) — check its timezone setting.",
      },
    ],
  },
  "unix-timestamp-converter": {
    seoTitle: "Unix Timestamp Converter — Epoch Seconds/ms to Date",
    seoDescription:
      "Convert Unix epoch timestamps (seconds or milliseconds) to UTC & local date strings, or pick a date/time to get its epoch value.",
    instructions: [
      "Paste a Unix timestamp (10-digit seconds or 13-digit ms) to inspect human dates.",
      "Or pick a calendar date & time below to generate its epoch seconds.",
      "Copy UTC, ISO 8601, or local timestamps immediately.",
    ],
    examples: ["Check JWT exp/iat epoch claims or debug server log timestamps quickly."],
    faqs: [
      {
        question: "How do I tell seconds from milliseconds?",
        answer: "Current Unix timestamps have 10 digits in seconds and 13 digits in milliseconds.",
      },
      {
        question: "Does it show both UTC and my local timezone?",
        answer: "Yes — both outputs display side by side for quick verification.",
      },
    ],
  },
  "color-picker": {
    seoTitle: "Color Picker & HEX / RGB / HSL Converter Online",
    seoDescription:
      "Pick any color visually and convert instantly between HEX, RGB, and HSL formats with contrast preview. Copy CSS-ready color values in one tap.",
    instructions: [
      "Use the visual swatch or type a HEX, RGB, or HSL color.",
      "Copy exact converted values in CSS-ready syntax.",
      "Check foreground legibility against light and dark sample badges.",
    ],
    examples: ["Convert brand hex #0f4c81 to RGB (15, 76, 129) or HSL for Tailwind/CSS tokens."],
    faqs: [
      {
        question: "Does it support 3-digit shorthand HEX?",
        answer: "Enter full 6-digit HEX (e.g. #0f4c81) for exact channel values.",
      },
      {
        question: "Can I check text readability quickly?",
        answer: "Yes — inspect light and dark text chips directly on the selected swatch.",
      },
    ],
  },
  "qr-code-generator": {
    seoTitle: "QR Code Generator Online — Download PNG (No Upload)",
    seoDescription:
      "Generate crisp QR codes for URLs, plain text, email, or Wi-Fi notes directly inside your browser and download PNG instantly. No expiry or tracking.",
    instructions: [
      "Enter a website URL, text note, or contact string.",
      "Preview the crisp QR code live on canvas.",
      "Download as a high-resolution PNG file.",
    ],
    examples: ["Create a permanent link QR code for a slide deck, event poster, or business card."],
    faqs: [
      {
        question: "Do generated QR codes expire?",
        answer:
          "Never. They encode your raw text/URL directly as a static QR code with zero redirect tracking.",
      },
      {
        question: "Is my Wi-Fi password or text sent to a server?",
        answer: "No. QR generation happens 100% locally via the browser canvas.",
      },
    ],
  },
  "csv-to-json-converter": {
    seoTitle: "CSV to JSON & JSON to CSV Converter Online (Private)",
    seoDescription:
      "Convert CSV spreadsheets to structured JSON arrays or flatten JSON back into downloadable CSV locally in your browser. Zero uploads.",
    instructions: [
      "Choose CSV → JSON or JSON → CSV mode.",
      "Paste data (quoted commas handled cleanly).",
      "Copy or download the converted JSON/CSV output.",
    ],
    examples: ["Convert exported spreadsheet contacts into seed JSON for app testing."],
    faqs: [
      {
        question: "Does it handle quoted fields containing commas?",
        answer: "Yes. Standard quoted CSV fields are parsed properly without splitting mid-value.",
      },
      {
        question: "Is my spreadsheet uploaded?",
        answer: "No. Conversion executes purely inside your browser memory.",
      },
    ],
  },
  "text-diff-tool": {
    seoTitle: "Text Diff Checker — Compare Two Texts Line by Line",
    seoDescription:
      "Compare two text, JSON, or code snippets side by side with clear added and removed line highlights directly in your browser. Private, no upload.",
    instructions: [
      "Paste the original text on the left and the modified text on the right.",
      "Scan highlighted additions and deletions line by line.",
      "Use Clear/Reset to compare another pair quickly.",
    ],
    examples: [
      "Spot subtle config differences between staging and production .env examples.",
      "Review contract or essay revisions before finalizing.",
    ],
    faqs: [
      {
        question: "Is my text sent to any server for diffing?",
        answer: "No. Diff computation uses the local diff library inside your browser.",
      },
      {
        question: "Are changes only distinguished by color?",
        answer: "No — removed lines also show strikethrough styling for accessible clarity.",
      },
    ],
  },

  // === Documents / PDF / Image / Text (15) ===
  "pdf-merge": {
    seoTitle: "Merge PDF Online Free — Combine PDFs Privately (No Upload)",
    seoDescription:
      "Combine multiple PDF files into one document directly inside your browser with drag-and-drop reordering and page counts. Zero server uploads.",
    instructions: [
      "Drop or select 2+ PDF files from your device.",
      "Reorder files using Up/Down controls and verify page counts.",
      "Click Merge PDFs to download the combined file locally.",
    ],
    examples: [
      "Combine scanned ID pages and certificates into one PDF application packet.",
      "Merge monthly PDF statements for personal bookkeeping.",
    ],
    faqs: [
      {
        question: "Are my PDFs uploaded to a server?",
        answer:
          "Never. pdf-lib merges bytes entirely in your browser memory — zero uploads, zero retention.",
      },
      {
        question: "What file size limit applies?",
        answer:
          "Files up to 25 MB each are supported safely in modern desktop and mobile browsers.",
      },
    ],
  },
  "pdf-split": {
    seoTitle: "Split PDF Online — Separate Pages into ZIP (No Upload)",
    seoDescription:
      "Split a PDF into individual pages or custom page ranges and download all outputs in one ZIP file — processed 100% locally in your browser.",
    instructions: [
      "Drop or select a PDF file (up to 25 MB).",
      "Choose custom ranges or split every page individually.",
      "Download the combined ZIP archive directly from your browser.",
    ],
    examples: ["Split a 20-page scan into separate single-page PDFs packaged in one .zip."],
    faqs: [
      {
        question: "How are multiple split files downloaded?",
        answer:
          "They are bundled locally into one clean ZIP file so you don't get flooded with 20 separate pop-ups.",
      },
      {
        question: "Does it reject invalid or renamed non-PDF files?",
        answer: "Yes — empty files and files without the %PDF- magic header are rejected safely.",
      },
    ],
  },
  "pdf-compressor": {
    seoTitle: "Compress PDF Online — Reduce PDF File Size Privately",
    seoDescription:
      "Shrink PDF size locally in your browser with lossless cleanup or Balanced/Small/Tiny Scan rasterization modes. Zero server uploads.",
    instructions: [
      "Select a PDF file (note: >10 MB scanned PDFs work best on desktop RAM).",
      "Choose Lossless cleanup or Balanced/Small/Tiny Scan quality.",
      "Compare before/after bytes and download the smaller PDF.",
    ],
    examples: ["Reduce scanned certificate PDFs below 1 MB for government or job portals."],
    faqs: [
      {
        question: "Will rasterized scan modes keep text selectable?",
        answer:
          "Balanced/Small/Tiny Scan flatten pages as compressed images for maximum size reduction; Lossless mode preserves vector text.",
      },
      {
        question: "Is my file uploaded anywhere?",
        answer: "No. Compression runs 100% locally on your device.",
      },
    ],
  },
  "pdf-page-extractor": {
    seoTitle: "Extract Pages from PDF Online — Free & Local-Only",
    seoDescription:
      "Pick exact PDF page numbers or ranges (e.g. 1, 3-5) and export a new smaller PDF right inside your browser without uploading files.",
    instructions: [
      "Select your source PDF file.",
      "Enter specific pages or ranges like 1, 3-5.",
      "Download the extracted PDF instantly.",
    ],
    examples: ["Pull only pages 2–4 out of a 40-page brochure to share quickly."],
    faqs: [
      {
        question: "Does it modify my original PDF?",
        answer: "No — your original file on disk stays untouched; a new PDF download is created.",
      },
      {
        question: "Are out-of-range page numbers handled safely?",
        answer: "Yes. Invalid page selections show a clear error message before generating.",
      },
    ],
  },
  "pdf-rotator": {
    seoTitle: "Rotate PDF Pages Online — Fix Upside-Down Scans Locally",
    seoDescription:
      "Rotate PDF pages by 90°, 180°, or 270° locally in your browser and save the straightened PDF immediately. No watermark, no upload.",
    instructions: [
      "Upload a sideways or upside-down PDF locally.",
      "Select rotation angle (90°, 180°, or 270°).",
      "Download the permanently rotated PDF.",
    ],
    examples: ["Straighten landscape receipts scanned sideways before submitting reports."],
    faqs: [
      {
        question: "Does rotation stay permanent in other PDF viewers?",
        answer: "Yes — the updated page rotation angle is written right into the downloaded PDF.",
      },
      {
        question: "Is any watermark added?",
        answer: "Never. Downloaded PDFs are clean and unaltered.",
      },
    ],
  },
  "image-to-pdf": {
    seoTitle: "Images to PDF Converter — PNG, JPEG & WebP to PDF Locally",
    seoDescription:
      "Convert one or multiple PNG, JPEG, or WebP images into a clean multi-page PDF document right inside your browser with magic-byte safety checks.",
    instructions: [
      "Drop or choose PNG, JPEG, or WebP images.",
      "Order the images as you want them to appear in the PDF.",
      "Click Create PDF and download immediately.",
    ],
    examples: ["Turn photographed notes or receipts into one single shareable PDF."],
    faqs: [
      {
        question: "Which image formats are accepted?",
        answer: "Only verified PNG, JPEG, and WebP files (checked by magic bytes for safety).",
      },
      {
        question: "Are photos uploaded to any cloud server?",
        answer: "Never. Conversion runs strictly inside your browser tab.",
      },
    ],
  },
  "pdf-to-image": {
    seoTitle: "PDF to Image Converter — Export PDF Pages as PNG/JPEG ZIP",
    seoDescription:
      "Render PDF pages to crisp PNG or JPEG images using our self-hosted local pdf.js worker. Pick page ranges and download all as one ZIP.",
    instructions: [
      "Select a PDF file (processed via self-hosted pdf.worker.min.mjs).",
      "Pick output format (PNG or JPEG) and page range.",
      "Download individual images or all pages in one ZIP archive.",
    ],
    examples: ["Convert slides or certificate PDFs into images ready for WhatsApp or slides."],
    faqs: [
      {
        question: "Does PDF to Image work offline after load?",
        answer: "Yes — the pdf.js worker is self-hosted locally and files never leave your device.",
      },
      {
        question: "Why pick JPEG vs PNG?",
        answer:
          "PNG stays razor-sharp for text and diagrams; JPEG creates smaller files for photo-heavy scans.",
      },
    ],
  },
  "image-compressor": {
    seoTitle: "Image Compressor Online — Target KB, UPSC/SSC/Passport Presets",
    seoDescription:
      "Compress JPEG, PNG, or WebP images privately to an exact target KB size with one-click UPSC, SSC, and Passport Seva photo/signature presets.",
    instructions: [
      "Select a PNG, JPEG, or WebP image (preview renders safely on canvas).",
      "Pick a quality slider, target KB size, or an exam/passport preset.",
      "Compare before/after sizes and download immediately.",
    ],
    examples: [
      "Fit a signature image neatly inside 10–20 KB for SSC or 20–200 KB for UPSC forms.",
      "Shrink large mobile photos before emailing or uploading to portals.",
    ],
    faqs: [
      {
        question: "Does it upload my photo or signature anywhere?",
        answer:
          "Never. Decoding, binary-search KB compression, and canvas export happen 100% on your device.",
      },
      {
        question: "Why does it warn if output is below minimum KB?",
        answer:
          "Some exam portals reject files that are too small as well as too large — the warning helps you adjust quality or dimensions.",
      },
    ],
  },
  "image-resizer": {
    seoTitle: "Image Resizer Online — Resize by Pixels with Aspect Lock",
    seoDescription:
      "Resize PNG, JPEG, or WebP images to exact pixel width and height privately in your browser with optional aspect-ratio lock and live preview.",
    instructions: [
      "Pick a PNG, JPEG, or WebP image.",
      "Enter desired pixel width or height (aspect lock keeps proportions).",
      "Download the resized image cleanly.",
    ],
    examples: ["Resize photos to 1200×630 for social previews or exact portal pixel specs."],
    faqs: [
      {
        question: "Will resizing distort my photo?",
        answer:
          "Keep aspect-ratio lock enabled to scale proportionally without stretching faces or logos.",
      },
      {
        question: "Is my image saved on a server?",
        answer: "No — resizing uses the local HTML5 Canvas API.",
      },
    ],
  },
  "image-cropper": {
    seoTitle: "Image Cropper Online — Drag-to-Crop & Square/Passport Ratios",
    seoDescription:
      "Crop PNG, JPEG, or WebP images locally with mouse or touch drag-to-move crop box, pixel offsets, and instant preview. Zero uploads.",
    instructions: [
      "Select a verified PNG, JPEG, or WebP image.",
      "Drag the highlighted crop box (touch or mouse) or adjust X/Y/W/H pixels.",
      "Click Process & Download to save the cropped image.",
    ],
    examples: ["Crop a crisp passport photo or remove excess margins around a signature scan."],
    faqs: [
      {
        question: "Does the crop box work on phone touchscreens?",
        answer: "Yes — pointer events support both mouse and touch dragging smoothly.",
      },
      {
        question: "Are my uploads sent to any server?",
        answer: "Never. Everything decodes and renders onto an in-browser canvas.",
      },
    ],
  },
  "image-format-converter": {
    seoTitle: "Image Format Converter — PNG, JPEG & WebP Locally",
    seoDescription:
      "Convert images between PNG, JPEG, and WebP formats privately in your browser with quality control and exact byte comparison.",
    instructions: [
      "Upload a PNG, JPEG, or WebP image locally.",
      "Pick the desired target format and quality.",
      "Compare file size before downloading.",
    ],
    examples: ["Convert large PNG screenshots into compact WebP or portal-friendly JPEG files."],
    faqs: [
      {
        question: "What happens to PNG transparency when converting to JPEG?",
        answer:
          "JPEG does not support transparency, so transparent pixels flatten onto a clean background.",
      },
      {
        question: "Is WebP smaller than JPEG?",
        answer:
          "Usually yes — WebP often reduces file size significantly at similar visual quality.",
      },
    ],
  },
  "word-counter": {
    seoTitle: "Word & Character Counter — Sentences, Paragraphs & Reading Time",
    seoDescription:
      "Count words, characters (with/without spaces), sentences, paragraphs, reading time, and speaking time live in your browser. Private, no signup.",
    instructions: [
      "Type or paste your draft into the text area.",
      "Read live word, character, sentence, paragraph, and time counts.",
      "Copy your text or jump straight to Text Cleanup when editing.",
    ],
    examples: [
      "Check bio character limits, essay word targets, or speech duration (~130–200 wpm).",
    ],
    faqs: [
      {
        question: "Does it count characters without spaces?",
        answer: "Yes — both total characters and characters excluding spaces display together.",
      },
      {
        question: "Is my draft saved or uploaded?",
        answer: "No. Everything is analyzed strictly locally inside your browser.",
      },
    ],
  },
  "duplicate-line-remover": {
    seoTitle: "Remove Duplicate Lines Online — Case-Sensitive Option",
    seoDescription:
      "Deduplicate email lists, logs, tags, or CSV lines instantly in your browser with optional case-sensitivity and count of removed duplicates.",
    instructions: [
      "Paste a list with one item per line.",
      "Toggle Case sensitive if 'Apple' and 'apple' should stay separate.",
      "Click Remove Duplicates and copy the clean list.",
    ],
    examples: ["Clean duplicate keywords, tags, or SKUs before importing to a spreadsheet."],
    faqs: [
      {
        question: "Does it preserve the original line order?",
        answer: "Yes — the first occurrence of each line stays in its original order.",
      },
      {
        question: "Is my list sent to any server?",
        answer: "Never. Processing runs 100% client-side.",
      },
    ],
  },
  "text-cleanup": {
    seoTitle: "Text Cleanup Tool — Strip HTML, Extra Spaces & Line Breaks",
    seoDescription:
      "Clean messy copied text locally: collapse extra spaces, remove blank lines or PDF line breaks, trim lines, and strip HTML tags safely.",
    instructions: [
      "Paste messy text copied from PDFs, emails, or web pages.",
      "Click one or more cleanup actions (spaces, blank lines, line breaks, strip HTML).",
      "Copy the clean result or open it directly in Word Counter.",
    ],
    examples: ["Fix awkward hard line breaks after copying paragraphs out of a PDF document."],
    faqs: [
      {
        question: "How safely are HTML tags stripped?",
        answer:
          "It uses a linear depth-tracking parser rather than fragile single-pass regexes to strip nested tags cleanly.",
      },
      {
        question: "Can I clean text without creating an account?",
        answer: "Yes — everything runs instantly with zero login.",
      },
    ],
  },
  "text-case-converter": {
    seoTitle: "Text Case Converter — Title, Sentence, camelCase & snake_case",
    seoDescription:
      "Convert text instantly to UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, or tOGGLE cASE.",
    instructions: [
      "Paste or type text into the input box.",
      "Click the target case button to transform immediately.",
      "Copy the converted string with one tap.",
    ],
    examples: ["Fix accidentally typed CAPS LOCK paragraphs or convert titles to URL kebab-case."],
    faqs: [
      {
        question: "Does it support programmer naming styles?",
        answer: "Yes — camelCase, PascalCase, snake_case, and kebab-case are built right in.",
      },
      {
        question: "Is my input text kept private?",
        answer: "Yes — zero network calls are made during transformation.",
      },
    ],
  },

  // === Education (6) ===
  "marks-calculator": {
    seoTitle: "Marks Percentage & Subject Average Calculator",
    seoDescription:
      "Calculate total marks, overall percentage, highest/lowest score, and subject average across exams with editable subject rows.",
    formula: "Percentage = (Σ Obtained ÷ Σ Max Marks) × 100.",
    instructions: [
      "Enter marks obtained and maximum marks for each subject.",
      "Add or remove rows to match your exam structure.",
      "Review total score, percentage, and average instantly.",
    ],
    examples: ["Check 5-subject board exam marks out of 500 with instant average and percentage."],
    faqs: [
      {
        question: "Can different subjects have different max marks?",
        answer: "Yes — enter each subject's exact maximum marks independently.",
      },
      {
        question: "Does it calculate CGPA too?",
        answer: "Use the CGPA Calculator for credit-weighted or board multiplier conversions.",
      },
    ],
  },
  "grade-calculator": {
    seoTitle: "Grade Calculator — Configurable Grading Scale & Thresholds",
    seoDescription:
      "Map student scores to letter grades using an editable grading scale (A+/A/B/C/D/F) that adapts to any school, college, or board.",
    instructions: [
      "Enter student percentage or adjust grade cut-off thresholds.",
      "Read the matching letter grade and pass/fail status immediately.",
      "Verify final official grades against your institution's rubric.",
    ],
    examples: ["Customize A ≥ 90%, B ≥ 80% or match your university's published rubric."],
    faqs: [
      {
        question: "Are grade thresholds fixed?",
        answer: "No — edit thresholds to match your specific board or college policy.",
      },
      {
        question: "Is this official certification?",
        answer:
          "No. It is a convenient reference tool — confirm transcripts with your institution.",
      },
    ],
  },
  "gpa-calculator": {
    seoTitle: "GPA Calculator — Credit-Weighted Semester GPA",
    seoDescription:
      "Calculate credit-weighted semester GPA on a customizable scale (10-point or 4-point) with dynamic course rows. Free, private, no login.",
    formula: "GPA = Σ(Credits × Grade Points) ÷ Σ Credits.",
    instructions: [
      "Enter credits and grade points for each course.",
      "Add or remove courses to match your semester.",
      "Read total credits and exact weighted GPA.",
    ],
    examples: ["Compute a 10-point engineering SGPA or 4-point US-style semester GPA."],
    faqs: [
      {
        question: "Does this support both 10-point and 4-point scales?",
        answer:
          "Yes — enter grade points according to whichever scale your university uses (e.g. 0–10 or 0–4).",
      },
      {
        question: "What if credits are zero?",
        answer: "Total credits must be above zero to calculate a weighted average.",
      },
    ],
  },
  "cgpa-calculator": {
    seoTitle: "CGPA to Percentage Calculator — Editable Multiplier",
    seoDescription:
      "Convert CGPA to percentage using your university's multiplier (9.5 CBSE, 10, 8.9, or custom) or compute cumulative CGPA across semesters.",
    formula: "Percentage ≈ CGPA × Institutional Multiplier (default 9.5; editable).",
    instructions: [
      "Enter your CGPA (or semester GPAs).",
      "Confirm or change the multiplier published by your board/university.",
      "Read estimated percentage immediately.",
    ],
    examples: ["CBSE example: 8.6 CGPA × 9.5 = 81.7%."],
    faqs: [
      {
        question: "Is the 9.5 multiplier universal?",
        answer:
          "No! Different universities (VTU, Anna, Mumbai, SPPU, CBSE) use different official formulas. Always enter your institution's exact published formula.",
      },
      {
        question: "Is my academic record saved?",
        answer: "No — everything calculates strictly in your browser.",
      },
    ],
  },
  "study-timetable": {
    seoTitle: "Study & Class Timetable Builder — Printable & Saved Locally",
    seoDescription:
      "Build a weekly study or class timetable directly in your browser with editable slots, local autosave, optional sync, and clean print layout.",
    instructions: [
      "Click any period/day cell to type subjects or revision blocks.",
      "Changes save automatically in your browser (or synced account).",
      "Use Print / Save PDF for a clean wall-ready schedule.",
    ],
    examples: ["Create a balanced weekly exam-revision timetable covering tough topics first."],
    faqs: [
      {
        question: "Does my timetable stay saved next time I open the page?",
        answer: "Yes — it persists in localStorage, or across devices if you sign in optionally.",
      },
      {
        question: "Can I scroll horizontally on small phones?",
        answer:
          "Yes — the timetable sits inside a keyboard-focusable horizontal scroll region with zero page overflow.",
      },
    ],
  },
  "scientific-calculator": {
    seoTitle: "Scientific Calculator Online — sin, cos, log, sqrt & Powers",
    seoDescription:
      "Evaluate math expressions with trig functions (sin, cos, tan), sqrt, log, ln, powers, and parentheses safely in your browser. Zero tracking.",
    instructions: [
      "Type a math expression directly or click keypad buttons.",
      "Check the evaluated result immediately.",
      "Copy the answer or clear to run another expression.",
    ],
    examples: ["Evaluate sin(30) + sqrt(144) * 2 = 24.5 (degree trig support)."],
    faqs: [
      {
        question: "Are trig functions in degrees or radians?",
        answer: "Degree mode matches standard classroom expectations (e.g., sin(30) = 0.5).",
      },
      {
        question: "Does it use unsafe eval()?",
        answer: "No — expressions are parsed safely by a dedicated mathematical parser.",
      },
    ],
  },

  // === Finance (6) ===
  "monthly-budget-planner": {
    seoTitle: "Monthly & Household Budget Planner — Live Balance",
    seoDescription:
      "Plan monthly income against essential, discretionary, and savings line items with live unallocated balance, copy summary, print PDF, and reset.",
    formula: "Remaining = Monthly Income − Σ Planned Expenses & Savings.",
    instructions: [
      "Enter your monthly income.",
      "Edit, add, or remove Essential, Discretionary, and Savings line items.",
      "Review unallocated cash, copy summary, or Print / Save PDF.",
    ],
    examples: [
      "Plan ₹80,000 take-home pay across rent, groceries, utilities, leisure, and savings.",
    ],
    faqs: [
      {
        question: "Is my salary or budget stored remotely?",
        answer: "No. Budget figures stay in your browser only — never transmitted anywhere.",
      },
      {
        question: "What if spending exceeds income?",
        answer: "The summary switches clearly to show 'Over Budget By' so you can rebalance.",
      },
    ],
  },
  "expense-splitter": {
    seoTitle: "Group Expense Settlement Splitter — Fewest Trip Transfers",
    seoDescription:
      "Enter who paid what on a group trip, wedding, or shared flat and compute the exact minimum number of who-pays-whom settlement transfers.",
    formula: "Balance_i = Paid_i − (Total Spend ÷ Group Size) · Greedy min-transfer matching.",
    instructions: [
      "Add each participant's name and total amount they paid.",
      "Check total group spend and equal per-person share.",
      "Copy the minimum settlement instructions to share with your group.",
    ],
    examples: [
      "Asha paid ₹3,000, Rohan ₹1,200, Meera ₹600 → exact shortest payback list (equal share ₹1,600).",
    ],
    faqs: [
      {
        question: "How is this different from Bill Splitter & Tip Calculator?",
        answer:
          "Use this for multi-payer group trips or flatmates where everyone paid different bills. Use Bill Splitter for one single restaurant bill with tip.",
      },
      {
        question: "Does it minimize how many UPI/bank transfers are needed?",
        answer: "Yes — it matches largest debtors to largest creditors to reduce transfer count.",
      },
    ],
  },
  "profit-margin-calculator": {
    seoTitle: "Profit, Margin & Markup Calculator — Cost vs Selling Price",
    seoDescription:
      "Calculate gross profit, profit margin %, and markup / ROI % side by side from unit cost and selling price. Free, private, instant.",
    formula:
      "Profit = Price − Cost · Margin% = (Profit / Price) × 100 · Markup% = (Profit / Cost) × 100.",
    instructions: [
      "Enter Unit Cost (or expenses) and Selling Price (or revenue).",
      "Inspect Profit/Loss, Margin %, and Markup % simultaneously.",
      "Copy the breakdown or Reset to test another pricing scenario.",
    ],
    examples: ["Cost ₹800, Selling Price ₹1,200 → Profit ₹400, Margin 33.33%, Markup 50%."],
    faqs: [
      {
        question: "Why are Margin and Markup different?",
        answer:
          "Margin divides profit by selling price; markup divides profit by cost. A 50% markup equals a 33.33% margin.",
      },
      {
        question: "Does this include GST or income tax?",
        answer:
          "No — it calculates simple pre-tax arithmetic on the cost and revenue values you supply.",
      },
    ],
  },
  "break-even-calculator": {
    seoTitle: "Break-Even Point Calculator — Units & Revenue Needed",
    seoDescription:
      "Find the exact units and sales revenue required to cover fixed and variable costs, plus contribution margin per unit. Free & private.",
    formula: "Break-Even Units = ⌈Fixed Costs ÷ (Selling Price − Variable Cost)⌉.",
    instructions: [
      "Enter total fixed costs (rent, software, salaries).",
      "Enter selling price per unit and variable cost per unit.",
      "Check break-even unit count, revenue, and contribution per unit.",
    ],
    examples: [
      "₹1,00,000 fixed, ₹500 price, ₹300 variable → 500 units (₹2,50,000 revenue) to break even.",
    ],
    faqs: [
      {
        question: "What if selling price is less than or equal to variable cost?",
        answer:
          "You lose money on each unit sold, so a break-even alert displays until price exceeds variable cost.",
      },
      {
        question: "Does this constitute financial advice?",
        answer: "No — it provides planning arithmetic only.",
      },
    ],
  },
  "electricity-bill-estimator": {
    seoTitle: "Electricity Bill Estimator — Monthly kWh & Appliance Cost",
    seoDescription:
      "Estimate monthly electricity units (kWh) and bill across AC, fridge, fans, and LED lights using your local tariff rate per unit.",
    formula: "Monthly kWh = (Watts × Hours/Day × Qty × 30) ÷ 1,000 · Bill = kWh × Rate.",
    instructions: [
      "Enter your electricity tariff rate per kWh/unit.",
      "Adjust wattage, daily usage hours, and quantity for each appliance.",
      "Review total monthly kWh, estimated bill, and copy or print.",
    ],
    examples: ["1.5T AC (1500W × 6 hrs/day × 30) ≈ 270 kWh/month."],
    faqs: [
      {
        question: "Why might my real utility bill differ?",
        answer:
          "Actual bills often include slab tariffs, fixed meter charges, fuel adjustments, and taxes not reflected in a single flat rate.",
      },
      {
        question: "Do inverter ACs run at full wattage constantly?",
        answer:
          "No — enter average running wattage rather than peak startup wattage for closer estimates.",
      },
    ],
  },
  "fuel-cost-calculator": {
    seoTitle: "Fuel Cost & Trip Mileage Calculator (km, km/L, Price)",
    seoDescription:
      "Calculate total petrol/diesel trip cost, litres needed, and cost per kilometre from distance, vehicle mileage, and local fuel price.",
    formula: "Litres = Distance ÷ Mileage · Total Cost = Litres × Fuel Price.",
    instructions: [
      "Enter trip distance in km, vehicle mileage (km/L), and fuel price per litre.",
      "Read litres required, total fuel spend, and exact cost per km.",
      "Copy the estimate when splitting road-trip costs.",
    ],
    examples: ["250 km at 18 km/L and ₹104/L = 13.89 L costing ₹1,444.44 (₹5.78/km)."],
    faqs: [
      {
        question: "Does this calculate tolls or maintenance?",
        answer:
          "No — add tolls and parking separately using the Expense Splitter or Budget Planner.",
      },
      {
        question: "Should I double distance for a round trip?",
        answer: "Yes — enter total round-trip distance to estimate full fuel spend.",
      },
    ],
  },

  // === Writing (1) ===
  "writing-templates": {
    seoTitle: "Free Writing & Document Templates — Live-Filled & Copyable",
    seoDescription:
      "Fill and copy 13 practical templates: professional emails, leave requests, meeting agendas/minutes, cover letter, resume, bio, lesson plan, and exam header.",
    instructions: [
      "Choose a template from Email, HR/Leave, Meetings, Career, or Education.",
      "Type your name, recipient, role, topic, and date to live-fill placeholders.",
      "Copy, download .txt, print, or jump straight to Word Counter to check length.",
    ],
    examples: [
      "Generate a clean sick-leave notice or post-interview thank-you email in 20 seconds.",
    ],
    faqs: [
      {
        question: "Can I edit the generated output directly?",
        answer: "Yes — tweak the live-filled textarea freely before copying or downloading.",
      },
      {
        question: "Are these legally binding documents?",
        answer:
          "No. They are practical everyday communication starting points — customize wording for your context.",
      },
    ],
  },

  // === Lifestyle (1) ===
  checklists: {
    seoTitle: "Interactive Checklists & Goal Lists — Reusable Templates",
    seoDescription:
      "Create and check off packing, shopping, home maintenance, goal planning, assignment, and date checklists saved locally with optional sync.",
    instructions: [
      "Pick a starter preset (Packing, Shopping, Maintenance, Goals, Assignments, or Date Plan).",
      "Add, check off, or remove items — progress saves automatically.",
      "Print / Save PDF or sign in optionally to sync across devices.",
    ],
    examples: [
      "Check off travel packing items on your phone right before leaving for the airport.",
    ],
    faqs: [
      {
        question: "Do checked items stay saved after closing the tab?",
        answer: "Yes — saved automatically in localStorage, or synced when signed in.",
      },
      {
        question: "Can I reset a checklist for reuse?",
        answer: "Yes — use Reset / Uncheck controls to reuse templates for your next trip.",
      },
    ],
  },

  // === Business (3) ===
  "hourly-rate-calculator": {
    seoTitle: "Freelance Hourly Rate Calculator — Daily & Monthly Target",
    seoDescription:
      "Calculate sustainable freelance hourly, daily (8h), and monthly billing targets from desired take-home pay, expenses, billable hours, and tax buffer.",
    formula:
      "Annual Target = (Take-Home + Expenses) ÷ (1 − Tax Buffer%) · Hourly = Target ÷ Billable Hrs.",
    instructions: [
      "Enter target annual take-home income and business expenses.",
      "Set realistic weekly billable hours, working weeks/year, and tax buffer %.",
      "Inspect recommended hourly, 8-hour daily, and monthly revenue targets.",
    ],
    examples: ["Remember to use billable hours (~20–25/wk), not full 40-hour workweeks."],
    faqs: [
      {
        question: "Why subtract unpaid weeks and non-billable hours?",
        answer:
          "Admin, proposals, holidays, and sick days are unbilled — pricing only across billable hours keeps income sustainable.",
      },
      {
        question: "Is the tax buffer an official tax calculation?",
        answer:
          "No — it is a rough percentage reserve you enter; consult a CA or tax advisor for exact liabilities.",
      },
    ],
  },
  "freelance-project-estimator": {
    seoTitle: "Project & Budget Estimator — Freelance, Renovation & Travel",
    seoDescription:
      "Build itemized project quotes, home renovation estimates, or travel budgets with quantities, unit costs, contingency buffer %, copy, and print PDF.",
    formula: "Total = Σ(Qty × Unit Cost) × (1 + Contingency Buffer% / 100).",
    instructions: [
      "Pick a preset tab (Freelance Project, Home Renovation, or Travel Budget).",
      "Adjust item descriptions, quantities, unit costs, and contingency buffer %.",
      "Copy the summary, Print / Save PDF, or Reset preset.",
    ],
    examples: ["Quote a 48-hour web project plus 10% buffer before signing off scope."],
    faqs: [
      {
        question: "Is this a statutory GST tax invoice?",
        answer:
          "No. It is an internal planning/estimation worksheet only — not a statutory tax or GST billing document.",
      },
      {
        question: "Can I add custom line items?",
        answer: "Yes — click Add Item anytime and remove rows individually.",
      },
    ],
  },
  "payment-due-date-calculator": {
    seoTitle: "Invoice Payment Due Date Calculator — Net 7, 15, 30, 60, 90",
    seoDescription:
      "Calculate exact payment due dates and weekday names from invoice date and payment terms (Net 7, 15, 30, 45, 60, 90, or custom days).",
    formula: "Due Date = Invoice Date + Payment Term Days.",
    instructions: [
      "Pick your invoice date.",
      "Click a quick term pill (Net 7/15/30/45/60/90) or enter custom days.",
      "Copy the formatted due date and weekday directly into your invoice or reminder.",
    ],
    examples: ["Invoice dated 15 Jan on Net 30 → due 14 Feb with exact weekday displayed."],
    faqs: [
      {
        question: "Does it show the day of the week?",
        answer: "Yes — the readable weekday helps spot if a due date lands on a weekend.",
      },
      {
        question: "Are calendar days or business days counted?",
        answer:
          "Standard Net terms count calendar days. Use the Working Days Calculator for business-day terms.",
      },
    ],
  },
};

export function getToolSeoContent(tool: ToolDefinition): ToolSeoContent | undefined {
  return TOOL_SEO_CONTENT[tool.slug];
}

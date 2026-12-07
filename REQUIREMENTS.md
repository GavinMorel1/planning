# Paradiem Planning Dashboard — Requirements

Gathered from the planning team (Gavin Morel) in September 2026. This file is the
source of truth for what the tool must do. Update it when decisions change.

## Purpose

Reduce the time the planning team spends building Family Capital Assessment and
Family Capital Gap Analysis presentations, estate flow charts, and cash-flow
summaries, and help the team pick, prioritise and justify planning tools for
each family. The system is **advocate-based**: every recommendation is written
against the family's own goals, intentions and 100-Year Vision.

## Design

- Same look as the invest team's dashboard (`richacarson/Dashboard`): navy/gold/
  parchment palette, DM Sans UI font, 240px left sidebar on desktop, drawer on
  mobile, dark/light themes, card-based layout. Built modular (not one file).
- **Client-facing output** (PPTX / PNG) follows the Paradiem Print & Presentation
  Guidelines: Georgia for headings, Calibri for body, parchment background, flat
  square-edged shapes, gold rules and eyebrows, Forest green / Oxblood red only on
  status figures. See `reference/brand/`.
- All users have the same access. Anyone who knows the team passcode can create an account with any email and sign in (decision 30).

## Tabs

1. **Desk** — cross-family queue: deadlines, missing documents, pending items.
2. **Families** — roster and family profile: household, tier, state, vision,
   goals & intentions, balance sheet, estate tax exemption used/available.
3. **Documents** — per-family checklist mirroring the Pipefile categories with
   status received / not applicable / missing, file upload, Claude reading of
   each document (parties, fiduciaries, key terms, dates, tax facts, flags).
4. **Assessment** — intake form for what comes out of the assessment
   conversation, then deck generation (under-$5M or over-$5M variant).
5. **Gap Analysis** — goals list, met/missed, observations, potential
   challenges, cost of inaction, recommended tools per goal, deck generation.
6. **Strategies** — the planning-tool library (six categories) with fit rules,
   disqualifiers, sequencing, prerequisites, experts. First draft written by
   Claude; the team corrects it over time.
7. **Priorities** — ranked plan for the active family. Tiers: Protect,
   Deadline-driven, Structural, Optimize, Legacy.
8. **Work** — per-family projects and tasks, monday.com style: table (grouped by
   project) and board (drag between status columns) views, owner, status, due date,
   priority, notes, subtasks, comments and files (uploaded, or attached by reference
   from the family's Documents). Summary strip (open, overdue, due in 7 days, done
   this month, % complete), filters, "Start from template" (standard engagement) and
   "Import accepted tools" (from Priorities). Shared live between teammates.
9. **Estate Flow** — free-form flow-chart editor: boxes anywhere, connectors
   between any anchor points, labels on connectors, free text anywhere, solid
   asset-flow lines, horizontal dashed timing separators (life / first death /
   second death). Goes into the Gap Analysis deck as **editable PowerPoint
   shapes** (and downloads as a single .pptx slide), with optional PowerPoint
   build animation configured in the tab. PNG/SVG exports remain. Current chart
   only. Numbering follows the **older spouse passing first**.
10. **Cashflow** — in-house planning engine (see decision 38): projection, taxes,
   Monte Carlo, scenarios, reports, AI intake. eMoney exports can still be read.
11. **Presentations** — generated decks per family, version history, PPTX.
12. **Calendar** — family-specific deadlines (QOF 180-day, 1031 windows, Roth
    conversion, annual exclusion gifts, QCDs, document review cadence).
13. **Research** — markdown memo library (same pattern as invest dashboard).
14. **Settings** — team roster, quarterly performance numbers, yearly tax
    constants, fee schedule, integration status, theme.

## Decisions log

| # | Topic | Decision |
|---|-------|----------|
| 1 | Under-$5M headline numbers | Manually entered from the assessment conversation via an intake page. Under-5M p7 = Over-5M p6 and is a fixed slide (firm-wide averages). |
| 2 | Income / Clarity / Protection tiles | From the assessment conversation (intake page). |
| 3 | Goals met vs missed | Planner judgement per goal, based on the client's stated goals and current plan. |
| 4 | Cost of inaction | No spreadsheet; planner enters the figure and note. Claude may suggest. |
| 5 | Dividend / Growth / Cash split | Planner judgement. |
| 6 | Riskalyze-style figures | Planner-entered fields (no Riskalyze licence). |
| 7 | Tax constants | Yearly editable table in Settings. |
| 8 | eMoney | Used for every function it offers; builds estate numbers but not the chart. Tool reads eMoney exports. |
| 9 | Documents | Uploaded directly into the tool. |
| 10 | Surveys | Planning team reviews and types the Goals & Intentions document; tool does not need survey answers. |
| 11 | Performance slides | Do NOT pull from invest dashboard. Quarterly form in Settings after audited results. Growth table gains year columns over time. |
| 12 | Flow-chart lines | Solid = asset flow. Horizontal dashed = timing separator (life, first death, second death). Rare semi-dashed when a flow must cross other lines. |
| 13 | Flow numbering | Older spouse passes first. |
| 14 | Proposed chart | Not needed; current chart only. |
| 15/16 | Tool rules | No written rules exist; Claude drafts fit rules and disqualifiers, team refines. |
| 17 | States | Families all over the US; state of residence is a profile field. |
| 18 | Fees | Per fee schedule (see below). Computed from net worth, planner may override, show "confirm with Compliance". |
| 19 | Team roster | Unchanged except Chris Callahan = Director of Relationship Management. Matthew Sullivan = Associate Advisor I. Domnic Davenport = Investment Planning Associate. Headshots extracted from the reference decks ship in `public/headshots/`; Settings → Team roster can replace any of them. |
| 21 | Case studies | Tool suggests by archetype; planner picks. |
| 22 | Deployment | Supabase project `khpddtxiyacrivlliwdw` (schema applied 14 Sep 2026). Hosting on GitHub Pages from the repo workflow. Cloudflare Worker still needed for Claude. |
| 27 | Access | Shared team passcode gate before login (SHA-256 in `src/lib/passcode.jsx`), then email + password login. |
| 30 | Open sign-up | 1 Oct 2026: the paradiem.org-only rule was removed in the app and in the database policy (`is_paradiem()` now means any signed-in user). The passcode is the gate. |
| 31 | Work tab | 27 Oct 2026: per-family projects and tasks live in table `work_items` (one row per project/task, JSON `data`, row-level security as `families`, Realtime on, activity log trigger), not inside the family document, so teammates' edits merge row by row. Migration `supabase/migrations/20261027_work_items.sql` (also appended to `schema.sql`); until it is applied the tab shows a one-time-setup note. Local mode keeps work in localStorage (`paradiem_planning_work_v1`). Task files are uploads to the `documents` bucket or references to a family document (same storage key; removing a reference never deletes the document). The template and the tool-import rules are constants at the top of `src/lib/work.js`. |
| 32 | Deck update, 28 Oct 2026 | Over-$5M Assessment is now the 31-slide order from the updated PDF (new cover, Owner's Lens x2, ownership pies, Performance Audit, Proposed Performance, Lifeboat Drill, Gap Analysis of Your Current Goals, Blueprint, case studies chosen per family, team). One footer on every deck: 7pt Calibri, #8B7355, charspacing 2, #F1EEE6 strip, three text blocks. Cash needs for years 2-5, Owner's Lens scores (slide 9, current, proposed), and the Gap summary figures can be typed in the Assessment tab; leave blank to calculate. Quarterly returns, statistics and disclosures edit in Settings or the Assessment tab's Quarterly returns sub-tab. Headshots: no backdrop under photos. |
| 33 | Workflows from monday | 29 Oct 2026: the Work tab's "Start from a workflow" loads the team's real monday.com workflows from the Planning Clients workspace: FC Gap Analysis (14 steps, 74 tasks), FC Gap Analysis & Blueprint, Survey, Design. A monday item becomes a project and each subitem a task (`src/data/workflows.js`). Due dates are set only where monday states timing (contract 1 week before kick-off, check-ins weeks 2 and 4). Added the monday "Not applicable" status. The older "TEMPLATE" groups on those boards are ignored. Construction Board and the 2026 Road Map / Annual Review boards are not built yet. |
| 34 | Work roll-up, completed, calendar | 29 Oct 2026: Work shows a family header (projects, tasks, subtasks, overall %) and tasks with inline subtasks (owner, due date, done). Tasks marked Done or Not applicable leave Open work and appear under the Work completed tab, grouped by project, with Reopen; a project whose tasks are all closed moves there as a whole. The Calendar lists every family's open tasks and open subtasks that have a due date alongside the statutory deadlines, grouped Overdue / month, with an All / Deadlines / Work filter. Completed work is not shown on the Calendar. |
| 35 | Workflow sidebar | 29 Oct 2026: the Work tab has a left sidebar (monday-style) listing All work plus each workflow loaded for the family (Gap Analysis, Gap Analysis & Blueprint, Survey, Design, Generic engagement, Other projects) with done/total and a progress bar. Picking one scopes the family header, stats, table/board and Work completed to that workflow; new projects created while one is selected join it. A workflow can be deleted from its header. Projects carry `workflow` in their data; no database change. |
| 36 | Numbers calculator | 29 Oct 2026: "What the Numbers Reveal" is calculated per family from the workbook "Family Capital Assessment Calculations" (`src/lib/numbersCalc.ts`, tested against a LibreOffice recalculation of the workbook). Eight sections, each with its own Include checkbox, inputs, step-by-step lines and Value for Presentation. Constants live in Settings > Firm averages. Defaults: under-$5M prints 1, 5, 6, 8; $5M+ prints 1, 4, 5, 6, 8. The slide prints only ticked sections, 1 to 8 boxes laid out evenly. Section 8 follows the workbook literally (annual payment = years remaining). The old manual dollar fields are gone. |
| 37 | Desk dashboard | 29 Oct 2026: Desk is a per-family executive dashboard with an 11-stage journey trail (names and completing Work steps editable in Settings > Journey), family, team, next-up, money, readiness and relationship cards, and a Firm pipeline toggle. Stages with no Work tasks are marked complete by hand; "stalled" = 14 days without a completed task. New family fields: `journey`, `team`, `money`, `relationship`. |
| 38 | Cash-flow model | 29 Oct 2026: typed model per family (`src/cashflow/types.ts`) stored as JSON in `cashflow_models` with an append-only `cashflow_history` (who, when, source) written by a database trigger. The Cashflow tab is an in-house planning engine (annual projection, taxes, RMDs, Roth conversions, Social Security claiming, Monte Carlo, estate snapshots, scenarios, reports). eMoney reports can still be uploaded and read. |
| 39 | AI intake | 29 Oct 2026: files dropped on Cashflow or Documents are read by Claude through the Worker, which now requires the signed-in Supabase session, restricts CORS to the Pages site and rate-limits per user. Claude proposes values with source file, page and confidence; nothing is saved until a planner accepts it. Conflicting values are flagged. Every save is logged in the model history with the source files and approver. |
| 40 | Roles | 29 Oct 2026: roles Admin, Planning Team (edit) and Relationship Manager (read and export) in `app_roles`, enforced by row-level security (`can_edit()`), mirrored in the app. Users with no row count as Planning Team. Assessment now lives inside Presentations. |
| 41 | Cash-flow slides in the Gap Analysis deck | Presentations > Gap Analysis lets the team tick Cashflow report sections (and one scenario); they are built from the family's saved cash-flow model by the same code as the Reports exports and inserted after the estate tax slide. Page numbers are omitted inside the deck. |
| 42 | Cash-flow report compliance disclosure | Editable in Settings > Firm averages (`settings.copy.cashflowDisclosure`); defaults to the standard hypothetical-results wording. Printed on every Reports export and the deck's cash-flow section. |
| 43 | Two Gap Analysis presentations | 30 Oct 2026: Gap Analysis is a presentation, so it lives in Presentations (no longer its own tab). **Family Capital Gap Analysis** is for $5M+ clients moving into an ongoing retainer. **Family Capital Gap Analysis+** is for clients under $5M who are only moving their investments. Each has an editor sub-tab; the Decks tab recommends one by the family's tier. The reference decks are saved in `public/templates/` and downloadable from Presentations. |
| 44 | Gap Analysis+ content | Cover, disclosures, Two Kinds, process, goals list, balance sheet, one Observations/Solutions slide per goal plus optional topic pages, assumptions, pension/SS and strategy bullets, 5-Year and Lifetime Cash Flow tables, two 5 Year Cash Needs layouts, buy option, ownership, dividend and growth returns, performance audit, lifeboat, optional LTC annuity section with a base-vs-annuity comparison, plan summary, timeline, next steps. Cash-flow tables and cash needs come from the Cashflow engine (a picture can replace a table); portfolio figures are shared with the Assessment. |
| 45 | Goals and Intentions document import | A PDF, photo or text of the client's Goals and Intentions is read by Claude through the Worker into one goal per line. The planner reviews, edits and keeps or drops each goal before it is saved; default is add (never deletes analysis). Each saved goal gets its own slide in both Gap Analysis decks. Pasting goals works without Claude. |
| 46 | Gap Analysis deck fields | Our Fees slide (assets under management in the Gap Analysis editor, schedule from Settings), cover name line, and the Gap Analysis+ fields above. Content slides in both decks carry the small Paradiem logo (white on navy dividers). |
| 47 | My Team and who may use the app | 11 Nov 2026: the My Team tab (replaces Settings > Access) lists everyone allowed in. Only people on the list can read or change anything: the database function `is_paradiem()` now means "signed in AND on the team", so families, work, cash-flow plans, settings and files are all closed to anyone else, and the Worker refuses Claude calls for them (403). Roles: Admin (edit + manage the team), Planning Team (edit), Relationship Manager (read/export). `gavin.morel@paradiem.org` is the Admin account (created by `supabase/migrations/20261111_team_access.sql`); the last Admin cannot be removed or demoted. Until an Admin exists nobody is locked out. |
| 48 | Adding and removing people | An Admin adds an email (with name, title, role) in My Team; the person then creates their own login at the sign-in screen (shared passcode + email + password). Accounts that signed up but are not listed appear under "Pending sign-ups" for one-click approval. Removing someone locks them out immediately. Someone signed in but not listed sees a "You don't have access yet" screen. |
| 49 | Work by person | Work has a By family / By person switch. By person shows every team member's open and completed tasks (and subtasks assigned to them) across all families, with open, overdue, due-in-7-days and done-this-month counts, a whole-team workload table, and anyone named on a task who is not on the team (including Unassigned). Task owners are matched to people by email or by name; use the same name as on the team roster to link tasks already assigned to that name. |
| 50 | Assessment deck update (17 Nov 2026) | Both Family Capital Assessment decks follow the updated reference PDFs: the small Paradiem logo top right on every slide except the cover and the team pages; "Two Kinds of Return" now reads "Paradiem philosophy" with the statement "Strong financial returns don't necessarily create the family future you envision."; and four new slides: The Future Your Family Envisions, Misplaced Priorities Magnify Missed Possibilities (statement), The Future Your Family Envisions (Without / With Intention), and The Possibilities of Alignment. The first three follow Two Kinds; the last follows Our Process. The Gap Analysis decks keep the original Two Kinds wording. |
| 51 | Assessment deck update (7 Dec 2026) | Both Assessment decks follow the 7 Dec reference .pptx files (41 and 39 slides). $5M+: adds the Matthew 25 parable, Inspiration, values screening and conviction logos before the dividend/growth tables, then Ownership Allocation, Our Fees after the closing numbers slide, and all four case studies by default. Under-$5M: both Framework slides, numbers → philosophy → principles → parable → Owner's Lens (three boxes, then current vs proposed) → inspiration and conviction logos → cash needs → ownership → buy option → dividend/growth → closing numbers → proposed performance → income → recap lens → values → pies → audit → lifeboat → process recap → fees. The recap lens and process recap repeat slides from earlier in the same file; they default on and can be switched off in the Assessment tab. Both decks use the new cover (Presented \| Date), line breaks on the alignment slides, "Increase in Lifetime Generosity", "Family Capital Failure After First Generation*" (*NY Post, April 2017) and "Potential Portfolio Performance**" (**2% net over index). Under-$5M next step defaults to the "Is everything set up to take care of you for life" wording. Team: Eric L. Dunavant is Founder & CEO, Chris Harrington (President) is added, Drew Brown is Director of Relationship Management, Chris Callahan is Marketing and Relational Strategist, Matthew Sullivan and Domnic Davenport are Associate Relationship Managers, and Gavin Morel is no longer on the slides. |
| 23 | Claude API | Paradiem will add an Anthropic API key (held in the Cloudflare Worker). |
| 24 | Fonts | App uses the invest dashboard fonts (DM Sans). Exported decks use Georgia + Calibri. |
| 25 | Duplicate slides | Under-5M p7 vs p8 and p20 vs p21 are alternatives; planner picks one of each per deck. |
| 28 | Deck fidelity | Both decks are generated slide-for-slide from geometry and colours measured in the reference PDFs (`src/lib/brand.js` holds the measured palette; `src/lib/pptx.js` the per-slide layout). Light Two Kinds / Philosophy pages, navy Gap dividers, #EDECE7 footer strip. |
| 29 | Flow chart in PowerPoint | Native shapes (boxes, connectors with arrowheads, labels, dashed timing lines) via `src/lib/flowpptx.js`; entrance animation (Appear / Fade, on click or timed, by flow number or manual step numbers) written into the slide XML. |
| — | Tier | Planner chooses under/over $5M at family setup (known from the first conversation). |
| — | Estate tax exemption used | Read from uploaded Form 709 when present, otherwise planner entry. |

## Fee schedule (Aug 2026)

- Gap Analysis: 5 bps of net worth, one time, min $500, max $6,500.
- Blueprint year one: 20 bps of net worth per year billed monthly, min $500/mo, max $6,500/mo.
- Blueprint year two+: 10 bps, min $350/mo, max $4,500/mo.
- AUM: 1.50% to $1M; 1.25% to $5M; 1.00% to $10M; 0.75% to $30M; 0.50% above.
- Always show "Confirm current rates with Compliance before quoting."

## Document checklist (from Pipefile; not all required)

Wills · Revocable Trust and Amendments · Power of Attorney (General and
Healthcare) · Family Foundation · Pre-Nuptial and Post-Nuptial Agreements ·
Personal Financial Statement · Investment Account Statements · Social Security
Statements · Personal Tax Returns (previous two years) · Most Recent Gift Tax
Returns · Business Tax Returns (previous two years) · Financial Assessment
Survey · Family Assessment Survey · Family Information & Assumptions Survey ·
Family Constitution Documents · Conflict Resolution Guidelines · Insurance
Policies · Operating Agreements · Buy-Sell Agreements · Deeds.

## Deck inventory

### Family Capital Assessment (two variants)
Static: disclosures, framework, two kinds of return, process, philosophy, three
principles, owner's lens, buy-option cash strategy, blueprint scope, case
studies, team pages, path forward. Firm averages slide ("What the Numbers
Reveal", five columns) is fixed.
Family-specific (intake): names, date, Income/Clarity/Protection tiles
(under-5M), proposed ownership split, 5-year cash need, potential return and
yield, 6-month gain/loss range, fee, next-step variant.
Quarterly: dividend and growth performance tables.

### Family Capital Gap Analysis
Cover, disclosures, two kinds of return, process, "What you said you want",
Goals & Intentions list, gap summary (donut: total / met / missed, total cost of
inaction), one analysis page per goal (goal text, Observations, Potential
Challenges, optional Potential Cost of Inaction with amount + note), current
investment slides, balance sheet, estate tax information (per spouse: credit
used/available, GST used/available), estate flow chart, current plan analysis
(check / x list), gap summary again, "What's top of mind?", team, Blueprint
scope with fee, "Timeline and Next Steps" divider, first-year timeline (from the
family's calendar deadlines), Next Steps action plan (five standard steps,
editable per family in Presentations). New: recommended tools per goal with
priority tier and rationale.

## Estate flow chart conventions
Couple box green, trusts gold, individuals/heirs navy, IRS oxblood. Numbered
flows (1)…(n) in sequence. Dollar amounts on connectors and inside boxes. Two
horizontal dashed lines labelled with each spouse's passing.

## Pending inputs
- One eMoney export set for a test family.
- Balance-sheet Excel template.
- Blank copies of the three surveys and a sample Goals & Intentions document.
- Anthropic API key, Supabase project, Cloudflare account (Gavin, self-setup).

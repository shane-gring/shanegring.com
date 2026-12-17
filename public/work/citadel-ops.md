[← All work](https://shanegring.com/work/)

Case study · Citadel EHS · Ops platform

# Site visit to signed report, in one system.

Citadel EHS investigators worked across paper forms, spreadsheets and Word templates, on a 24-hour clock from field visit to delivered report. We built five connected apps on one job record: Field, Report, Schedule, Ops and a client Portal.

**Since:** August 2026 · **What I built:** Five apps on one job record · **Built:** 1,336 commits, 89 database migrations · **Status:** Active, shipping weekly

## Where they were

### Four formats and a 24-hour clock.

**The work lived in four formats.** Field notes on paper, readings in Excel, floor plans in PowerPoint and reports in Word. Every step meant copying data from one to the next.

**Reports were due within a day.** Mold investigations for an apartment portfolio had to go from field visit to signed report in 24 hours.

**The client couldn't see where a job stood.** Finding out whether an investigation was booked, drafted or signed meant asking someone at Citadel.

## The calls we made

### Four decisions shaped the platform.

1. **One platform, not a tool for each step.** Weighed: separate tools for field work, reports and scheduling. Every app reads and writes the same job record, so nothing is re-keyed between the field, the report and the client.
2. **Keep AI out of the judgment.** Weighed: AI-drafted reports and AI meter reading. We built both and took both out. Readings are typed beside their photos, and the first draft is assembled from field data, so the hygienist's sign-off stays the judgment.
3. **Rate the rooms, let the app group them.** Weighed: a row builder investigators fill in by hand. Investigators rate each room and the app builds the report rows. Every flagged room has to land in exactly one row before the report can move on.
4. **Build for phones in the field.** Weighed: tablets and typed forms. Investigators dictate captions, keep working offline, and every photo is verified on upload. Production updates wait until field hours end.

## What we built

### Five apps around one job record.

- **Schedule** (book): Field visits booked against the job, so the investigator arrives with the unit and history loaded.
- **Field** (capture): A phone app for rooms, moisture readings, photos, dictated notes and the floor plan. Works offline.
- **Report** (write): Draft from field data, QA/QC review, hygienist sign-off, then Word and PDF delivery.
- **Portal** (share): The client follows each investigation through seven milestones and opens the signed report. Ops runs staff, roles and errors across all five.

## By the numbers

### Built in four months, tested in the field.

- **5** apps on one job record: Field, Report, Schedule, Ops and Portal
- **1,336** commits since the first one on August 7, 2026
- **89** database migrations as the data model grew with the field work
- **~120** changes merged in one week of field testing, October 24 to 31

Counts from the code history as of December 17, 2026. These describe the build. Turnaround and adoption haven't been measured yet.

## Where it is now

Active. Four field investigators and a reviewer send feedback in batches, and changes ship every week. Next on the list is a native field app for iOS and Android.

[Book a 30-minute call](https://cal.com/shane-gring/30min) · [TeamBuildr: every coaching resource in one library Google can find](https://shanegring.com/work/teambuildr)

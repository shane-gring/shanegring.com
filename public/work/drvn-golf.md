[← All work](https://shanegring.com/work/)

Case study · DRVN Golf

# A golf method, with a platform to certify and teach it.

DRVN Golf certifies golf professionals in its training method and sells memberships. Its site had been built with an AI app builder and was straining under the brand's growth. We rebuilt it as one codebase with three apps: the public site, a members' Studios and a directory of certified pros.

**Since:** March 2026 (rebuild) · **What I built:** Site, Studios, directory, forms · **Built:** 463 commits, 69 public pages · **Status:** Active, weekly search reports

## Where they were

### A brand growing faster than its site.

**The site came out of an app builder.** It had grown to nearly 2,000 commits of generated changes, and every new page meant working around code nobody had written by hand.

**Leads ran through a fragile chain.** Application forms depended on serverless functions and a separate email service.

**Members had nowhere to learn.** Lessons tied to a membership tier had no home on the site.

## The calls we made

### Four decisions shaped the rebuild.

1. **Rebuild by hand in one codebase.** Weighed: keep extending the generated app. One Next.js codebase holds the site, the members' Studios and the directory, so a change to the brand lands everywhere.
2. **Send forms through DRVN's own Gmail.** Weighed: keep the serverless functions and the email service. Six application forms send from DRVN's Gmail, and every submission lands in a Google Sheet the team already reads.
3. **Give the directory its own app.** Weighed: directory pages inside the main site. The directory lives on its own subdomain, and a pro who leaves gets a clean "not found" page instead of a stale listing.
4. **Stop paying for work nobody sees.** Weighed: rebuild all three apps on every change. Each app now builds only when its own code changes, and directory pages refresh once a day to match the daily data update, instead of every few minutes.

## What we built

### Three apps, one codebase.

- **drvngolf.com** (public): Certification, assessment, training and methodology pages, plus a blog with structured data.
- **Studios** (members): Lessons by membership tier, with progress saved per member.
- **Directory** (pros): directory.drvngolf.com: certified golf-fitness pros and facilities, refreshed daily.
- **Forms** (leads): Six application forms through Gmail, each logged to a shared sheet.

## By the numbers

### A platform the brand can grow on.

- **463** commits in the rebuild
- **69** pages on the public site
- **5.8** average Google position for "golf workout program"
- **6** application forms, live since May 2026

Code counts as of August 17, 2026. Search position is the Google Search Console average for June 1 to December 10, 2026. Studios opened to members in early access on November 9, 2026.

## Where it is now

Active. Studios opened in early access in November 2026, and search reports go to DRVN every week.

[Book a 30-minute call](https://cal.com/shane-gring/30min) · [See all case studies](https://shanegring.com/work/)

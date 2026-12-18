[← All work](https://shanegring.com/work/)

Case study · Wingspan

# A scout's notebook, turned into a database coaches can search.

Wingspan scouts basketball players in Europe and Africa for US colleges. Founder Jacq Vandescure's reports lived in a form tool and in his head. We built the platform around how he scouts: AI drafts a player record from his notes, and Jacq and his team approve every report. Coaches and players get their own portals.

**Since:** September 2026 · **What I built:** Scout app, coach and player portals, AI intake · **Built:** 127 database migrations, 86 pull requests · **Status:** Active, first coach pilots next

## Where they were

### Years of scouting, kept in one head.

**Reports stood alone.** Each scouting report was its own document. Nothing tied a player to his team, his season or the reports before it.

**Coaches had nothing to search.** A college coach looking for a forward in Europe had to ask the founder and wait for an answer.

**Many of the players are minors.** Any system had to handle parent consent and keep family contact details out of the wrong places.

## The calls we made

### Four decisions shaped the platform.

1. **Let AI draft, keep the scout in charge.** Weighed: typing every report by hand, or fully automatic extraction. The founder pastes notes or a screenshot, AI drafts a structured player card, and he approves it. The reports stay his.
2. **Build around players and seasons.** Weighed: records organized by club. Each player is tied to his team for each season, so a career reads as a timeline across 241 teams.
3. **Protect minors by default.** Weighed: sending every form to one CRM. Player and parent forms never reach the CRM, and report PDFs print a photo only when consent is on file.
4. **Reach players where they are.** Weighed: email invitations. None of the 856 players had an email on file. Players claim their profiles through links sent on Instagram.

## What we built

### One database behind a scout app and two portals.

- **Drop** (intake): Paste notes or a screenshot; AI drafts a player card for the scout to approve.
- **Player database** (records): 856 players with team seasons, scouting reports and notes, in one Postgres database.
- **Coach portal** (coaches): Search, AI questions, shortlists, side-by-side comparisons and event showcases.
- **Player portal** (players): Players claim a profile and add video links and stats, with a guardian on every minor's account.

## By the numbers

### Built around one scout, ready for coaches.

- **856** players in the database
- **~20 a week** players through AI intake, by one scout
- **79s → 18s** for one AI question coaches ask: who improved most
- **127** database migrations since September 2026

Database counts December 16, 2026; intake rate from a November 28, 2026 usage audit. The founder is the only active user so far. Coach and player sign-ups start with the first pilots.

## Where it is now

Active and shipping daily. The coach portal and the player claim flow are live. The first coach pilots start once written guardian consent is in place.

[Book a 30-minute call](https://cal.com/shane-gring/30min) · [WELL: 300,000 people apply the WELL standard on their own](https://shanegring.com/work/iwbi)

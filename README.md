# IT Support Guide

A simple, plain-English reference website for IT support work. It is for
anyone doing or applying for an IT support / help desk job who wants to
quickly look something up and understand it.

No build step, no framework. Plain HTML, CSS and JavaScript, so it is easy
to read, change and host anywhere.

## What is on the site

- **What does an IT Support Representative do?** — the day-to-day job in
  plain English.
- **Topics** — organised by what you need on the job, not by any course:
  1. Fixing Computers — hardware, binary, CPU, RAM, storage, starting up
  2. Networking — IP, DNS, DHCP, cables, Wi-Fi, network layers in plain English
  3. Operating Systems — Windows and Linux, files, commands, permissions, processes
  4. Looking After Systems — servers, cloud, users, rules, backups, hardware lifecycle
  5. Helping People — customer service, tickets, troubleshooting step by step
  6. IT Security Basics — passwords, phishing, malware, MFA, and the Oct 2026 Canadian fake-IT-call warning
  7. Tickets, Priority & SLA — incident vs service request, triage, P1–P4, SLA (times shown as an example only)
  8. Customer Service & Communication — active listening, plain language, expectations, de-escalation, follow-up
  9. Remote Support Basics — consent first, Quick Assist vs Remote Desktop, VPN, unattended access
  10. Accounts & Password Resets — Active Directory / Entra ID, lockout, the safe reset order, PowerShell reference
  11. Printers & Peripherals — drivers, spooler and queue, test page, toner/drum/fuser, monitors and headsets
  12. Backup, Recovery & Data Safety — 3-2-1 rule, full/incremental/differential, RPO, RTO, test restores
  13. Interview Prep — common interview questions with short model answers

  The Operating Systems topic also now includes a commands section:
  network checks (ipconfig, ping, tracert, nslookup), computer checks
  (tasklist, sfc, chkdsk, df, systemctl) and how to ask a command for
  help safely (command /? , man).
- **Quick Reference / Cheat Sheets** — network layers, Windows commands,
  Linux commands, networking basics, hardware lifecycle, backups.
- **Quiz & Q&A Generator** — pick a topic (or all topics), pick 5, 10 or 15
  questions, get a shuffled quiz with instant feedback and an explanation
  after each answer, plus your score at the end.
- **Flashcards** — tap to flip a term and see its plain-English meaning,
  with shuffle and per-topic filtering.
- **Troubleshooting Guide** — an 8-step flow (Listen, Reproduce, Check the
  simple things, Isolate, Research, Fix, Test, Document) with a printable
  checklist.
- **Search** — searches every topic, term and interview answer.
- **Progress** — tick off parts as you read them; saved in the browser on
  that device only (localStorage).

## Files

```
index.html          The whole site (structure + cheat sheets + troubleshooting guide)
styles.css          All styling (teal / cream / dark slate, large text, mobile-friendly)
app.js              All interactivity; renders content from data/topics.json
data/topics.json    THE SINGLE SOURCE OF TRUTH for all guide content
README.md           This file
.gitignore          Keeps the private source notes out of git
source-notes/       Private source notes (NOT part of the website, NOT committed)
```

## How to update the site

All guide content lives in one file: `data/topics.json`.

- **Add a new topic:** copy an existing topic entry in `data/topics.json`,
  change its `id`, `title`, `icon`, `short`, `summary`, key ideas
  (`topics`), `terms`, `onTheJob` examples and `quiz` questions, and save.
  The site shows it automatically. No other file needs to change.
- **Add a term, a key idea or a quiz question:** add it to the right
  topic's list in `data/topics.json`.
- **Add an interview question:** add it to the Interview Prep topic's
  `interviewQuestions` list.
- **Fix a mistake:** edit the text in `data/topics.json` and save.

When new notes arrive, add their material as a new topic (or extend an
existing one) in the same file, in the same format.

## Running it locally

Because the site loads `data/topics.json` with `fetch`, opening
`index.html` straight from the file system (`file://`) will show a
friendly error instead of the content. Run a small local server:

```bash
cd it-support-guide
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser. When the site is
hosted (for example on Vercel), it works as normal.

## Source material

The content was written from IT support training notes (four sets of
notes covering hardware and support fundamentals, networking, operating
systems, and system administration) sent by email on Dec 7, 2026. The
original notes files live in `source-notes/` and are deliberately excluded
from git and from the website. Nothing on the site invents dates,
certificate claims, salaries, or anyone's personal work history.

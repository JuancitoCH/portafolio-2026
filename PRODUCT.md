# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and tech leads at remote or international companies, reading in English or Spanish. They arrive from a CV, LinkedIn or a GitHub profile and decide within about a minute whether to interview the owner for a backend or applied-AI role. Secondary: engineers and artists who land on the site out of curiosity.

## Product Purpose

Personal portfolio of Juan Ignacio Saleme (Backend & AI Solutions Engineer, Tucumán, Argentina). It exists to get him interviews for remote backend / applied-AI roles. Success: a recruiter understands who he is, sees verifiable evidence, and reaches the CV or contact in one click.

## Positioning

A backend and applied-AI engineer who is also an artist, and who works with AI as an engineering method (rules, skills, context kept in folders, spec-driven development). The site itself is built that way, so it is proof, not a claim.

## Operating Context

Bilingual (ES at `/`, EN at `/en/`), static Astro site on GitHub Pages. Visitors skim fast, often on a phone. The CV (PDF, phone number removed) is generated from the printable `/cv` page.

## Capabilities and Constraints

- Real work evidence is professional, from TechBite / Savvy (2023-2026): ~97 manual hours saved daily, 3 min to 5 s per record at 2,000 cases a day, daily tax-to-ERP sync, serverless AWS, AI workflow standardization.
- Personal projects: Cartera (featured, live demo), Ecommerce API, translator_rust_window. More projects are planned; none deployed beyond Cartera.
- No testimonials, no pricing, no invented metrics. Every number must trace to the CV or a public repo.
- The phone number is never published. Contact: email, LinkedIn, GitHub.

## Brand Commitments

- Owner volunteered a binding direction: an interactive ASCII / text-character visual style, inspired by games rendered entirely in text characters (reference: Unlit Night by Ansenjeo). The goal is to replicate the spirit and not to copy it.
- Spanish voice with Rioplatense warmth in the ES version; neutral professional English in the EN version.

## Evidence on Hand

- `contexto/proyectos.md` (selected repos and why), `contexto/decisiones.md`, `src/i18n/es.ts` and `src/i18n/en.ts` (all site copy).
- `contexto/cv-*.md` exist locally only (gitignored because they contain a phone number).
- Live demo: https://juancitoch.github.io/organizador_instrumentos_cartera/
- Absent: client testimonials, deployed production URLs for TechBite work, an artwork portfolio (owner is an artist; a piece or link is still to be supplied).

## Product Principles

1. Evidence before decoration: the style serves the claims, never hides them.
2. The site is the proof: how it is built (AI-assisted, context in folders) is part of the pitch.
3. A skim must be enough: role, availability, CV and contact are reachable in seconds on any device.
4. Honesty over polish: nothing invented, nothing implied beyond what the CV and repos show.
5. Distinctive on purpose: it should feel made by this person, not by a template.

## Accessibility & Inclusion

Honor `prefers-reduced-motion` (static, complete content). All meaningful text stays real DOM text (screen readers, search engines, translation); ASCII art is decorative and `aria-hidden`. Meet WCAG AA contrast. Keyboard-reachable navigation and CV/contact links. Works on touch devices without a pointer.

# Изучить плагин figma-booster: архитектура, возможности, качество кода, риски

## Goal

Понять, как устроен плагин Figma Booster (HEAD на 2026-11-26): архитектура и поток сообщений, возможности, качество кода, риски.

## Understood as

Цель — карта плагина и рисков со ссылками на строки; не трогаем — код плагина, без коммитов и push; готово, когда — отчёт с источниками для каждого утверждения, ссылки проверены независимым критиком.

## Chain and size

research · M · 5 стадий (3 разведчика → синтез → проверка ссылок → рекомендация → финальная оценка).

## Timeline

- 2026-11-26 09:46 — Stage 0: question.md; npm run build ok, dist совпадает, ui.html scripts node --check ok
- 2026-11-26 09:50 — Stage 1: 3 scouts done (landscape sonnet, primary sonnet, contrary opus security HUNT); reports in docs/research/figma-booster-study/scout-*.md
- 2026-11-26 09:59 — Stage 2-3: claims.md (opus, 103 rows) lint ok; citation check (sonnet): 85 supported, 1 wrong, 4 overstated, 2 wrong_line; R2 up, R1a down suggested
- 2026-11-26 10:07 — Stage 4-5: recommendation.md (opus) + claims fixes; FINAL (sonnet) PASS: Sourced 4, Primary 5, Contrary 4, Fresh 5, Options 4, Follows 4, Useful 4; 5 minor fixes applied by dispatcher; copy at docs/crew/figma-booster-study.md

## Decisions

- [assumption] Источники — только код репозитория, веб не нужен (решение на стадии 0).
- [assumption] Северити по замечаниям критика: R2 → P2, R1a → P3, R4 помечен «необратимо».

## Owner decisions

- [owner] План и карточка доступов одобрены («Да, запускай»).
- [assumption] Ключевой вопрос «какое решение примете по итогам» без ответа → равномерный обзор по четырём направлениям.

## Who did what

- LANDSCAPE (архитектура, возможности): crew-scout, sonnet.
- PRIMARY (качество кода): crew-scout, sonnet.
- CONTRARY (риски, безопасность): crew-security-auditor HUNT, opus.
- SYNTHESIS claims.md и RECOMMENDATION + FIX: crew-writer, opus.
- CITATION_CHECK: crew-critic, sonnet (не модель автора).
- FINAL: crew-critic, sonnet (не модель автора).
- Сборка, node --check, unicode_lint, 5 мелких правок после FINAL: диспетчер.

## Evidence

- [run] `npm run build` проходит (tsc + esbuild, 302.8kb); пересобранный dist совпадает с закоммиченным.
- [run] три `<script>` в ui.html проходят `node --check`; unicode_lint по исходникам чистый.
- [read] CITATION_CHECK: 93 строки проверено по коду, 85 подтверждено, 8 исправлено.
- [read] FINAL: PASS, все критерии ≥ 4, ~40 ссылок перепроверено.
- [not verified] поведение платформ Figma и Chrome (см. Uncertainty в recommendation.md).

## Measures

- shows until accepted: 1
- accepted on the first show: yes
- owner corrections: 0
- agent calls: 7; did not reach the result: 0 (0%)

## Artifacts and commits

- docs/research/figma-booster-study/: question.md, scout-landscape.md, scout-primary.md, scout-contrary.md, claims.md, citation-check.md, recommendation.md
- docs/crew/figma-booster-study.md — копия recommendation.md
- .gitignore: добавлена строка `.crew/`
- Коммитов нет.

## Findings outside the task

- риск: MCP relay без аутентификации кроме канала (R1, P2), захват порта 3055 (R2, P2), нет ограничителей для агента (R3, P2) — в recommendation.md, вариант A.
- adjacent defect: Clean удаляет и `[DA-…` комментарии (R4), пропущенный `break` в mcp-commands.ts:130-161 (R10) — вариант B.
- debt: `@ts-nocheck` на mcp-commands.ts, нет тестов и линта — вариант C.
- Ничего не исправлялось.

## Owner feedback

нет

## Lessons

- extract_docs.py не находит документы, когда агент сдаёт отчёт через SubagentHandback, а writer без Write отдаёт файлы в чате; пришлось извлекать вручную.
- [extract-handback] extract_docs.py nothing found -> agent replies arrive via SubagentHandback / writer has no Write tool -> extract_docs should read handback tool input (fix: none)

## Open

- [process] recall запускался (из каталога проекта, «No standing owner feedback»), но до создания записи, поэтому не отметился в .crew/last-recall — снято.

## Rollback

Удалить docs/research/figma-booster-study/, docs/crew/ и строку `.crew/` из .gitignore; код плагина не менялся.

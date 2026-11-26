# Recommendation: Figma Booster — архитектура, возможности, качество, риски

## What you get

Карта плагина со ссылками на строки и список мест, где код расходится с тултипами и доками. После чтения вы сможете:

- **Выбирать, что чинить первым, по рискам.** Серьёзных рисков три, и все они в MCP. Relay пускает любого, кто знает канал (tools/mcp-socket.mjs:156-206). Плагин выполняет любую команду от того, кто слушает порт 3055, даже если это не ваш relay (ui.html:3253-3280). Всё остальное — риски помельче.
- **Одной строкой в regex убрать необратимое удаление комментариев другого инструмента (checklist-скрипта, `[DA-…`).** Опциональный переключатель из «После» — отдельная небольшая правка.
  До: Clean считает «своими» комментарии с `[booster:` или с `[DA-…` (ui.html:3678), хотя README, тултип и комментарий в коде обещают только маркер плагина (README.md:90-92, src/code.ts:2588-2589).
  После: Clean трогает только `[booster:`, а `[DA-…` удаляет только если вы включите это отдельно и явно.
- **Исправить три мелочи в поведении:**
  - Reset не стирает токен Figma (src/code.ts:4399-4407).
  - Styles Delete без выделения одним нажатием проходит всю страницу (src/code.ts:3311-3313). Тултип об этом говорит, откат — один Cmd+Z (ui.html:2620); устарел только комментарий в коде (src/code.ts:3071-3074).
  - Translate отправляет в Google и скрытые, и заблокированные слои (src/code.ts:1516-1526). Сама отправка в Google раскрыта в FAQ и README (ui.html:3111, README.md:106).
- **Поправить docs/CLAUDE.md и docs/MCP.md**, чтобы агенты не работали по устаревшей карте. Пример: в доке 40 команд MCP, в коде 43 (docs/MCP.md:3, src/mcp-commands.ts:55-189); в доке 5 скрытых по умолчанию кнопок, в коде 8 (docs/CLAUDE.md:113-114, ui.html:2640).

Чего здесь нет: проверки в живой Figma и в Chrome. Часть выводов держится на допущениях о поведении платформы. Они собраны в разделе Uncertainty, а для самого важного из них в Next step есть проверка примерно на 10 минут.

## Recommendation

Начать с варианта A в минимальном объёме, если в настройках MCP у вас (или у тех, кому вы даёте плагин) включён постоянно. Минимальный объём — три вещи:
- проверка Origin в relay;
- канал из `crypto.getRandomValues` вместо `Math.random`;
- в UI список разрешённых команд и подтверждение для удаляющих команд.

Почему A: только у рисков MCP уровень P2. Через них открытый файл можно целиком прочитать, изменить и удалить (tools/mcp-socket.mjs:127-128, 204-206; ui.html:3277-3280; src/mcp-commands.ts:2970-3080). К тому же плагин сам переподключается к порту 3055 каждые 5 с, пока MCP включён (ui.html:3284-3289). В тот же заход стоит поправить одну строку regex в Clean из варианта B (ui.html:3678): ошибка в нём ведёт к необратимой потере комментариев и прямо противоречит доке. Если MCP вы включаете редко и выключаете после работы, A теряет срочность: начните с B, а A сделайте следом. Вариант C (снять `@ts-nocheck`, тесты, разрезать code.ts) полезен перед крупной переделкой mcp-commands.ts. Но из найденных ошибок ни одна не требует его в первую очередь. Ближе всех к этому только пропущенный `break` (src/mcp-commands.ts:130-161), а он чинится одной строкой.

## Options

| option | for | against | evidence |
|---|---|---|---|
| A) Закрыть риски MCP: проверка Origin в relay (`verifyClient`), канал из CSPRNG с кнопкой «сменить», в UI allowlist команд, режим «только чтение» и подтверждение для delete_*/set_multiple_text_contents | Закрывает P2 R1 (канал как единственная защита) и R3 (нет ограничителей для агента); R2 (захват порта) — только частично, через allowlist и подтверждение в UI. Правки в двух местах: relay и обработчик сокета в UI | Отдельный секрет для relay потребует, чтобы его передавал внешний MCP-сервер `cursor-talk-to-figma-mcp`. Это чужой пакет, и он не изучался [hypothesis]. Проверка Origin зависит от того, какой Origin шлёт iframe Figma, а это не проверено. Против R2 relay-сторона не помогает: нужен контроль в UI | tools/mcp-socket.mjs:156, 168-180, 204-206; ui.html:3172-3176, 3198-3202, 3253-3289; src/mcp-commands.ts:85-88, 2970 |
| B) Точечные фиксы поведения: Clean только по `[booster:`; подтверждение или обязательное выделение для Styles Delete; Translate пропускает скрытые слои или предупреждает о них и сохраняет шрифты по диапазонам; Reset стирает `figmaToken`; `break`/ошибка после set_instance_overrides | Каждая правка маленькая и видна любому пользователю. R4 — единственная необратимая потеря данных вне MCP. Код приходит в согласие с README, тултипами и комментариями в коде | Ни один из рисков в B не выше P3. Действие R4 может быть ограничено комментариями владельца токена (допущение о Figma REST) | ui.html:3678-3681; src/code.ts:2588-2591, 3071-3074, 3311-3313, 3619-3621, 4399-4407, 4458-4465, 1516-1526; src/mcp-commands.ts:130-161 |
| C) Инженерная гигиена: снять `@ts-nocheck` с mcp-commands.ts, добавить `test`/`lint`, разрезать code.ts, типизировать протокол сообщений | Снижает риск регрессий в 4477 + 4252 строках без тестов. Strict tsc начнёт покрывать вторую половину TS-кода. Проглоченные ошибки станут видны | Самая дорогая по объёму работа, пользователь не увидит изменений. mcp-commands.ts взят из апстрима: после сильной правки его будет труднее сверять с исходником | src/mcp-commands.ts:1-5, 53; package.json:6-12; tsconfig.json:5; src/code.ts:4128-4477 |
| D) Ничего не менять в коде, только обновить доки (docs/CLAUDE.md, docs/MCP.md, README) | Агенты и люди получают верную карту. Хотя бы описаны риски MCP, токена и Translate | Ни один риск не закрыт. Clean продолжает удалять `[DA-…`, но теперь «по документации» | docs/MCP.md:3, 19; docs/CLAUDE.md:113-114, 156-160, 164; README.md:21, 90-92 |

## Evidence

- R1 (P2): «у MCP relay нет аутентификации, кроме имени канала, и нет проверки Origin/Host». Relay рассылает команду всем в канале: tools/mcp-socket.mjs:127-128. Без `verifyClient`: tools/mcp-socket.mjs:156. Команду принимает любой, кто сделал join: tools/mcp-socket.mjs:168-180, 204-206.
- R2 (P2): «плагин доверяет любому процессу на localhost:3055». Подключение: ui.html:3253. Отдаёт канал, fileKey и fileName: ui.html:3257. Выполняет любую `payload.command`: ui.html:3277-3280. Повтор каждые 5 с: ui.html:3289.
- R3 (P2): «нет режима только для чтения, подтверждения и лимита». Список команд: src/mcp-commands.ts:85-88. Удаление: src/mcp-commands.ts:2970. Sandbox проверяет только targetFileKey: src/code.ts:4161-4175.
- Канал: «10 символов [a-z0-9] из Math.random, не ротируется»: ui.html:3172-3177. Практической атаки на предсказуемость нет (опровергнуто, ui.html:3172-3176).
- R4: «`[booster:` ИЛИ `[DA-[A-Z]`»: ui.html:3678. Обещание «только маркер»: README.md:90-92, docs/AUDIT.md:214, ui.html:2613, src/code.ts:2588-2589. Смягчение — два нажатия: src/code.ts:4217-4228; ветки с ответами не трогаются: ui.html:3681.
- R5: «Styles Delete без выделения работает на всю страницу одним нажатием»: src/code.ts:3311-3313. Комментарий обещает подтверждение: src/code.ts:3071-3074. Комментарий ниже говорит «no second press»: src/code.ts:3619-3621. Сохранение версии не гарантировано, ошибка глотается: src/code.ts:3610-3616.
- R6/R6b: Translate берёт скрытые и заблокированные слои: src/code.ts:1516-1526, 4436-4447. Ставит шрифт первого символа на весь текст: src/code.ts:4458-4461.
- R7: «figmaToken не стирается при Reset»: src/code.ts:4399-4407. Токен уходит в UI при Find/Clean: src/code.ts:2584, 2599. При старте UI получает только флаг: src/code.ts:4267.
- R10: «set_instance_overrides без targetNodeIds проваливается в set_layout_mode»: src/mcp-commands.ts:130-161.
- Опровергнуто, а значит в планах не нужно: eval, `new Function` и строковые таймеры (src/code.ts:1442-1456); XSS дальше self-XSS (ui.html:2654, 2895, 3325); утечка токена через MCP (src/mcp-commands.ts:3806-4003).

## Uncertainty

| что не проверено | на что влияет | насколько важно |
|---|---|---|
| Блокирует ли Chrome (Private/Local Network Access) WebSocket с публичной страницы на ws://localhost:3055 | Реален ли в R1 путь «любая веб-страница». Если блокирует, R1 сужается до локальных процессов | Высоко: от этого зависит, A первым или B |
| Какой Origin шлёт iframe плагина Figma при `new WebSocket` (вероятно `null`, но это не проверено) | Как писать проверку Origin в relay так, чтобы не отрезать сам плагин | Высоко для реализации A, на выбор варианта не влияет |
| Умеет ли внешний `cursor-talk-to-figma-mcp@0.3.5` передавать что-то, кроме канала (ui.html:3198-3202) | Можно ли добавить отдельный секрет на relay без форка сервера | Средне: если не умеет, защита в A держится на Origin и контроле в UI |
| Удаляет ли Figma REST только комментарии их автора | Если да, R4 бьёт только по `[DA-…` комментариям, отправленным тем же токеном | Средне: необратимость остаётся, круг пострадавших сужается |
| Сбрасывает ли присвоение `characters` диапазоны размера, цвета и начертания (src/code.ts:4465) | Насколько сильно Translate портит форматирование, R6b | Низко–средне |
| Разделяется ли clientStorage по id манифеста `"1234567890"` (manifest.json:3) | Может ли другой dev-плагин с тем же id прочитать figmaToken | Низко, пока плагин не опубликован; при публикации id всё равно сменится |
| Примет ли Figma при публикации `ws://localhost` в allowedDomains и `enablePrivatePluginApi` (manifest.json:9-17); нужен ли `documentAccess: dynamic-page` | Можно ли опубликовать плагин без правок манифеста | Важно, только если вы собираетесь публиковать |
| Тела Wrap, Align, Grid, Art, Comp, BG sync, runAuditFix и styles-fix построчно не читались (README.md:77-117, docs/CLAUDE.md §5) | Возможности описаны по докам и тултипам. Для этих функций известны только длины, качество кода не оценено | Средне для варианта C, на A и B не влияет |

## Next step

Самая дешёвая проверка, которая меняет порядок A и B: доходит ли до relay веб-страница из браузера и какой Origin присылает сам плагин.

1. Временно добавьте лог в relay. В tools/mcp-socket.mjs:158 замените `wss.on('connection', ws => {` на `wss.on('connection', (ws, req) => { console.log('origin:', req.headers.origin);`.
2. Запустите relay: `npm run mcp:socket`.
3. Откройте плагин в Figma с включённым MCP. В консоли relay появится Origin плагина: это значение должна пропускать будущая проверка.
4. Откройте в Chrome любую публичную https-страницу и выполните в DevTools Console `const w = new WebSocket('ws://localhost:3055'); w.onopen = () => console.log('open'); w.onerror = e => console.log('blocked', e);`.
5. Решение:
   - Если в консоли `open`, а в логе relay `origin: https://…`, путь «веб-страница» реален. Делайте A первым, начиная с отказа в подключении для http(s)-Origin.
   - Если Chrome блокирует подключение или спрашивает разрешение на локальную сеть, R1 сужается до локальных процессов. Тогда первым идёт B (Clean regex), а A — следом.
6. Уберите строку лога.

## Appendix

### Архитектура и поток сообщений

```mermaid
flowchart LR
  user["Тулбар и панели — ui.html"] -- "post(type) → parent.postMessage (ui.html:2632)" --> sb["Sandbox — src/code.ts, figma.ui.onmessage (4128-4477)"]
  sb -- "figma.ui.postMessage (status, selection-info, start-*)" --> user
  user -- "GET gtx, текст в query (ui.html:3838)" --> gt["translate.googleapis.com"]
  user -- "REST comments + X-Figma-Token (ui.html:3690-3691)" --> fa["api.figma.com"]
  ai["AI-клиент"] --> mcp["MCP stdio: npx cursor-talk-to-figma-mcp@0.3.5 (ui.html:3198-3202)"]
  mcp -- "ws, join по каналу" --> relay["relay tools/mcp-socket.mjs, 127.0.0.1:3055 (:8-9)"]
  relay -- "broadcast команды (:127-128)" --> user
  user -- "execute-command (ui.html:3280)" --> sb
  sb -- "executeMcpCommand, 43 case (src/mcp-commands.ts:53-194)" --> sb
  sb -- "command-result / command-error (src/code.ts:4161-4175)" --> user
  user -- "ответ в сокет" --> relay
```

- Sandbox (src/code.ts + src/mcp-commands.ts → dist/src/code.js) держит figma API и clientStorage и не делает fetch (src/code.ts:4128; package.json:6-11).
- UI (ui.html) держит всю сеть, словарь, canvas-сэмплер BG и сокет MCP (ui.html:3253, 3666-3838).
- Вход UI→sandbox один: switch на 59 case (src/code.ts:4128-4477). Сообщение типизировано как `{ type: string }`, поля читаются через `(msg as any)` (src/code.ts:4134).

### Возможности

| кнопка / действие | что делает | где | глубина чтения |
|---|---|---|---|
| Wrap / Fix | Секция из фреймов, тёмные копии при наличии режима Dark | src/code.ts:143-300; README.md:25-32 | по доке и длине функции |
| Align, ← / →, Find (similar), Replace, 540, Zero, Dev | Раскладка, копирование, выбор похожих, замена, обёртка 540, (0,0), Ready for Dev | src/code.ts:4275-4321; README.md:34-51, 109-112 | по доке |
| Art ▸ | Art, 1px, 2.67x | ui.html:2602-2608 | по доке |
| Comp ▸ | Create, Comp+, Pick, Attach, Swap all (на весь файл) | ui.html:2624-2628; src/code.ts:1329-1337, 1408 | частично |
| BG sync | Красит базовую заливку цветом, отрендеренным под центром | src/code.ts:4130-4138, 3906-3914 | по доке |
| Audit ▸ Find / Fix / Clean, Radius | Проверка, комментарии через REST, привязка к токенам, удаление своих комментариев | src/code.ts:2584, 2599, 2641-2752; ui.html:3665-3832 | Clean и постинг прочитаны, тело Fix нет |
| Styles ▸ Fix / Delete | Привязка к токенам по точному совпадению / снятие привязок | src/code.ts:3311-3313, 3801-3916 | частично |
| Translate | 9 языков через неофициальный эндпоинт Google | src/code.ts:4436-4475; ui.html:3604, 3834-3847 | полностью |
| Кнопки Code | JSON-рецепт, whitelist из 12 операций, без eval | src/code.ts:1442-1479 | полностью |
| Settings: Token, MCP, Functions, Reset | Токен в clientStorage, панель MCP, вернуть скрытые кнопки, сброс | src/code.ts:4186-4207, 4399-4418; ui.html:3161-3289 | полностью |
| Clawd | 13 анимаций-шаблонов | ui.html:303-2421, 2694-2699 | полностью |

### Качество в цифрах

| метрика | значение | источник |
|---|---|---|
| Размеры | code.ts 4477, mcp-commands.ts 4252, ui.html 4012, mcp-socket.mjs 259 строк | src/code.ts:4477 |
| Сборка | `npm run build` проходит, бандл 302.8kb, dist совпадает с src [run] | package.json:7 |
| Тесты и линтер | скриптов нет | package.json:6-12 |
| Типизация | strict в tsconfig; mcp-commands.ts целиком под `@ts-nocheck` | tsconfig.json:5; src/mcp-commands.ts:1 |
| `any` / `as any` / ts-ignore | 126 (±1) в code.ts, 2 в mcp-commands.ts | src/code.ts:1182, 1442 |
| Пустые catch | 33 в code.ts, 2 в ui.html, плюс catch только с комментарием | src/code.ts:1165-1218, 3614-3616; ui.html:3763 |
| Глобальное состояние | 14 module-level `let` | src/code.ts:681, 1487-1489, 1549-1550, 2592, 2605-2606, 3906, 3912-3914 |
| Диспетчеризация | 59 case в onmessage, 43 case в executeMcpCommand (~142 строки) | src/code.ts:4128-4477; src/mcp-commands.ts:53-194 |
| Длинные функции | auditNode ~300, setMultipleTextContents ~270, scanTextNodes ~235 | src/code.ts:1972-2270; src/mcp-commands.ts:2309-2579, 1898-2134 |
| Асинхронный API | getNodeByIdAsync 10 + 47, синхронного getNodeById нет | src/code.ts:1408; src/mcp-commands.ts:2231 |
| innerHTML | 36; имя своей кнопки без экранирования (только self-XSS) | ui.html:2654, 2895, 3325 |

### Риски с исправлениями

| id | уровень | риск | исправление | где |
|---|---|---|---|---|
| R1 | P2 | Relay: кроме канала, защиты нет, Origin/Host не проверяются | `verifyClient` с отказом для http(s)-Origin; при возможности — секрет | tools/mcp-socket.mjs:156, 168-180 |
| R2 | P2 | Плагин доверяет любому процессу на :3055 и сам ему переподключается | Allowlist команд и подтверждение удаляющих команд в UI; автоподключение только по нажатию Connect | ui.html:3253-3289 |
| R3 | P2 | Нет режима «только чтение», подтверждений и лимитов для агента | Переключатель read-only в панели MCP; лимит числа узлов в delete_multiple_nodes | ui.html:3277-3280; src/mcp-commands.ts:85-88, 2970 |
| R1a | P3 | Канал из Math.random, не ротируется, печатается в stdout | `crypto.getRandomValues`, кнопка «сменить канал», не печатать канал в лог | ui.html:3172-3176; tools/mcp-socket.mjs:121, 190 |
| R4 | P3 (необратимо) | Clean удаляет и `[DA-…` | Только `[booster:`; `[DA-` по явной опции | ui.html:3678 |
| R5 | P3 | Styles Delete на всю страницу одним нажатием | Требовать выделение или добавить второе нажатие; привести в порядок комментарии 3071-3074 / 3619-3621 | src/code.ts:3311-3313 |
| R6 | P3 | Translate отправляет скрытые и заблокированные слои | Пропускать их или показать число и спросить | src/code.ts:1516-1526 |
| R6b | P3 | Шрифт первого символа ставится на весь текст | Сохранять шрифты по диапазонам | src/code.ts:4458-4465 |
| R7 | P3 | Токен переживает Reset; про нужные scope ничего не сказано | Удалять `figmaToken` в reset-all; подсказка о scope в поле ввода | src/code.ts:4399-4407; ui.html:3037 |
| R8 | P3 | Дока не говорит, что данные дизайна уходят агенту и его модели | Одно предложение в docs/MCP.md | docs/MCP.md:19; src/mcp-commands.ts:1486-1495 |
| R9 | P3 | Нет полных текстов лицензий словарей | Добавить тексты MIT/BSD-3 | THIRD_PARTY_NOTICES.md:50-65 |
| R10 | P3 | Нет `break` после set_instance_overrides | `throw new Error("Missing targetNodeIds")` перед строкой 160 | src/mcp-commands.ts:130-161 |
| — | P3, допущение | `npx -y` стороннего пакета | Закрепить версию (уже 0.3.5), прочитать пакет | ui.html:3198-3202 |
| — | допущение | clientStorage по id-заглушке, публикация с ws://localhost, documentAccess | Проверить при подготовке к публикации | manifest.json:3, 9-17 |

### Расхождения доков с кодом

- docs/MCP.md:3 — «40 tools», в коде 43 case (src/mcp-commands.ts:55-189), плюс list_files в relay (tools/mcp-socket.mjs:87-95).
- docs/MCP.md:19 — про мост верно, но не сказано, что данные получает агент (src/mcp-commands.ts:1486-1495).
- docs/CLAUDE.md:93-105 — в TOOLS нет syncbg, audit, radius и styles (ui.html:2577-2599).
- docs/CLAUDE.md:113-114 и README.md:21 — 5 скрытых по умолчанию кнопок, в коде 8 (ui.html:2640). Про Radius README отдельно говорит, что он скрыт (README.md:95).
- docs/CLAUDE.md:156-160 — в списке ключей нет figmaToken, hiddenSeed и defaultConnectorId; не сказано, что токен переживает Reset (src/code.ts:4399-4407).
- docs/CLAUDE.md:164 — 14 шаблонов Clawd, в коде 13 (ui.html:303-2421).
- docs/CLAUDE.md:23 — «strict tsc», но mcp-commands.ts под `@ts-nocheck` (src/mcp-commands.ts:1).
- README.md:77-97 — нет раздела о Styles (ui.html:2620).
- README.md:90-92, docs/AUDIT.md:214, ui.html:2613, src/code.ts:2588-2589 — «только маркер плагина», а regex берёт и `[DA-` (ui.html:3678).
- src/code.ts:3071-3074 обещает подтверждение, а src/code.ts:3619-3621 описывает «one press… no second press».

### Метод

- Источник — только код репозитория на HEAD 2026-11-26 (question.md:13-14).
- Скауты: LANDSCAPE — sonnet, PRIMARY — sonnet, CONTRARY — opus (security-auditor).
- SYNTHESIS (claims.md) — opus.
- CITATION_CHECK — sonnet: проверено 93 строки, 85 подтверждены, 8 исправлены в этом проходе. Также применены замечания об уровнях: R2 → P2, R1a → P3, в заголовке R4 добавлено «необратимо».
- Сборку (`npm run build`, совпадение dist, `node --check` трёх блоков script) проверил диспетчер [run].
- FIX и RECOMMENDATION — opus (technical writer). При правке перепроверены по коду: 14 module-level `let` и 59 case (src/code.ts), строки 2-5 и 191-194 (src/mcp-commands.ts), флаг `has` (src/code.ts:4267), regex Clean (ui.html:3678), try/catch вокруг сохранения версии (src/code.ts:3610-3616), шрифт в Translate (src/code.ts:4458-4465).

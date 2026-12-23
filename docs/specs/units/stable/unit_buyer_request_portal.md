---
id: buyer_request_portal
rule_refs: none
non_behavior_blocks:
  - Техническое решение
---

# Кабинет покупателя

## Design Narrative

### Ответственность

Единица отвечает за публичную страницу одной учебной заявки торговой компании: покупатель видит, как идёт подбор, какие позиции предложены, текущую оценку стоимости и доступный ему следующий шаг. Та же страница показывает независимое состояние оплаты и позволяет получить приложенный учебный счёт.

Покупатель входит по прямой HTTPS-ссылке и не проходит регистрацию. На первом экране он должен быстро понять номер заявки, текущий этап, нужен ли ответ с его стороны и какую сумму уже можно оценить. Длинные товарные наименования остаются читаемыми, а связь между запросом клиента и предложением поставщика видна в каждой строке.

### Роли клиентской организации

Кабинетом пользуются три роли со стороны покупателя:

- **Закупщик или инициатор** следит за этапом заявки, составом предложения и следующим действием.
- **Бухгалтер или плательщик** проверяет реквизиты, стоимость, отдельный статус оплаты и учебный счёт.
- **Согласующий или руководитель** оценивает полноту предложения, неподобранные позиции и текущую сумму.

Все роли работают с одной заявкой и учебными данными. Это разные задачи в клиентском кабинете, а не отдельные системные права. Сотрудники торговой компании и внутренние операции подбора, продаж или склада не входят в ответственность этой единицы.

### Навигация и визуальное направление

Кабинет остаётся единым контекстом заявки с тремя разделами: «Обзор заявки», «Предложение» и «Документы и оплата». Закупщик ориентируется по этапу и составу предложения, бухгалтер — по реквизитам, статусу оплаты и счёту, согласующий — по полноте предложения и текущей оценке. Общая навигация помогает каждой роли перейти к нужной задаче, не создавая отдельных копий данных или ролевых разрешений.

Выбрано сдержанное направление «коммерческий документ, которому доверяют»: чёткая типографическая иерархия, строгая работа с табличными данными и суммами, спокойная палитра и ограниченные акценты для действия, текущего шага и ожидания. На широких экранах подпись и значение суммы в строке предложения выровнены по одному правому краю; остальные подписи и значения также сохраняют общую ось своей колонки. На узких экранах подписи и значения остаются выровнены по левому краю. Неподобранная позиция обозначается как ожидание, а не ошибка. Декоративные эффекты не должны отвлекать от состава предложения, итогов и следующего шага; повторяющиеся карточки, тени, градиенты и иконки используются только при ясной смысловой функции.

### Статусы обработки заявки

Обработка заявки описывает работу с подбором и исполнением заказа. Она не описывает оплату. Публичные названия этапов:

| Код этапа | Название для покупателя | Значение и следующий шаг |
|---|---|---|
| `received` | Заявка получена | Заявка зарегистрирована; начинается подбор. От покупателя пока не требуется действие. |
| `sourcing` | Подбираем товары | Сотрудники ищут предложения поставщиков; часть позиций может оставаться без предложения. После подбора покупателю покажут предложение. |
| `offer_ready` | Предложение готово | У каждой исходной позиции есть предложение либо явно указано, что товар подобрать не удалось. Покупателю нужно проверить предложение и решить, продолжать ли по доступным позициям. |
| `fulfillment` | Готовим отгрузку | Покупатель принял предложение, оплата подтверждена, компания организует отгрузку. От покупателя пока не требуется действие. |
| `completed` | Заявка завершена | Исполнение заявки завершено. |

Переходы: `received` → `sourcing` после начала подбора; `sourcing` → `offer_ready`, когда у каждой позиции есть предложение или явный исход «не удалось подобрать»; `offer_ready` → `fulfillment` после принятия покупателем доступного предложения и подтверждения оплаты; `fulfillment` → `completed` после завершения отгрузки. Страница показывает пройденные, текущий и будущие этапы, краткое объяснение текущего этапа, следующий шаг и явную пометку о действии покупателя.

### Оплата

Оплата имеет отдельное состояние: счёт ещё не выставлен, счёт ожидает оплаты или оплачен. Выставление счёта не означает, что заявка завершена; подбор и оплата могут иметь разные текущие состояния. В исходной учебной заявке счёт доступен, а оплата не подтверждена.

### Позиции заявки и итог

В исходной заявке десять строк: девять подобраны, одна ожидает подбора. Для каждой подобранной строки страница связывает наименование из заявки клиента с наименованием предложения поставщика и показывает количество, единицу, цену за единицу, сумму строки и известный срок отгрузки. Исходное имя и предложение поставщика имеют разные подписи, чтобы различие наименований не выглядело как две несвязанные позиции.

Десятая позиция — «Тройник DN160/110 45°», 4 шт. — остаётся видимой, но без поставщика, цены, суммы и срока отгрузки. Её состояние обозначается словами «Подбор не завершён» или равнозначной ясной подписью. Отсутствующие значения не выводятся как нули и не выглядят бесплатным товаром.

Итог 131 786 ₽ включает только девять оценённых позиций. Страница называет его текущей суммой по подобранным товарам и поясняет, что сумма может измениться, когда появится предложение по последней позиции или изменятся подтверждённые условия поставщика. Суммы позиции берутся из учебных данных; новая цена для ожидающей позиции в исходный сценарий не добавляется.

### Демо-сценарии

Поскольку прототип не получает обновления от учётной системы, видимые состояния переключаются через заметный, но явно демонстрационный селектор «Демо-сценарий». Переключение меняет только отображаемый снимок и не имитирует реальное подтверждение заказа или платёж.

Селектор содержит четыре снимка:

1. «Заявка получена»: этап `received`, 0 из 10 позиций подобраны, оценённой суммы нет, счёт ещё не выставлен.
2. «Подбор товаров»: исходный снимок заявки — этап `sourcing`, 9 из 10 подобраны, одна ожидает подбора, текущая сумма 131 786 ₽, доступен исходный неоплаченный учебный счёт. Это сценарий, выбранный при открытии страницы.
3. «Предложение готово»: этап `offer_ready`, девять позиций имеют предложения, по десятой явно указано, что подобрать её не удалось. Сумма по девяти предложениям остаётся 131 786 ₽; покупателю предлагается проверить доступные позиции. Счёт в этом демонстрационном снимке ещё не выставлен.
4. «Готовим отгрузку»: этап `fulfillment`, предложение принято и оплата показана как подтверждённая. Счёт из исходного снимка здесь не предлагается, поскольку его текст содержит статус «не оплачено».

Каждый снимок помечен как демонстрационный. При переключении обновляются этап обработки, статус оплаты, действие покупателя, состояние позиций, сумма и доступность счёта. Селектор не меняет содержимое исходного учебного набора.

### Учебный счёт

Для исходного снимка подборов доступен файл `invoice-demo.pdf`, счёт DEMO-853933. Кнопка или ссылка действительно открывает либо скачивает приложенный одностраничный PDF без входа в аккаунт. Страница предупреждает, что документ учебный и не предназначен для оплаты. Счёт включает девять оценённых позиций на 131 786 ₽ и прямо сообщает, что позиция 10 в него не включена, поскольку ожидает подбора.

### Компоновка и доступность

Страница сохраняет смысл на широком экране и телефоне. На узком экране данные перестраиваются без горизонтальной прокрутки всей страницы; длинные наименования переносятся и не обрезаются так, чтобы скрывать различие между исходной позицией и предложением. Текущий этап, неоплаченный счёт, незавершённый подбор и демонстрационный режим обозначаются текстом, а не только цветом. Селектор сценария и ссылка на счёт доступны с клавиатуры и имеют понятные подписи.

### Техническое решение

Прототип — статическое клиентское приложение на React, TypeScript и Vite с собственными CSS-стилями. Учебная заявка и демонстрационные снимки хранятся как статические данные; PDF отдаётся как статический файл. Такой стек поддерживает интерактивное переключение нескольких согласованных состояний и проверку структуры учебных данных, не добавляя сервер, который заданию не нужен.

Для публикации выбран Netlify: Vite собирает приложение командой `npm run build`, а Netlify публикует каталог `dist/`. Публичный URL остаётся результатом deploy; он должен открывать страницу напрямую по HTTPS без входа в аккаунт.

### Границы прототипа

Прототип не аутентифицирует покупателей, не подключается к учётной системе или поставщикам, не изменяет заявку, не отправляет покупателю реальное предложение, не принимает оплату и не отслеживает реальную отгрузку. Переключение демо-сценария — просмотр заранее подготовленных снимков, а не действие в заказе. Все реквизиты и документы вымышлены и предназначены только для демонстрации.

### Доставка и README

Демо опубликовано на Netlify по прямой HTTPS-ссылке без требования входа: https://heroic-cat-6f58cf.netlify.app/. Исходный код доступен проверяющему в публичном репозитории https://github.com/Emil-BAD/buyer-request-portal; ветка `main` подключена как источник Netlify-сборки и последующих deploy. README содержит выбранный стек и причины выбора, команды установки и локального запуска, воспроизводимые шаги публикации в Netlify, ограничения статического прототипа и отсутствие production-бэкенда. README также раскрывает использование AI при подготовке проекта.

## Promises

promises:
  - id: buyer_request_portal.processing_lifecycle
    summary: Покупатель видит отдельный процесс обработки заявки, текущий этап и следующий шаг.
    source: [Статусы обработки заявки]
    contract:
      state_machine:
        states: [received, sourcing, offer_ready, fulfillment, completed]
        initial: received
        transitions:
          - {from: received, event: matching_started, to: sourcing}
          - {from: sourcing, event: all_positions_resolved, to: offer_ready}
          - {from: offer_ready, event: buyer_accepts_and_payment_confirmed, to: fulfillment}
          - {from: fulfillment, event: delivery_completed, to: completed}
      invariants:
        - "The buyer-facing labels are: received — «Заявка получена»; sourcing — «Подбираем товары»; offer_ready — «Предложение готово»; fulfillment — «Готовим отгрузку»; completed — «Заявка завершена»."
        - "The page identifies completed, current, and upcoming processing stages, explains what the current stage means, and states the next step and whether the buyer must act."
        - "The sourcing-to-offer_ready transition is available only after every request position has either a priced supplier offer or an explicit unavailable outcome."
        - "The offer_ready-to-fulfillment transition requires buyer acceptance and confirmed payment."

  - id: buyer_request_portal.payment_lifecycle
    summary: Покупатель видит состояние оплаты отдельно от этапа обработки заявки.
    source: [Оплата]
    contract:
      state_machine:
        states: [not_issued, unpaid, paid]
        initial: not_issued
        transitions:
          - {from: not_issued, event: invoice_issued, to: unpaid}
          - {from: unpaid, event: payment_confirmed, to: paid}
      invariants:
        - "The buyer-facing payment labels are: not_issued — «Счёт ещё не выставлен»; unpaid — «Ожидает оплаты»; paid — «Оплачен»."
        - "The payment status is shown as a separate value and never replaces or implies the request processing status."
        - "In the source request snapshot, the invoice is available and the payment state is unpaid."

  - id: buyer_request_portal.request_summary
    summary: Страница показывает номер заявки и учебные реквизиты плательщика.
    source: [Ответственность]
    contract:
      invariants:
        - "Opening the application root URL over HTTPS without an account displays request number 853933 and payer ООО Учебный покупатель."
        - "The payer details are ИНН 0000000000, КПП 000000000, Учебный адрес, дом 0, and buyer@example.com."
        - "The page makes the current processing status, current evaluated amount, and next step easy to find before or alongside the full item list."
        - "The page marks the payer details as fictional training data."

  - id: buyer_request_portal.quoted_positions
    summary: Каждая строка связывает исходный товар клиента с предложением поставщика и корректной ценой.
    source: [Позиции заявки и итог]
    contract:
      invariants:
        - "The source request contains exactly 10 positions: 9 matched and 1 pending."
        - "Each matched position exposes the client-requested name, supplier offer name, quantity, unit, unit price, line total, and known shipping ETA as one visibly associated row or card."
        - "The pending source position is Тройник DN160/110 45°, quantity 4 шт.; it has no supplier name, price, line total, or shipping ETA and is explicitly labelled as awaiting supplier matching."
        - "A position with no supplier offer is never rendered as free or as a zero-priced line and is excluded from the evaluated amount."
        - "The source snapshot displays 131 786 ₽ as the current sum of the 9 priced positions and explains that the amount can change when the pending position or supplier terms are resolved."
        - "Known ETAs are shown as supplied: positions 1–7 have 2–3 working days after payment, and positions 8–9 have 5–7 working days after payment."

  - id: buyer_request_portal.demo_snapshots
    summary: Покупатель может просмотреть несколько ясно обозначенных демонстрационных состояний.
    source: [Демо-сценарии]
    contract:
      invariants:
        - "A labelled demo-scenario selector exposes received, sourcing, offer_ready, and fulfillment snapshots."
        - "The initial snapshot is sourcing and exactly matches the source request: 9 matched positions, 1 pending position, 131 786 ₽ evaluated amount, and an available unpaid training invoice."
        - "The received snapshot shows 0 of 10 positions matched, no evaluated amount, and no issued invoice."
        - "The offer_ready snapshot shows 9 priced positions and 1 explicitly unavailable position, preserves the 131 786 ₽ sum of the 9 priced positions, and asks the buyer to review the available offer."
        - "The fulfillment snapshot shows confirmed payment and no buyer action; it does not offer the source invoice whose document text says unpaid."
        - "Changing the selected snapshot updates all dependent visible status, action, line-resolution, amount, and invoice-availability values without changing the source request data."
        - "Every non-source snapshot is clearly marked as a demonstration and never appears to be a live change to the buyer's request."

  - id: buyer_request_portal.invoice_download
    summary: В исходном снимке покупатель может получить точный учебный PDF-счёт.
    source: [Учебный счёт]
    contract:
      invariants:
        - "The sourcing snapshot offers invoice DEMO-853933 as a working link to /materials/invoice-demo.pdf with the filename invoice-demo.pdf."
        - "Following the invoice link without authentication returns the supplied one-page PDF document, not an HTML placeholder or a generated substitute."
        - "The page labels the invoice as a training document that is not intended for real payment."
        - "The linked invoice contains only the 9 priced positions, totals 131 786 ₽, identifies position 10 as awaiting matching and excluded, and shows payment as unpaid."

  - id: buyer_request_portal.responsive_presentation
    summary: Страница и длинные товарные наименования остаются читаемыми на телефоне и компьютере.
    source: [Компоновка и доступность]
    contract:
      invariants:
        - "At viewport widths of 320, 360, 768, and 1440 px, the page presents the request details, item relationships, statuses, and actions without horizontal page scrolling."
        - "Long client and supplier product names wrap and remain distinguishable without truncation that hides their identity."
        - "Status meaning is available in text and is not conveyed by color alone."
        - "The demo selector and invoice link have accessible names and can be operated by keyboard."
        - "At 200% zoom, role-relevant content and primary actions remain available without loss of operation."
        - "Text and interactive controls meet WCAG AA contrast requirements."

  - id: buyer_request_portal.prototype_boundary
    summary: Прототип работает как статическое демо и не выполняет реальные операции с заказом или оплатой.
    source: [Границы прототипа]
    contract:
      invariants:
        - "Opening or switching a demo snapshot requires no account and performs no write to an order, payment, supplier, or fulfillment system."
        - "The frontend uses training data only and does not claim that a demo scenario changes a real request."
        - "The prototype does not accept or process real payments."

  - id: buyer_request_portal.buyer_role_journeys
    summary: Закупщик, плательщик и согласующий находят нужную информацию в одном кабинете заявки.
    source: [Роли клиентской организации, Навигация и визуальное направление]
    contract:
      invariants:
        - "The customer-side roles are purchaser or initiator, payer or accountant, and approver or manager."
        - "The request overview exposes current processing status, buyer action, provisional amount, and unresolved positions."
        - "The offer section visibly connects requested and supplier product names and exposes quantities, pricing, totals, and shipping estimates."
        - "The documents and payment section exposes payer details, payment status independently from processing, and the training invoice when available."
        - "The three roles use the same request data and shared navigation; the prototype does not introduce authentication or role-based permissions."
        - "Internal sales, sourcing, warehouse, and administration workflows for the trading company are outside this unit."

  - id: buyer_request_portal.b2b_visual_direction
    summary: Визуальный язык поддерживает доверие и чтение коммерческих данных.
    source: [Навигация и визуальное направление]
    contract:
      invariants:
        - "The interface uses a consistent typographic and spacing hierarchy appropriate to a professional B2B request and invoice workflow."
        - "Amounts and numeric facts are easy to scan and align; product names and supplier mappings remain visibly associated."
        - "At wide viewport widths, each position's amount label and amount value share a right alignment edge; at narrower widths, both are left-aligned."
        - "Current status, buyer action, pending matching, and payment meaning remain understandable without color alone."
        - "Decorative cards, shadows, gradients, and icons do not repeat without a clear grouping or action purpose and do not compete with request data."
        - "The pending position is styled as an unresolved business state, not as an error or free item."

  - id: buyer_request_portal.public_delivery
    summary: Проверяющий может открыть опубликованный прототип, получить исходный код и повторить публикацию по README.
    source: [Доставка и README]
    contract:
      invariants:
        - "The deployed demo is reachable directly over HTTPS without account sign-in."
        - "Netlify builds the Vite application with npm run build and publishes dist/."
        - "The GitHub source repository is accessible to the reviewer without a private invitation."
        - "README explains React, TypeScript, Vite, and CSS choices; includes npm ci, npm run dev, and npm run build commands; and gives reproducible Netlify publication steps."
        - "README states that no production backend is implemented, lists prototype limitations, and discloses AI assistance."

## Acceptance Items

acceptance_item_set:
  - id: buyer_request_portal.processing_status
    promise: buyer_request_portal.processing_lifecycle
    source: [Статусы обработки заявки]
    description: |
      Given the demo snapshot is received
      When the buyer opens the request page
      Then the processing step is «Заявка получена», later steps are visibly upcoming, and the page says that no buyer action is currently required

      Given the demo snapshot is sourcing
      When the buyer opens the request page
      Then «Подбираем товары» is the current processing step and the next step is explained without implying that the request is already complete

      Given the demo snapshot is offer_ready
      When the buyer opens the request page
      Then «Предложение готово» is the current processing step and the buyer is asked to review the available offer
    verification_type: testable
    verification_surface: ui
    implementation_surface: src
    verification_method: Manual browser review compares the current step, completed and upcoming steps, and buyer-action text in each demo snapshot.
    pass_condition: The five processing states use the exact labels declared by the promise, and the visible transition order is received → sourcing → offer_ready → fulfillment → completed.
    runnable: no
    not_runnable_reason: Automated browser tests are not configured; review the four selectable snapshots in the published demo.
    target: request processing status timeline
    evidence_requirements: [browser_review, status_copy_review]

  - id: buyer_request_portal.payment_status
    promise: buyer_request_portal.payment_lifecycle
    source: [Оплата]
    description: |
      Given the source request snapshot has an available invoice that is awaiting payment
      When the buyer opens the request page
      Then the page separately shows «Подбираем товары» and «Ожидает оплаты»

      Given the received demo snapshot has no invoice
      When the buyer opens the request page
      Then payment is shown as «Счёт ещё не выставлен» and is not inferred from the processing step
    verification_type: testable
    verification_surface: ui
    implementation_surface: src
    verification_method: Manual browser review checks processing and payment labels independently for source and received snapshots.
    pass_condition: The source snapshot renders processing as sourcing and payment as unpaid; the received snapshot renders payment as not_issued.
    runnable: no
    not_runnable_reason: Automated browser tests are not configured; review the source and received snapshots in the published demo.
    target: independent processing and payment indicators
    evidence_requirements: [browser_review]

  - id: buyer_request_portal.request_identity
    promise: buyer_request_portal.request_summary
    source: [Ответственность]
    description: |
      Given a buyer opens the published application URL without an account
      When the request summary is displayed
      Then request 853933 and the payer name, INN, KPP, address, and email are visible with a training-data notice

      Given the page is viewed on a narrow screen
      When the buyer scans the top-level summary
      Then the request number, current processing status, evaluated amount, and next step remain discoverable
    verification_type: testable
    verification_surface: ui
    implementation_surface: src
    verification_method: Browser assertions verify the exact training identity and a visual review checks the first-screen information hierarchy.
    pass_condition: The page shows ООО Учебный покупатель, ИНН 0000000000, КПП 000000000, Учебный адрес, дом 0, buyer@example.com, and request number 853933.
    runnable: no
    not_runnable_reason: Automated browser tests are not configured; review the published demo at desktop and narrow viewport widths.
    target: request identity and payer summary
    evidence_requirements: [browser_review, visual_review_pass]

  - id: buyer_request_portal.position_quotes
    promise: buyer_request_portal.quoted_positions
    source: [Позиции заявки и итог]
    description: |
      Given the source request snapshot contains 10 positions, 9 matched and position 10 pending
      When the buyer inspects the position list
      Then each matched row associates the client name with the supplier name and shows quantity, unit, unit price, line total, and known shipping ETA

      Given position 10 is «Тройник DN160/110 45°», quantity 4 шт., with no supplier offer
      When the buyer inspects that row and the total
      Then the row is explicitly pending, has no zero or free price, and is excluded from the 131 786 ₽ evaluated amount

      Given one product has a long client or supplier name
      When the position list is viewed
      Then both names remain readable and associated with the same position
    verification_type: testable
    verification_surface: ui
    implementation_surface: src
    verification_method: Manual browser review compares all 10 visible position states and reconciles the displayed total with the 9 priced source rows.
    pass_condition: Exactly 9 matched rows and 1 pending row are shown; matched line values and ETAs agree with the training data; the evaluated subtotal is 131 786 ₽ and excludes position 10.
    runnable: no
    not_runnable_reason: Automated browser tests are not configured; reconcile the visible rows with the training data in the published demo.
    target: position quote list and provisional total
    evidence_requirements: [browser_review, training_data_reconciliation]

  - id: buyer_request_portal.demo_state_selection
    promise: buyer_request_portal.demo_snapshots
    source: [Демо-сценарии]
    description: |
      Given the request page opens
      When the buyer uses the «Демо-сценарий» selector to choose received, sourcing, offer_ready, or fulfillment
      Then the page displays the corresponding coherent processing, payment, position, total, buyer-action, and invoice-availability snapshot

      Given the buyer switches away from the source snapshot and back to sourcing
      When the source snapshot is displayed again
      Then the 9 matched positions, 1 pending position, 131 786 ₽ total, and unpaid invoice state are restored without altering source data
    verification_type: testable
    verification_surface: ui
    implementation_surface: src
    verification_method: Manual browser review exercises every selector option and compares dependent visible values with the declared snapshot.
    pass_condition: All four snapshots are selectable, the source snapshot is the default, and no snapshot presents the unresolved position as priced or the demo switch as a real order action.
    runnable: no
    not_runnable_reason: Automated browser tests are not configured; review every selector option in the published demo.
    target: demo scenario selector
    evidence_requirements: [browser_review, snapshot_consistency_review]

  - id: buyer_request_portal.invoice_access
    promise: buyer_request_portal.invoice_download
    source: [Учебный счёт]
    description: |
      Given the sourcing snapshot is selected and invoice DEMO-853933 is available
      When the buyer activates the invoice link
      Then the browser opens or downloads the supplied one-page PDF and the UI identifies it as an unpaid training document, not a real payment request

      Given a different demo snapshot is selected
      When its invoice availability is not_issued
      Then the source PDF is not presented as that snapshot's invoice
    verification_type: testable
    verification_surface: browser_download
    implementation_surface: src
    verification_method: Browser download inspection confirms the public PDF response and compares its content with the supplied training invoice.
    pass_condition: The sourcing snapshot retrieves the actual PDF at /materials/invoice-demo.pdf as invoice-demo.pdf; its DEMO-853933 number and 131 786 ₽ total match the displayed source snapshot.
    runnable: no
    not_runnable_reason: Automated browser download checks are not configured; the public invoice download was confirmed in the published demo.
    target: training invoice download
    evidence_requirements: [downloaded_pdf_inspection]

  - id: buyer_request_portal.responsive_ui
    promise: buyer_request_portal.responsive_presentation
    source: [Компоновка и доступность]
    description: The request summary, role-relevant information, status indicators, item relationships, and demo selector are readable at 320 px, 360 px, 768 px, and 1440 px widths and at 200% zoom; long product names wrap, status meaning includes text, and the selector and invoice link work by keyboard.
    verification_type: reviewable
    verification_surface: responsive_ui
    implementation_surface: src
    verification_method: Human visual and keyboard review checks representative phone, tablet, and desktop viewports.
    pass_condition: There is no horizontal page scroll at the declared widths; client and supplier names remain readable; status meaning is not color-only; controls are keyboard operable with visible focus; text and controls meet WCAG AA contrast.
    runnable: no
    not_runnable_reason: Viewport-specific automated checks are not configured; review the published demo at the declared widths.
    target: responsive request page
    evidence_requirements: [visual_review_pass, keyboard_review_pass]

  - id: buyer_request_portal.prototype_boundary
    promise: buyer_request_portal.prototype_boundary
    source: [Границы прототипа]
    description: Inspection of the application confirms that all visible request data is training data, no account is required, and the demo selector does not submit order, supplier, payment, or fulfillment changes.
    verification_type: inspectable
    verification_surface: application_boundary
    implementation_surface: src
    verification_method: Source and browser inspection confirms static read-only demo behavior and the absence of account and payment flows.
    pass_condition: No real order or payment action is available, no login gate blocks the public demo, and training status is disclosed.
    runnable: no
    not_runnable_reason: No automated boundary checks are configured; inspect the published demo and its static source.
    target: static prototype boundary
    evidence_requirements: [source_inspection, browser_review]

  - id: buyer_request_portal.role_sections
    promise: buyer_request_portal.buyer_role_journeys
    source: [Роли клиентской организации, Навигация и визуальное направление]
    description: |
      Given a customer-side user acts as a purchaser or initiator
      When they open the request overview and offer section
      Then they can find the current processing step, any requested action, supplier matches, and the unresolved position

      Given a customer-side user acts as a payer or accountant
      When they open documents and payment
      Then they can find payer details, the payment state, and the available training invoice

      Given a customer-side user acts as an approver or manager
      When they review the request
      Then they can find the provisional total, the completeness of supplier matching, and the current request step
    verification_type: reviewable
    verification_surface: role_journeys
    implementation_surface: src
    verification_method: Human review follows the three customer-side tasks through shared navigation and confirms that the same training request remains in view.
    pass_condition: Each role can reach its relevant information from the three shared sections; no role selector, separate data copy, or permission system is required to understand the request.
    runnable: no
    not_runnable_reason: Role journeys require human information-priority review; automated browser checks are not configured.
    target: role-focused buyer request experience
    evidence_requirements: [role_journey_review, shared_request_state_review]

  - id: buyer_request_portal.visual_direction
    promise: buyer_request_portal.b2b_visual_direction
    source: [Навигация и визуальное направление]
    description: The three request sections share a restrained, document-led B2B visual language that prioritizes status, next action, product relationships, payment facts, and aligned amounts over decoration. For wide offer rows, the «Сумма» label and amount value share the same right edge; on narrow layouts both align left.
    verification_type: reviewable
    verification_surface: visual_review
    implementation_surface: src
    verification_method: Human visual review compares the overview, offer, and documents sections for hierarchy, consistency, data readability, and meaningful use of emphasis.
    pass_condition: The page has a clear information hierarchy; amounts and product mappings remain easy to scan; each offer row aligns the «Сумма» label with its value at one right edge on wide layouts and keeps both left-aligned on narrow layouts; decoration does not obscure meaning; pending, payment, and processing states are distinguishable by text.
    runnable: no
    not_runnable_reason: The selected art direction requires human visual critique; automated browser checks are not configured.
    target: document-led B2B visual system
    evidence_requirements: [visual_review_pass, data_legibility_review]

  - id: buyer_request_portal.public_handoff
    promise: buyer_request_portal.public_delivery
    source: [Доставка и README]
    description: A reviewer can open the deployed application directly over HTTPS, access the source repository, follow README commands to run and build locally, and follow its publication steps.
    verification_type: reviewable
    verification_surface: public_delivery
    implementation_surface: README.md
    verification_method: Human review opens the public demo and repository and follows the documented local and publication commands.
    pass_condition: The demo requires no login; Netlify publishes dist/ after npm run build; the GitHub repository is reviewer-accessible; README contains the declared stack rationale, npm ci, npm run dev, npm run build, reproducible Netlify publication steps, limitations, no-backend statement, and AI disclosure.
    runnable: no
    not_runnable_reason: This review item is satisfied by inspecting the live links and README, not by a local test command.
    target: public demo and handoff documentation
    evidence_requirements: [public_https_access, repository_access, readme_review]

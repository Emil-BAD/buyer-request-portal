# План реализации кабинета покупателя

Основание: кандидат SpecFlow `buyer_request_portal` и его 9 promises / 9 acceptance items. Реализация начинается от кандидата; source of truth и acceptance items принадлежат спецификации.

## Пакеты работ

| ID | Зона ответственности | Владелец / статус | Файлы | Зависимости | Критерий завершения |
|---|---|---|---|---|---|
| T1 | Каркас статического React + TypeScript + Vite приложения | foundation — готово | `package.json`, lockfile, `index.html`, конфиги Vite/TypeScript, `.gitignore`, `src/main.tsx` | нет | `dev` и `build` команды определены; entrypoint монтирует `App` |
| T2 | Исходная заявка и демонстрационные снимки | data — готово | `src/data/request.ts` | нет | JSON остаётся источником значений; доступны типы и четыре согласованных сценария |
| T3 | Покупательская страница и адаптивные стили | ui — готово | `src/App.tsx`, `src/styles.css` | интерфейс T2; entrypoint T1 | состояния, раздельные статусы, реквизиты, позиции, итог и действие покупателя отображаются по спецификации |
| T4 | PDF-ресурс, README и публикационная инструкция | root — готово | `public/materials/invoice-demo.pdf`, `README.md`, `netlify.toml` | контракт приложения T1–T3 | исходный PDF доступен по заданному URL; README объясняет стек, команды, ограничения, AI и воспроизводимую публикацию через Netlify |
| T5 | Интеграция и синхронизация поверхностей спецификации | root — готово | кандидат SpecFlow | T1–T4 | локальные и публичные implementation surfaces записаны в candidate; candidate остаётся на review до запуска SpecFlow gates |
| T6 | Публичный GitHub-репозиторий и Netlify deploy | root — опубликовано | Git remote и опубликованный сайт | T1–T5; GitHub/Netlify авторизация | проверяющий без входа открывает приложение по прямой HTTPS-ссылке и получает доступ к исходному репозиторию |

## Контракт данных для T2 и T3

`src/data/request.ts` экспортирует `sourceRequest`, `demoScenarios`, типы `RequestData`, `RequestItem`, `DemoScenario`, `ProcessingStatus`, `PaymentStatus` и `ItemStatus`.

- Позиция содержит `id`, `clientName`, `supplierName`, `supplierSku`, `quantity`, `unit`, `unitPriceKopecks`, `lineTotalKopecks`, `shippingEta` и `status`.
- Сценарий содержит `id`, `label`, `processingStatus`, `paymentStatus`, `items`, `totalKopecks`, `invoiceAvailable`, `buyerAction`, `isSource` и `notice`.
- Коды обработки: `received`, `sourcing`, `offer_ready`, `fulfillment`, `completed`.
- Коды оплаты: `not_issued`, `unpaid`, `paid`.
- Четыре снимка: `received`, `sourcing` (точные исходные данные и начальный выбор), `offer_ready` (9 предложений и одна явно недоступная позиция), `fulfillment` (демонстрационная оплата подтверждена). Счёт из исходного PDF доступен только в `sourcing`.
- Неизвестные цены и суммы остаются `null`; не создавать нулевую цену для неподобранной позиции.

## Порядок интеграции

T1 и T2 выполняются независимо. T3 использует объявленный выше контракт и не меняет data module. T4 подключает исходный PDF и документирует статический запуск/публикацию. После интеграции root записывает локальные implementation surfaces в candidate, затем выполняет T6 при наличии доступа к GitHub и Netlify. Этот план не разрешает реальное изменение заказа, обработку оплаты или backend-интеграцию.

Репозиторий `https://github.com/Emil-BAD/buyer-request-portal` создан публичным; ветка `main` подключена к Netlify. Демо опубликовано по адресу `https://heroic-cat-6f58cf.netlify.app/`; production deploy завершился, публичная страница и скачивание PDF проверены в браузере. GitHub CLI и Netlify CLI в окружении не установлены. SpecFlow validate/verify/promote gates не запускались.

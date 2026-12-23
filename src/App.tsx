import { useState } from "react";
import {
  defaultScenarioId,
  demoScenarios,
  sourceRequest,
  type DemoScenario,
  type ItemStatus,
  type PaymentStatus,
  type ProcessingStatus,
} from "./data/request";
import "./styles.css";

const processingSteps: Array<{
  id: ProcessingStatus;
  label: string;
  detail: string;
}> = [
  { id: "received", label: "Заявка получена", detail: "Зарегистрировали заказ" },
  { id: "sourcing", label: "Подбираем товары", detail: "Сверяем предложения" },
  { id: "offer_ready", label: "Предложение готово", detail: "Можно проверить состав" },
  { id: "fulfillment", label: "Готовим отгрузку", detail: "Организуем поставку" },
  { id: "completed", label: "Заявка завершена", detail: "Заказ исполнен" },
];

const processingCopy: Record<ProcessingStatus, { title: string; description: string }> = {
  received: {
    title: "Заявка получена",
    description: "Мы зарегистрировали заявку и передали её на подбор товаров.",
  },
  sourcing: {
    title: "Подбираем товары",
    description: "Девять позиций уже подобраны. По одной ещё ищем предложение у поставщиков.",
  },
  offer_ready: {
    title: "Предложение готово",
    description: "Подобранные позиции можно проверить. По одной позиции поставщика найти не удалось.",
  },
  fulfillment: {
    title: "Готовим отгрузку",
    description: "Предложение принято, оплата подтверждена. Компания организует отгрузку.",
  },
  completed: {
    title: "Заявка завершена",
    description: "Работа по заявке завершена.",
  },
};

const paymentCopy: Record<PaymentStatus, string> = {
  not_issued: "Счёт ещё не выставлен",
  unpaid: "Ожидает оплаты",
  paid: "Оплачен",
};

const positionStatusCopy: Record<ItemStatus, { label: string; className: string }> = {
  matched: { label: "Предложение поставщика", className: "matched" },
  pending: { label: "Подбор не завершён", className: "pending" },
  unavailable: { label: "Не удалось подобрать", className: "unavailable" },
};

const rubles = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const unitRubles = new Intl.NumberFormat("ru-RU", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatMoney(kopecks: number): string {
  return rubles.format(kopecks / 100);
}

function formatUnitPrice(kopecks: number): string {
  return `${unitRubles.format(kopecks / 100)} ₽`;
}

function currentStepIndex(status: ProcessingStatus): number {
  return processingSteps.findIndex((step) => step.id === status);
}

function StepTimeline({ status }: { status: ProcessingStatus }) {
  const activeIndex = currentStepIndex(status);

  return (
    <ol className="timeline" aria-label="Этапы обработки заявки">
      {processingSteps.map((step, index) => {
        const state = index < activeIndex ? "complete" : index === activeIndex ? "current" : "upcoming";
        return (
          <li
            className={`timeline__step timeline__step--${state}`}
            key={step.id}
            aria-current={state === "current" ? "step" : undefined}
          >
            <span className="timeline__marker" aria-hidden="true">
              {state === "complete" ? "✓" : String(index + 1).padStart(2, "0")}
            </span>
            <span className="timeline__copy">
              <span className="timeline__label">{step.label}</span>
              <span className="timeline__detail">{step.detail}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function PositionRow({ scenario, item }: { scenario: DemoScenario; item: DemoScenario["items"][number] }) {
  const status = positionStatusCopy[item.status];
  const pendingMessage =
    item.status === "pending" && scenario.processingStatus === "received"
      ? "Подбор по заявке ещё не начался"
      : status.label;

  return (
    <article className={`position-card position-card--${status.className}`}>
      <div className="position-card__identity">
        <span className="position-card__number">Позиция {String(item.id).padStart(2, "0")}</span>
        <div className="product-pair">
          <div className="product-name">
            <span className="product-name__caption">В вашей заявке</span>
            <span className="product-name__value">{item.clientName}</span>
          </div>
          <span className="product-pair__arrow" aria-hidden="true">→</span>
          <div className="product-name product-name--supplier">
            <span className="product-name__caption">{item.supplierName ? "Предложение поставщика" : "Результат подбора"}</span>
            <span className="product-name__value">
              {item.supplierName ?? <span className="muted-value">{pendingMessage}</span>}
            </span>
          </div>
        </div>
        {item.supplierSku && <span className="supplier-code">Артикул {item.supplierSku}</span>}
      </div>

      <div className="position-card__facts">
        <div className="position-fact">
          <span className="position-fact__label">Количество</span>
          <span className="position-fact__value">{item.quantity} {item.unit}</span>
        </div>
        <div className="position-fact">
          <span className="position-fact__label">Цена за ед.</span>
          <span className="position-fact__value">
            {item.unitPriceKopecks === null ? "—" : formatUnitPrice(item.unitPriceKopecks)}
          </span>
        </div>
        <div className="position-fact position-fact--total">
          <span className="position-fact__label">Сумма</span>
          <span className="position-fact__value">
            {item.lineTotalKopecks === null ? "—" : formatMoney(item.lineTotalKopecks)}
          </span>
        </div>
        <div className="position-fact position-fact--eta">
          <span className="position-fact__label">Отгрузка</span>
          <span className="position-fact__value">{item.shippingEta ?? "Срок пока неизвестен"}</span>
        </div>
      </div>

      {item.status !== "matched" && (
        <div className={`position-state position-state--${status.className}`}>
          <span className="position-state__dot" aria-hidden="true" />
          <span>{pendingMessage}</span>
          <span className="position-state__note">
            {item.status === "pending" ? "Позиция не включена в сумму" : "Позиция без цены"}
          </span>
        </div>
      )}
    </article>
  );
}

function ScenarioSummary({ scenario }: { scenario: DemoScenario }) {
  const matchedCount = scenario.items.filter((item) => item.status === "matched").length;
  const resolvedCount = scenario.items.filter((item) => item.status !== "pending").length;
  const totalLabel = scenario.totalKopecks === null ? "Пока не оценена" : formatMoney(scenario.totalKopecks);

  return (
    <div className="summary-grid">
      <section className="summary-card summary-card--status" aria-labelledby="summary-status-title">
        <div className="summary-card__topline">
          <span className="eyebrow">Обработка заявки</span>
          <span className={`status-tag status-tag--${scenario.processingStatus}`}>
            <span className="status-tag__dot" aria-hidden="true" />
            {processingCopy[scenario.processingStatus].title}
          </span>
        </div>
        <h2 id="summary-status-title">{processingCopy[scenario.processingStatus].title}</h2>
        <p>{processingCopy[scenario.processingStatus].description}</p>
        <div className="summary-card__bottomline">
          <span className="summary-metric">{resolvedCount} из {scenario.items.length}</span>
          <span className="summary-metric__label">
            {scenario.processingStatus === "received" ? "позиций ещё не обработано" : "позиций с определённым исходом"}
          </span>
        </div>
        <span className="sr-only">Подобрано поставщиков: {matchedCount}.</span>
      </section>

      <section className="summary-card summary-card--amount" aria-labelledby="summary-total-title">
        <span className="eyebrow">Оценка заявки</span>
        <h2 id="summary-total-title" className="summary-total">{totalLabel}</h2>
        <p>
          {scenario.totalKopecks === null
            ? "Стоимость появится после подбора товаров."
            : "Сумма по позициям с предложением. Может измениться после уточнения оставшихся условий."}
        </p>
        {scenario.totalKopecks !== null && (
          <span className="summary-card__microcopy">Без неподобранных позиций</span>
        )}
      </section>

      <section className="summary-card summary-card--payment" aria-labelledby="summary-payment-title">
        <span className="eyebrow">Оплата · отдельно от обработки</span>
        <h2 id="summary-payment-title" className={`payment-label payment-label--${scenario.paymentStatus}`}>
          <span className="payment-label__icon" aria-hidden="true">
            {scenario.paymentStatus === "paid" ? "✓" : scenario.paymentStatus === "unpaid" ? "₽" : "—"}
          </span>
          {paymentCopy[scenario.paymentStatus]}
        </h2>
        <p>
          {scenario.paymentStatus === "paid"
            ? "Демо-сценарий показывает подтверждённую оплату."
            : scenario.invoiceAvailable
              ? "Учебный счёт выставлен, подтверждения оплаты нет."
              : "Состояние оплаты не меняет этап подбора товаров."}
        </p>
        <span className="summary-card__microcopy">Статус оплаты обновляется независимо</span>
      </section>
    </div>
  );
}

function App() {
  const [selectedScenarioId, setSelectedScenarioId] = useState(defaultScenarioId);
  const scenario = demoScenarios.find((item) => item.id === selectedScenarioId) ?? demoScenarios[0];
  const actionMessage = scenario.buyerAction ?? "От вас пока ничего не требуется";

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#main" aria-label="Кабинет покупателя — к заявке">
          <span className="brand__mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="brand__text">
            <span className="brand__name">Поставка</span>
            <span className="brand__caption">кабинет покупателя</span>
          </span>
        </a>
        <div className="header-note">
          <span className="header-note__dot" aria-hidden="true" />
          Учебный прототип
        </div>
      </header>

      <main id="main" className="page-content">
        <div className="page-intro">
          <div>
            <div className="breadcrumbs"><span>Мои заявки</span><span aria-hidden="true">/</span><span>Заявка № {sourceRequest.number}</span></div>
            <div className="title-row">
              <div>
                <p className="eyebrow page-eyebrow">Ваш заказ · номер {sourceRequest.number}</p>
                <h1>Заявка <span>№ {sourceRequest.number}</span></h1>
                <p className="page-lede">Отслеживайте подбор товаров, проверяйте предложение и статус счёта.</p>
              </div>
              <span className="training-pill"><span aria-hidden="true">i</span> Учебные данные</span>
            </div>
          </div>

          <div className="scenario-control">
            <label htmlFor="scenario-select">
              <span className="scenario-control__icon" aria-hidden="true">↗</span>
              Демо-сценарий
            </label>
            <select
              id="scenario-select"
              value={selectedScenarioId}
              onChange={(event) => setSelectedScenarioId(event.target.value as DemoScenario["id"])}
              aria-describedby="scenario-help"
            >
              {demoScenarios.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
            <span id="scenario-help" className="scenario-control__help">Смена сценария не изменяет заявку</span>
          </div>
        </div>

        <div className={`demo-notice${scenario.isSource ? " demo-notice--source" : ""}`} role="status" aria-live="polite">
          <span className="demo-notice__icon" aria-hidden="true">i</span>
          <span>{scenario.notice || (scenario.isSource ? "Показан исходный учебный снимок заявки." : "Демонстрационный снимок: он не меняет реальную заявку.")}</span>
        </div>

        <ScenarioSummary scenario={scenario} />

        <section className="workflow-panel panel" aria-labelledby="workflow-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Что происходит с заказом</p>
              <h2 id="workflow-title">Этапы обработки</h2>
            </div>
            <span className="section-heading__meta">Обработка не означает оплату</span>
          </div>
          <StepTimeline status={scenario.processingStatus} />
          <div className="next-action">
            <div className="next-action__icon" aria-hidden="true">→</div>
            <div>
              <span className="next-action__label">Что дальше</span>
              <p>{actionMessage}</p>
            </div>
            {scenario.processingStatus === "offer_ready" && <span className="action-required">Нужно ваше решение</span>}
          </div>
        </section>

        <section className="payer-panel panel" aria-labelledby="payer-title">
          <div className="section-heading section-heading--compact">
            <div>
              <p className="eyebrow">Для документов</p>
              <h2 id="payer-title">Плательщик</h2>
            </div>
            <span className="fictional-note">Вымышленные реквизиты</span>
          </div>
          <div className="payer-grid">
            <div className="payer-name-block">
              <span className="payer-label">Организация</span>
              <strong>{sourceRequest.payer.name}</strong>
            </div>
            <div className="payer-field">
              <span className="payer-label">ИНН</span>
              <span>{sourceRequest.payer.inn}</span>
            </div>
            <div className="payer-field">
              <span className="payer-label">КПП</span>
              <span>{sourceRequest.payer.kpp}</span>
            </div>
            <div className="payer-field payer-field--address">
              <span className="payer-label">Адрес</span>
              <span>{sourceRequest.payer.address}</span>
            </div>
            <div className="payer-field">
              <span className="payer-label">Почта</span>
              <a href={`mailto:${sourceRequest.payer.email}`}>{sourceRequest.payer.email}</a>
            </div>
          </div>
        </section>

        <section className="positions-section" aria-labelledby="positions-title">
          <div className="positions-heading">
            <div>
              <p className="eyebrow">Ваш запрос и предложения поставщиков</p>
              <h2 id="positions-title">Товарные позиции</h2>
            </div>
            <span className="positions-count">{scenario.items.length} позиций</span>
          </div>
          <div className="position-table-head" aria-hidden="true">
            <span>Товар</span>
            <span>Кол-во</span>
            <span>Цена за ед.</span>
            <span>Сумма</span>
            <span>Отгрузка</span>
          </div>
          <div className="position-list">
            {scenario.items.map((item) => <PositionRow key={item.id} scenario={scenario} item={item} />)}
          </div>
          <div className="total-panel">
            <div className="total-panel__copy">
              <span className="total-panel__label">{scenario.totalKopecks === null ? "Оценка появится после подбора" : "Текущая сумма по подобранным позициям"}</span>
              <p>
                {scenario.totalKopecks === null
                  ? "Пока нет оценённых позиций. Это не нулевая стоимость заявки."
                  : "Не включает товары без предложения; итог может измениться после уточнения условий."}
              </p>
            </div>
            <strong className="total-panel__amount">
              {scenario.totalKopecks === null ? "Не рассчитана" : formatMoney(scenario.totalKopecks)}
            </strong>
          </div>
        </section>

        {scenario.invoiceAvailable && (
          <section className="invoice-panel" aria-labelledby="invoice-title">
            <div className="invoice-panel__icon" aria-hidden="true">
              <svg viewBox="0 0 36 42" role="presentation">
                <path d="M7 2h15l8 8v28H7z" />
                <path d="M22 2v9h8M12 19h13M12 24h13M12 29h8" />
              </svg>
            </div>
            <div className="invoice-panel__copy">
              <p className="eyebrow">Счёт {sourceRequest.invoice.number}</p>
              <h2 id="invoice-title">Учебный счёт готов</h2>
              <p>В документ включены 9 подобранных позиций. Позиция 10 пока ожидает подбора.</p>
              <span className="invoice-warning">Документ не предназначен для реальной оплаты</span>
            </div>
            <a className="invoice-button" href={sourceRequest.invoice.url} download={sourceRequest.invoice.filename}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M10 2v10m0 0 4-4m-4 4L6 8M3 14v3h14v-3" />
              </svg>
              <span>Скачать PDF</span>
            </a>
          </section>
        )}

        {!scenario.invoiceAvailable && scenario.paymentStatus === "not_issued" && (
          <section className="invoice-pending" aria-live="polite">
            <span className="invoice-pending__mark" aria-hidden="true">i</span>
            <div>
              <strong>Счёт не выставлен в этом сценарии</strong>
              <p>Переключите демо-сценарий «Подбор товаров», чтобы открыть приложенный учебный PDF.</p>
            </div>
          </section>
        )}

        <footer className="page-footer">
          <span>Кабинет покупателя · заявка № {sourceRequest.number}</span>
          <span>Все данные и документы учебные</span>
        </footer>
      </main>
    </div>
  );
}

export default App;

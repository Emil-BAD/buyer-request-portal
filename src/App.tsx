import { useEffect, useState } from "react";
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
    description: "Заявку зарегистрировали и передали специалистам на подбор товаров.",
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
    description: "Предложение принято, оплата подтверждена. Компания организует поставку.",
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

type RequestSectionId = "overview" | "offer" | "documents";
const requestSectionIds: RequestSectionId[] = ["overview", "offer", "documents"];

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

function formatItemCount(count: number): string {
  const lastTwoDigits = count % 100;
  const lastDigit = count % 10;
  const noun =
    lastTwoDigits >= 11 && lastTwoDigits <= 14
      ? "позиций"
      : lastDigit === 1
        ? "позиция"
        : lastDigit >= 2 && lastDigit <= 4
          ? "позиции"
          : "позиций";
  return `${count} ${noun}`;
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
            <span className="sr-only">
              {state === "complete" ? "Пройдено: " : state === "current" ? "Текущий этап: " : "Дальше: "}
            </span>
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
    <article className={`position-row position-row--${status.className}`}>
      <div className="position-row__product">
        <span className="position-number">Позиция {String(item.id).padStart(2, "0")}</span>
        <div className="product-pair">
          <div className="product-name">
            <span className="product-name__caption">В вашей заявке</span>
            <span className="product-name__value">{item.clientName}</span>
          </div>
          <span className="product-pair__arrow" aria-hidden="true">→</span>
          <div className="product-name product-name--supplier">
            <span className="product-name__caption">
              {item.supplierName ? "Предложение поставщика" : "Результат подбора"}
            </span>
            <span className="product-name__value">
              {item.supplierName ?? <span className="muted-value">{pendingMessage}</span>}
            </span>
          </div>
        </div>
        {item.supplierSku && <span className="supplier-code">Артикул {item.supplierSku}</span>}
      </div>

      <dl className="position-facts">
        <div className="position-fact">
          <dt>Количество</dt>
          <dd>{item.quantity} {item.unit}</dd>
        </div>
        <div className="position-fact">
          <dt>Цена за ед.</dt>
          <dd>{item.unitPriceKopecks === null ? "—" : formatUnitPrice(item.unitPriceKopecks)}</dd>
        </div>
        <div className="position-fact position-fact--total">
          <dt>Сумма</dt>
          <dd>{item.lineTotalKopecks === null ? "—" : formatMoney(item.lineTotalKopecks)}</dd>
        </div>
        <div className="position-fact position-fact--eta">
          <dt>Отгрузка</dt>
          <dd>{item.shippingEta ?? "Срок пока неизвестен"}</dd>
        </div>
      </dl>

      {item.status !== "matched" && (
        <div className={`position-state position-state--${status.className}`}>
          <span className="position-state__label">{pendingMessage}</span>
          <span>
            {item.status === "pending"
              ? "Позиция не включена в оценку"
              : "Позиция не включена в сумму"}
          </span>
        </div>
      )}
    </article>
  );
}

function PaymentAndInvoice({ scenario }: { scenario: DemoScenario }) {
  return (
    <div className="payment-documents">
      <section className="payment-status" aria-labelledby="payment-status-title">
        <p className="eyebrow">Оплата · отдельно от обработки</p>
        <h3 id="payment-status-title" className={`payment-status__value payment-status__value--${scenario.paymentStatus}`}>
          {paymentCopy[scenario.paymentStatus]}
        </h3>
        <p className="section-copy">
          {scenario.paymentStatus === "paid"
            ? "Демо-сценарий показывает подтверждённую оплату."
            : scenario.invoiceAvailable
              ? "Счёт выставлен, подтверждения оплаты нет."
              : "Этап подбора товаров не определяет состояние оплаты."}
        </p>
      </section>

      <section className="invoice-block" aria-labelledby="invoice-title">
        {scenario.invoiceAvailable ? (
          <>
            <div className="invoice-block__heading">
              <div>
                <p className="eyebrow">Счёт {sourceRequest.invoice.number}</p>
                <h3 id="invoice-title">Учебный счёт готов</h3>
              </div>
              <span className="invoice-filetype">PDF</span>
            </div>
            <p className="section-copy">
              В документ включены 9 подобранных позиций. Позиция 10 пока ожидает подбора.
            </p>
            <a className="invoice-link" href={sourceRequest.invoice.url} download={sourceRequest.invoice.filename}>
              Скачать счёт
              <span aria-hidden="true">↓</span>
            </a>
            <p className="invoice-warning">Документ не предназначен для реальной оплаты.</p>
          </>
        ) : (
          <>
            <p className="eyebrow">Документ</p>
            <h3 id="invoice-title">Учебный PDF не приложен</h3>
            <p className="section-copy">
              {scenario.paymentStatus === "not_issued"
                ? "В этом демонстрационном сценарии счёт ещё не выставлен."
                : "В других сценариях этот документ недоступен, чтобы не путать статусы оплаты."}
            </p>
            <span className="invoice-hint">Счёт доступен в сценарии «Подбор товаров».</span>
          </>
        )}
      </section>
    </div>
  );
}

function App() {
  const [selectedScenarioId, setSelectedScenarioId] = useState(defaultScenarioId);
  const [activeSection, setActiveSection] = useState<RequestSectionId>("overview");
  const scenario = demoScenarios.find((item) => item.id === selectedScenarioId) ?? demoScenarios[0];
  const actionMessage = scenario.buyerAction ?? "От вас пока ничего не требуется";
  const matchedCount = scenario.items.filter((item) => item.status === "matched").length;
  const pendingCount = scenario.items.filter((item) => item.status === "pending").length;
  const unavailableCount = scenario.items.filter((item) => item.status === "unavailable").length;
  const totalLabel = scenario.totalKopecks === null ? "Пока не оценена" : formatMoney(scenario.totalKopecks);

  useEffect(() => {
    const sections = requestSectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries.filter((entry) => entry.isIntersecting);
        if (visibleSections.length === 0) return;
        const currentSection = visibleSections.reduce((closest, entry) =>
          Math.abs(entry.boundingClientRect.top - 120) < Math.abs(closest.boundingClientRect.top - 120)
            ? entry
            : closest,
        );
        setActiveSection(currentSection.target.id as RequestSectionId);
      },
      { rootMargin: "-120px 0px -65% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">К содержанию заявки</a>
      <header className="site-header">
        <a className="brand" href="#main" aria-label="Поставка — к заявке">
          <span className="brand__name">Поставка</span>
          <span className="brand__divider" aria-hidden="true" />
          <span className="brand__caption">Кабинет покупателя</span>
        </a>
        <nav className="site-nav" aria-label="Разделы заявки">
          <a href="#overview" aria-current={activeSection === "overview" ? "location" : undefined}>Обзор заявки</a>
          <a href="#offer" aria-current={activeSection === "offer" ? "location" : undefined}>Предложение</a>
          <a href="#documents" aria-current={activeSection === "documents" ? "location" : undefined}>Документы и оплата</a>
        </nav>
        <span className="training-label">Учебные данные</span>
      </header>

      <main id="main" className="page-content">
        <div className="page-intro">
          <div className="page-intro__copy">
            <p className="eyebrow page-eyebrow">Заявка покупателя</p>
            <h1>Заявка <span>№ {sourceRequest.number}</span></h1>
            <p className="page-lede">
              Этап обработки, предложение поставщика и документы — в одном контексте.
            </p>
          </div>

          <div className="scenario-control">
            <label htmlFor="scenario-select">Демонстрационный сценарий</label>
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
            <span id="scenario-help">Переключение не изменяет заявку.</span>
          </div>
        </div>

        <div className={`demo-notice${scenario.isSource ? " demo-notice--source" : ""}`} role="status" aria-live="polite">
          <span className="demo-notice__label">Демо</span>
          <span>
            {scenario.notice ||
              (scenario.isSource
                ? "Показан исходный учебный снимок заявки."
                : "Демонстрационный снимок: он не меняет реальную заявку.")}
          </span>
        </div>

        <section id="overview" className="page-section overview-section" aria-labelledby="overview-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Сначала — главное</p>
              <h2 id="overview-title">Обзор заявки</h2>
            </div>
            <p className="section-audience">Для закупки и согласования</p>
          </div>

          <div className="overview-summary">
            <div className="overview-status">
              <p className="eyebrow">Текущий этап обработки</p>
              <h3>{processingCopy[scenario.processingStatus].title}</h3>
              <p className="section-copy">{processingCopy[scenario.processingStatus].description}</p>
            </div>
            <div className="overview-total">
              <p className="eyebrow">Текущая оценка</p>
              <p className="overview-total__amount">{totalLabel}</p>
              <p className="section-copy">
                {scenario.totalKopecks === null
                  ? "Стоимость появится после подбора товаров."
                  : "Сумма может измениться после уточнения оставшихся условий."}
              </p>
            </div>
          </div>

          <div className="overview-completeness" aria-live="polite">
            <strong>{matchedCount} из {scenario.items.length} позиций подобрано</strong>
            <span>
              {pendingCount > 0
                ? pendingCount === 1
                  ? "Одна позиция ожидает подбора; сумма по ней пока не определена."
                  : `${formatItemCount(pendingCount)} ожидают подбора; сумма по ним пока не определена.`
                : unavailableCount > 0
                  ? unavailableCount === 1
                    ? "По одной позиции поставщика найти не удалось."
                    : `${formatItemCount(unavailableCount)} остались без предложения поставщика.`
                  : "Все позиции получили результат подбора."}
            </span>
          </div>

          <div className="workflow-block" aria-labelledby="workflow-title">
            <div className="workflow-block__heading">
              <div>
                <p className="eyebrow">Что происходит с заказом</p>
                <h3 id="workflow-title">Этапы обработки</h3>
              </div>
              <span>Обработка не означает оплату</span>
            </div>
            <StepTimeline status={scenario.processingStatus} />
            <div className={`next-action${scenario.processingStatus === "offer_ready" ? " next-action--required" : ""}`}>
              <div>
                <span className="next-action__label">
                  {scenario.processingStatus === "offer_ready" ? "Следующий шаг · требуется решение" : "Следующий шаг"}
                </span>
                <p>{actionMessage}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="offer" className="page-section offer-section" aria-labelledby="offer-title">
          <div className="section-heading section-heading--offer">
            <div>
              <p className="eyebrow">Для закупки</p>
              <h2 id="offer-title">Предложение</h2>
            </div>
            <p className="section-audience">Сопоставление исходного запроса и товаров поставщика</p>
          </div>

          <div className="position-table-head" aria-hidden="true">
            <span>Запрос и предложение</span>
            <div className="position-table-head__facts">
              <span>Количество</span>
              <span>Цена за ед.</span>
              <span className="position-table-head__total">Сумма</span>
              <span>Отгрузка</span>
            </div>
          </div>
          <div className="position-list">
            {scenario.items.map((item) => (
              <PositionRow key={item.id} scenario={scenario} item={item} />
            ))}
          </div>
          <div className="total-panel">
            <div>
              <p className="eyebrow">
                {scenario.totalKopecks === null
                  ? "Оценка появится после подбора"
                  : "Сумма подобранных позиций"}
              </p>
              <p className="section-copy">
                {scenario.totalKopecks === null
                  ? "Пока нет оценённых позиций. Это не нулевая стоимость заявки."
                  : "Неподобранные товары не включены; сумма может измениться."}
              </p>
            </div>
            <strong className="total-panel__amount">
              {scenario.totalKopecks === null ? "Не рассчитана" : formatMoney(scenario.totalKopecks)}
            </strong>
          </div>
        </section>

        <section id="documents" className="page-section documents-section" aria-labelledby="documents-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Для бухгалтерии</p>
              <h2 id="documents-title">Документы и оплата</h2>
            </div>
            <p className="section-audience">Состояние оплаты не меняет этап обработки заявки</p>
          </div>

          <div className="documents-grid">
            <section className="payer-panel" aria-labelledby="payer-title">
              <div className="subsection-heading">
                <h3 id="payer-title">Плательщик</h3>
                <span>Учебные реквизиты</span>
              </div>
              <dl className="payer-grid">
                <div className="payer-field payer-field--wide">
                  <dt>Организация</dt>
                  <dd>{sourceRequest.payer.name}</dd>
                </div>
                <div className="payer-field">
                  <dt>ИНН</dt>
                  <dd>{sourceRequest.payer.inn}</dd>
                </div>
                <div className="payer-field">
                  <dt>КПП</dt>
                  <dd>{sourceRequest.payer.kpp}</dd>
                </div>
                <div className="payer-field payer-field--wide">
                  <dt>Адрес</dt>
                  <dd>{sourceRequest.payer.address}</dd>
                </div>
                <div className="payer-field payer-field--wide">
                  <dt>Почта</dt>
                  <dd><a href={`mailto:${sourceRequest.payer.email}`}>{sourceRequest.payer.email}</a></dd>
                </div>
              </dl>
            </section>
            <PaymentAndInvoice scenario={scenario} />
          </div>
        </section>

        <footer className="page-footer">
          <span>Кабинет покупателя · заявка № {sourceRequest.number}</span>
          <span>Все данные и документы учебные</span>
        </footer>
      </main>
    </div>
  );
}

export default App;

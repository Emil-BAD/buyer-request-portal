import orderJson from "../../data/order.json";

export type ProcessingStatus =
  | "received"
  | "sourcing"
  | "offer_ready"
  | "fulfillment"
  | "completed";

export type PaymentStatus = "not_issued" | "unpaid" | "paid";

export type ItemStatus = "matched" | "pending" | "unavailable";

export interface RequestItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: ItemStatus;
}

export interface Payer {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface RequestData {
  number: string;
  paymentStatus: PaymentStatus;
  processedCount: number;
  totalCount: number;
  currency: "RUB";
  totalKopecks: number;
  payer: Payer;
  invoice: InvoiceInfo;
  items: RequestItem[];
  processingNote: string;
}

export interface DemoScenario {
  id: "received" | "sourcing" | "offer_ready" | "fulfillment";
  label: string;
  processingStatus: ProcessingStatus;
  paymentStatus: PaymentStatus;
  items: RequestItem[];
  totalKopecks: number | null;
  invoiceAvailable: boolean;
  buyerAction: string;
  isSource: boolean;
  notice: string;
}

const sourceItems: RequestItem[] = orderJson.items.map((item) => ({
  ...item,
  status: item.status as ItemStatus,
}));

export const sourceRequest: RequestData = {
  ...orderJson,
  paymentStatus: orderJson.paymentStatus as PaymentStatus,
  currency: "RUB",
  items: sourceItems,
};

const receivedItems: RequestItem[] = sourceRequest.items.map((item) => ({
  ...item,
  supplierName: null,
  supplierSku: null,
  unitPriceKopecks: null,
  lineTotalKopecks: null,
  shippingEta: null,
  status: "pending" as const,
}));

const resolvedItems: RequestItem[] = sourceRequest.items.map((item) =>
  item.id === 10 ? { ...item, status: "unavailable" as const } : { ...item },
);

export const demoScenarios: DemoScenario[] = [
  {
    id: "received",
    label: "Заявка получена",
    processingStatus: "received",
    paymentStatus: "not_issued",
    items: receivedItems,
    totalKopecks: null,
    invoiceAvailable: false,
    buyerAction: "Пока действий от вас не требуется — компания начинает подбор.",
    isSource: false,
    notice: "Демонстрационный снимок до начала подбора товаров.",
  },
  {
    id: "sourcing",
    label: "Подбор товаров",
    processingStatus: "sourcing",
    paymentStatus: sourceRequest.paymentStatus,
    items: sourceRequest.items.map((item) => ({ ...item })),
    totalKopecks: sourceRequest.totalKopecks,
    invoiceAvailable: true,
    buyerAction: "Пока действий от вас не требуется — мы подбираем поставщика для последней позиции.",
    isSource: true,
    notice: "Исходный снимок учебной заявки: 9 позиций подобраны, одна ожидает подбора.",
  },
  {
    id: "offer_ready",
    label: "Предложение готово",
    processingStatus: "offer_ready",
    paymentStatus: "not_issued",
    items: resolvedItems.map((item) => ({ ...item })),
    totalKopecks: sourceRequest.totalKopecks,
    invoiceAvailable: false,
    buyerAction: "Проверьте предложение и решите, продолжать ли по доступным позициям.",
    isSource: false,
    notice: "Демонстрационный снимок: поставщик не найден для позиции 10, цена не добавлена.",
  },
  {
    id: "fulfillment",
    label: "Готовим отгрузку",
    processingStatus: "fulfillment",
    paymentStatus: "paid",
    items: resolvedItems.map((item) => ({ ...item })),
    totalKopecks: sourceRequest.totalKopecks,
    invoiceAvailable: false,
    buyerAction: "Оплата подтверждена; компания готовит отгрузку. Действий от вас пока не требуется.",
    isSource: false,
    notice: "Демонстрационный снимок с подтверждённой оплатой; исходный PDF показывает неоплаченный счёт.",
  },
];

export const defaultScenarioId: DemoScenario["id"] = "sourcing";

export const formatDate = (value) => {
  if (!value) {
    return "N/A";
  }
    
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

export const formatDays = (value) => {
  const number = Number(value ?? 0);
  return `${number} day${number === 1 ? "" : "s"}`;
};

export const formatNumber = (value) => {
  const number = Number(value ?? 0);

  if (Number.isNaN(number)) {
    return String(value ?? 0);
  }

  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(number);
};

export const formatCurrency = (value) => {
  const number = Number(value ?? 0);

  if (Number.isNaN(number)) {
    return value ?? "N/A";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(number);
};

export const formatDateTime = (value) => {
  if (!value) {
    return "N/A";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

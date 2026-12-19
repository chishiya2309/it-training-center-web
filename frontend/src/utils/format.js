const vndFormatter = new Intl.NumberFormat("vi-VN");

export function formatVnd(amount) {
  if (typeof amount !== "number" || Number.isNaN(amount)) {
    return "Liên hệ";
  }
  return `${vndFormatter.format(amount)} ₫`;
}

export function calcCostPerHour(tuition, duration) {
  if (!tuition || !duration || duration <= 0) {
    return 0;
  }
  return Math.round(tuition / duration);
}

export function formatDateVi(isoDate) {
  if (!isoDate) return "Đang cập nhật";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(date);
}

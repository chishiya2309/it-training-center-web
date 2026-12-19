export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy đường dẫn: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, req, res, _next) {
  console.error("[Server Error]", err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau."
  });
}

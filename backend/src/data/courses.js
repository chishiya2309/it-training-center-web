export const courses = [
  {
    id: 1,
    courseName: "Lập trình ReactJS từ cơ bản đến thực chiến",
    duration: 48,
    tuition: 4500000,
    description:
      "Làm chủ React 19, Hooks, quản lý trạng thái, gọi REST API và triển khai ứng dụng web hiện đại theo quy trình doanh nghiệp.",
    status: true,
    category: "Frontend",
    level: "Cơ bản đến Trung cấp",
    schedule: "Thứ 2 – 4 – 6 (19:00 – 21:00)",
    startDate: "2027-01-11",
    syllabus: [
      "JavaScript ES6+ nền tảng cho React",
      "Components, Props, State & Hooks thực chiến",
      "Quản lý định tuyến, form và gọi REST API",
      "Tối ưu hiệu năng và triển khai sản phẩm lên Internet"
    ]
  },
  {
    id: 2,
    courseName: "Xây dựng Backend API với Node.js & Express",
    duration: 42,
    tuition: 4200000,
    description:
      "Thiết kế RESTful API chuẩn, middleware, xử lý lỗi, bảo mật cơ bản, kiểm thử với Postman và triển khai dịch vụ lên Render.",
    status: true,
    category: "Backend",
    level: "Cơ bản đến Trung cấp",
    schedule: "Thứ 3 – 5 – 7 (19:00 – 21:00)",
    startDate: "2027-01-12",
    syllabus: [
      "Kiến trúc Node.js, Event Loop và quản lý gói npm",
      "Routing, Controller và Middleware trong Express",
      "Validation dữ liệu, xử lý lỗi chuẩn HTTP & CORS",
      "Kiểm thử tự động, Postman và triển khai Render"
    ]
  },
  {
    id: 3,
    courseName: "Fullstack Web JavaScript (React & Node.js)",
    duration: 84,
    tuition: 7800000,
    description:
      "Lộ trình toàn diện từ giao diện React đến hệ thống API Node.js, xác thực người dùng và đồ án cuối khóa hoàn chỉnh.",
    status: true,
    category: "Fullstack",
    level: "Trung cấp",
    schedule: "Thứ 2 – 4 – 6 (18:30 – 21:00)",
    startDate: "2027-01-18",
    syllabus: [
      "Thiết kế giao diện đáp ứng với React",
      "Xây dựng REST API và kiến trúc phân tầng với Express",
      "Xác thực phiên đăng nhập, phân quyền và quản lý trạng thái",
      "Đồ án tốt nghiệp và hướng dẫn triển khai thực tế"
    ]
  },
  {
    id: 4,
    courseName: "Phân tích dữ liệu với Python & Pandas",
    duration: 40,
    tuition: 3900000,
    description:
      "Xử lý, làm sạch, trực quan hóa dữ liệu kinh doanh bằng Python, Pandas và Matplotlib từ các bộ dữ liệu thực tế.",
    status: true,
    category: "Data",
    level: "Cơ bản",
    schedule: "Thứ 3 – 5 (19:00 – 21:30)",
    startDate: "2027-01-19",
    syllabus: [
      "Python căn bản và cấu trúc dữ liệu ứng dụng",
      "Làm sạch và biến đổi dữ liệu với Pandas",
      "Trực quan hóa báo cáo bằng Matplotlib & Seaborn",
      "Phân tích case study dữ liệu bán lẻ"
    ]
  },
  {
    id: 5,
    courseName: "Thiết kế Cơ sở dữ liệu & SQL thực hành",
    duration: 32,
    tuition: 2900000,
    description:
      "Thiết kế lược đồ chuẩn hóa, viết truy vấn SQL tối ưu, đánh chỉ mục và xử lý giao dịch cho các hệ thống web phổ biến.",
    status: true,
    category: "Data",
    level: "Cơ bản",
    schedule: "Thứ 7 – Chủ Nhật (09:00 – 11:30)",
    startDate: "2027-01-16",
    syllabus: [
      "Mô hình thực thể kết hợp (ERD) và chuẩn hóa dữ liệu",
      "Truy vấn nâng cao: JOIN, Subquery, CTE, Window Functions",
      "Index và đọc kế hoạch thực thi (EXPLAIN)",
      "Sao lưu, phục hồi và giao dịch an toàn"
    ]
  },
  {
    id: 6,
    courseName: "Lập trình C++ & Cấu trúc dữ liệu giải thuật",
    duration: 54,
    tuition: 4600000,
    description:
      "Củng cố tư duy lập trình với C++, con trỏ, quản lý bộ nhớ và các cấu trúc dữ liệu, thuật toán cốt lõi cho phỏng vấn kỹ thuật.",
    status: false,
    category: "Nền tảng",
    level: "Cơ bản đến Nâng cao",
    schedule: "Thứ 2 – 4 – 6 (19:00 – 21:00)",
    startDate: "2027-02-15",
    syllabus: [
      "Ngữ pháp C++ hiện đại và quản lý bộ nhớ",
      "Mảng, Danh sách liên kết, Ngăn xếp và Hàng đợi",
      "Cây nhị phân, Đồ thị và các thuật toán tìm kiếm",
      "Phân tích độ phức tạp và luyện giải bài tập thực chiến"
    ]
  },
  {
    id: 7,
    courseName: "Thiết kế UI/UX sản phẩm số với Figma",
    duration: 36,
    tuition: 3600000,
    description:
      "Quy trình nghiên cứu người dùng, xây dựng wireframe, design system và nguyên mẫu tương tác chuẩn bàn giao cho lập trình viên.",
    status: true,
    category: "Thiết kế",
    level: "Cơ bản",
    schedule: "Thứ 3 – 5 (18:30 – 21:00)",
    startDate: "2027-01-21",
    syllabus: [
      "Tư duy trải nghiệm người dùng và kiến trúc thông tin",
      "Auto Layout, Component và Design Tokens trong Figma",
      "Tạo Prototype tương tác và kiểm thử người dùng",
      "Chuẩn bị tài liệu bàn giao (Handoff) cho nhóm Dev"
    ]
  },
  {
    id: 8,
    courseName: "Java Spring Boot cho hệ thống doanh nghiệp",
    duration: 60,
    tuition: 5900000,
    description:
      "Phát triển ứng dụng backend ổn định với Java 21, Spring Boot, Spring Data JPA, bảo mật API và đóng gói triển khai.",
    status: false,
    category: "Backend",
    level: "Trung cấp",
    schedule: "Thứ 3 – 5 – 7 (19:00 – 21:00)",
    startDate: "2027-02-22",
    syllabus: [
      "Spring Core, Dependency Injection và cấu trúc dự án",
      "Xây dựng REST API và xử lý ngoại lệ tập trung",
      "Làm việc với cơ sở dữ liệu qua Spring Data JPA",
      "Kiểm thử tích hợp và đóng gói ứng dụng"
    ]
  },
  {
    id: 9,
    courseName: "Docker & Triển khai ứng dụng Web (DevOps cơ bản)",
    duration: 28,
    tuition: 3200000,
    description:
      "Đóng gói ứng dụng với Docker, thiết lập CI/CD bằng GitHub Actions và vận hành hệ thống web ổn định trên nền tảng đám mây.",
    status: true,
    category: "DevOps",
    level: "Trung cấp",
    schedule: "Thứ 7 – Chủ Nhật (14:00 – 16:30)",
    startDate: "2027-01-23",
    syllabus: [
      "Linux cơ bản, mạng và biến môi trường",
      "Viết Dockerfile tối ưu và quản lý Docker Compose",
      "Tự động kiểm thử và triển khai với GitHub Actions",
      "Giám sát trạng thái /health và đọc log sự cố"
    ]
  }
];

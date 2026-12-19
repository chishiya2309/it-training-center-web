import { MapPin, Phone, Mail, Clock, Copy } from "lucide-react";

export function CenterSection({ center, onCopy }) {
  if (!center) return null;

  return (
    <section className="center-section" id="lien-he" aria-label="Thông tin trung tâm">
      <div className="center-grid">
        <div>
          <h2 className="section-title">{center.name}</h2>
          <p className="section-desc">
            {center.description ||
              "Liên hệ trực tiếp với bộ phận tuyển sinh để được tư vấn lộ trình học phù hợp."}
          </p>
        </div>

        <div className="contact-list">
          <div className="contact-item">
            <div className="contact-head">
              <MapPin size={15} aria-hidden="true" />
              Địa chỉ
            </div>
            <div className="contact-value">{center.address}</div>
          </div>

          <div className="contact-item">
            <div className="contact-head">
              <Clock size={15} aria-hidden="true" />
              Giờ làm việc
            </div>
            <div className="contact-value">
              {center.workingHours || "Thứ 2 – Thứ 7: 08:00 – 21:00"}
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-head">
              <Phone size={15} aria-hidden="true" />
              Điện thoại tư vấn
            </div>
            <div className="contact-value">{center.phone}</div>
            <div className="contact-actions">
              <a
                className="btn btn-sm"
                href={`tel:${center.phone.replace(/\s+/g, "")}`}
              >
                Gọi ngay
              </a>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onCopy(center.phone, "Đã sao chép số điện thoại")}
              >
                <Copy size={13} aria-hidden="true" />
                Sao chép
              </button>
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-head">
              <Mail size={15} aria-hidden="true" />
              Email liên hệ
            </div>
            <div className="contact-value">{center.email}</div>
            <div className="contact-actions">
              <a className="btn btn-sm" href={`mailto:${center.email}`}>
                Gửi Email
              </a>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onCopy(center.email, "Đã sao chép địa chỉ Email")}
              >
                <Copy size={13} aria-hidden="true" />
                Sao chép
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

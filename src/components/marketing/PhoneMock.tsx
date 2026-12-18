// A drawn phone showing example text messages. Decorative: the same information is in the page text.
export function PhoneMock() {
  return (
    <div className="mk-phone" role="img" aria-label="A phone showing a delivery update, a one-time login code and a sale announcement sent by SMS">
      <div className="mk-phone-notch" aria-hidden="true" />
      <div className="mk-phone-screen" aria-hidden="true">
        <div className="mk-phone-top">
          <span className="mk-phone-avatar">MD</span>
          <div>
            <strong>MAMA DUKA</strong>
            <span>Text message</span>
          </div>
        </div>
        <div className="mk-bubble">
          Hi Achieng, your order #4821 is on its way and will arrive by 3 PM today.
          <span className="mk-bubble-meta">10:02 · Delivered</span>
        </div>
        <div className="mk-bubble">
          Your login code is <b>482 913</b>. It expires in 5 minutes. Don&apos;t share it with anyone.
          <span className="mk-bubble-meta">10:15 · Delivered</span>
        </div>
        <div className="mk-bubble">
          Weekend offer: 2 kg unga + 1 L cooking oil for KES 450. Valid till Sunday.
          <span className="mk-bubble-meta">11:30 · Delivered</span>
        </div>
      </div>
      <div className="mk-phone-chip">
        <span className="mk-dot" aria-hidden="true" />
        OTP reply in ~0.2 s
      </div>
    </div>
  );
}

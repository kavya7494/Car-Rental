const formatDateIN = (date) => {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

const formatCurrencyINR = (amount) => {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
};

const getBookingConfirmationTemplate = (booking, user, car) => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f4f4f7;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f4f7;padding:40px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%);padding:32px 40px;text-align:center;">
              <h1 style="color:#ffffff;margin:0;font-size:28px;font-weight:700;letter-spacing:1px;">🚗 EliteWheels</h1>
              <p style="color:#94a3b8;margin:8px 0 0;font-size:14px;">Premium Car Rentals Across India</p>
            </td>
          </tr>

          <!-- Success Banner -->
          <tr>
            <td style="background-color:#ecfdf5;padding:20px 40px;text-align:center;border-bottom:2px solid #10b981;">
              <h2 style="color:#065f46;margin:0;font-size:22px;">✅ Booking Confirmed!</h2>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 40px;">
              <p style="color:#334155;font-size:16px;margin:0 0 24px;">
                Dear <strong>${user.name}</strong>,
              </p>
              <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 24px;">
                Your booking has been confirmed successfully. Here are your booking details:
              </p>

              <!-- Booking Details Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;margin-bottom:24px;">
                <tr>
                  <td style="padding:24px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding:8px 0;color:#64748b;font-size:14px;width:40%;">Car</td>
                        <td style="padding:8px 0;color:#0f172a;font-size:14px;font-weight:600;">${car.brand} ${car.name}</td>
                      </tr>
                      <tr>
                        <td style="padding:8px 0;color:#64748b;font-size:14px;border-top:1px solid #e2e8f0;">Pickup City</td>
                        <td style="padding:8px 0;color:#0f172a;font-size:14px;font-weight:600;border-top:1px solid #e2e8f0;">${booking.pickupCity}</td>
                      </tr>
                      <tr>
                        <td style="padding:8px 0;color:#64748b;font-size:14px;border-top:1px solid #e2e8f0;">Pickup Date</td>
                        <td style="padding:8px 0;color:#0f172a;font-size:14px;font-weight:600;border-top:1px solid #e2e8f0;">${formatDateIN(booking.pickupDate)}</td>
                      </tr>
                      <tr>
                        <td style="padding:8px 0;color:#64748b;font-size:14px;border-top:1px solid #e2e8f0;">Drop Date</td>
                        <td style="padding:8px 0;color:#0f172a;font-size:14px;font-weight:600;border-top:1px solid #e2e8f0;">${formatDateIN(booking.dropDate)}</td>
                      </tr>
                      <tr>
                        <td style="padding:8px 0;color:#64748b;font-size:14px;border-top:1px solid #e2e8f0;">Duration</td>
                        <td style="padding:8px 0;color:#0f172a;font-size:14px;font-weight:600;border-top:1px solid #e2e8f0;">${booking.totalDays} Day${booking.totalDays > 1 ? 's' : ''}</td>
                      </tr>
                      <tr>
                        <td style="padding:8px 0;color:#64748b;font-size:14px;border-top:1px solid #e2e8f0;">Price Per Day</td>
                        <td style="padding:8px 0;color:#0f172a;font-size:14px;font-weight:600;border-top:1px solid #e2e8f0;">${formatCurrencyINR(car.pricePerDay)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Total Amount -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);border-radius:8px;margin-bottom:24px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="color:#ffffff;font-size:16px;font-weight:500;">Total Amount</td>
                        <td style="color:#ffffff;font-size:24px;font-weight:700;text-align:right;">${formatCurrencyINR(booking.totalAmount)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <p style="color:#64748b;font-size:13px;line-height:1.6;margin:0 0 8px;">
                Booking ID: <strong>${booking._id}</strong>
              </p>
              <p style="color:#64748b;font-size:13px;line-height:1.6;margin:0;">
                Payment Status: <strong style="color:#10b981;">Paid</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#0f172a;padding:24px 40px;text-align:center;">
              <p style="color:#94a3b8;font-size:13px;margin:0 0 8px;">
                Need help? Contact us at support@elitewheels.in
              </p>
              <p style="color:#64748b;font-size:12px;margin:0;">
                © ${new Date().getFullYear()} EliteWheels India. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

const getBookingCancellationTemplate = (booking, user, car) => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f4f4f7;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f4f7;padding:40px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%);padding:32px 40px;text-align:center;">
              <h1 style="color:#ffffff;margin:0;font-size:28px;font-weight:700;letter-spacing:1px;">🚗 EliteWheels</h1>
              <p style="color:#94a3b8;margin:8px 0 0;font-size:14px;">Premium Car Rentals Across India</p>
            </td>
          </tr>

          <!-- Cancellation Banner -->
          <tr>
            <td style="background-color:#fef2f2;padding:20px 40px;text-align:center;border-bottom:2px solid #ef4444;">
              <h2 style="color:#991b1b;margin:0;font-size:22px;">❌ Booking Cancelled</h2>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 40px;">
              <p style="color:#334155;font-size:16px;margin:0 0 24px;">
                Dear <strong>${user.name}</strong>,
              </p>
              <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 24px;">
                Your booking has been cancelled. Here are the details:
              </p>

              <!-- Booking Details Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;margin-bottom:24px;">
                <tr>
                  <td style="padding:24px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding:8px 0;color:#64748b;font-size:14px;width:40%;">Car</td>
                        <td style="padding:8px 0;color:#0f172a;font-size:14px;font-weight:600;">${car.brand} ${car.name}</td>
                      </tr>
                      <tr>
                        <td style="padding:8px 0;color:#64748b;font-size:14px;border-top:1px solid #e2e8f0;">Pickup Date</td>
                        <td style="padding:8px 0;color:#0f172a;font-size:14px;font-weight:600;border-top:1px solid #e2e8f0;">${formatDateIN(booking.pickupDate)}</td>
                      </tr>
                      <tr>
                        <td style="padding:8px 0;color:#64748b;font-size:14px;border-top:1px solid #e2e8f0;">Drop Date</td>
                        <td style="padding:8px 0;color:#0f172a;font-size:14px;font-weight:600;border-top:1px solid #e2e8f0;">${formatDateIN(booking.dropDate)}</td>
                      </tr>
                      <tr>
                        <td style="padding:8px 0;color:#64748b;font-size:14px;border-top:1px solid #e2e8f0;">Amount</td>
                        <td style="padding:8px 0;color:#0f172a;font-size:14px;font-weight:600;border-top:1px solid #e2e8f0;">${formatCurrencyINR(booking.totalAmount)}</td>
                      </tr>
                      ${booking.cancellationReason ? `
                      <tr>
                        <td style="padding:8px 0;color:#64748b;font-size:14px;border-top:1px solid #e2e8f0;">Reason</td>
                        <td style="padding:8px 0;color:#dc2626;font-size:14px;font-weight:600;border-top:1px solid #e2e8f0;">${booking.cancellationReason}</td>
                      </tr>` : ''}
                    </table>
                  </td>
                </tr>
              </table>

              <p style="color:#64748b;font-size:13px;line-height:1.6;margin:0 0 8px;">
                Booking ID: <strong>${booking._id}</strong>
              </p>
              <p style="color:#475569;font-size:14px;line-height:1.6;margin:16px 0 0;">
                If payment was made, the refund will be processed within 5-7 business days.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#0f172a;padding:24px 40px;text-align:center;">
              <p style="color:#94a3b8;font-size:13px;margin:0 0 8px;">
                Need help? Contact us at support@elitewheels.in
              </p>
              <p style="color:#64748b;font-size:12px;margin:0;">
                © ${new Date().getFullYear()} EliteWheels India. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

module.exports = { getBookingConfirmationTemplate, getBookingCancellationTemplate };

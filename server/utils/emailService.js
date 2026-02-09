const nodemailer = require('nodemailer');
const { getBookingConfirmationTemplate, getBookingCancellationTemplate } = require('./emailTemplates');

const isSmtpConfigured = () => {
  return process.env.SMTP_USER && 
         process.env.SMTP_PASS && 
         process.env.SMTP_USER !== 'your_email@gmail.com' &&
         process.env.SMTP_PASS !== 'your_app_password';
};

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    },
    tls: {
      rejectUnauthorized: false
    }
  });
};

const sendEmail = async ({ to, subject, html }) => {
  if (!isSmtpConfigured()) {
    console.log(`📧 [MOCK EMAIL] To: ${to} | Subject: ${subject}`);
    console.log(`   ℹ️  SMTP not configured. Set SMTP_USER and SMTP_PASS in .env to send real emails.`);
    return { success: true, mock: true };
  }

  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"EliteWheels India" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`❌ Email send error to ${to}:`, error.message);
    return { success: false, error: error.message };
  }
};

const sendBookingConfirmation = async (booking, user, car) => {
  const html = getBookingConfirmationTemplate(booking, user, car);
  return sendEmail({
    to: user.email,
    subject: `✅ Booking Confirmed – ${car.name} | EliteWheels`,
    html
  });
};

const sendBookingCancellation = async (booking, user, car) => {
  const html = getBookingCancellationTemplate(booking, user, car);
  return sendEmail({
    to: user.email,
    subject: `❌ Booking Cancelled – ${car.name} | EliteWheels`,
    html
  });
};

module.exports = { sendEmail, sendBookingConfirmation, sendBookingCancellation };

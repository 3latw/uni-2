const nodemailer = require('nodemailer');

// إعداد الإرسال يعتمد على متغيرات البيئة الخاصة بالـ SMTP
// إذا لم يتم ضبطها، يتم تجاهل الإرسال دون التأثير على عمل السيرفر
let transporter = null;

if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
} else {
  console.log('⚠️  SMTP غير مضبوط في .env — لن يتم إرسال إشعارات البريد الإلكتروني (سيتم تجاهلها فقط).');
}

async function sendMail({ to, subject, text }) {
  if (!transporter) return; // لا يوجد إعداد SMTP، تجاهل بهدوء

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
    });
    console.log(`📧 تم إرسال إشعار بريد إلى ${to}`);
  } catch (err) {
    // فشل الإرسال لا يجب أن يوقف عمل الـ API
    console.error('فشل إرسال البريد:', err.message);
  }
}

module.exports = { sendMail };

const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: { rejectUnauthorized: false }
  });
};

const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    console.log('Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send error:', error.message);
    return { success: false, error: error.message };
  }
};

const sendVerificationEmail = async (email, name, token) => {
  const url = `${process.env.CLIENT_URL}/verify-email/${token}`;
  return sendEmail({
    to: email,
    subject: '🍕 Verify Your Pizza App Account',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.1)">
        <div style="background:linear-gradient(135deg,#e63946,#c1121f);padding:30px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:28px">🍕 Pizza App</h1>
        </div>
        <div style="padding:40px">
          <h2 style="color:#333">Hello ${name}! 👋</h2>
          <p style="color:#666;font-size:16px">Thank you for registering with Pizza App. Please verify your email address to get started.</p>
          <div style="text-align:center;margin:30px 0">
            <a href="${url}" style="background:linear-gradient(135deg,#e63946,#c1121f);color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-size:16px;font-weight:bold;display:inline-block">Verify Email Address</a>
          </div>
          <p style="color:#999;font-size:14px">This link expires in 24 hours. If you didn't create this account, you can safely ignore this email.</p>
          <hr style="border:1px solid #eee;margin:20px 0">
          <p style="color:#999;font-size:12px">Or copy this link: <a href="${url}" style="color:#e63946">${url}</a></p>
        </div>
      </div>
    `
  });
};

const sendPasswordResetEmail = async (email, name, token) => {
  const url = `${process.env.CLIENT_URL}/reset-password/${token}`;
  return sendEmail({
    to: email,
    subject: '🔐 Reset Your Pizza App Password',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.1)">
        <div style="background:linear-gradient(135deg,#e63946,#c1121f);padding:30px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:28px">🍕 Pizza App</h1>
        </div>
        <div style="padding:40px">
          <h2 style="color:#333">Password Reset Request</h2>
          <p style="color:#666;font-size:16px">Hi ${name}, we received a request to reset your password.</p>
          <div style="text-align:center;margin:30px 0">
            <a href="${url}" style="background:linear-gradient(135deg,#e63946,#c1121f);color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-size:16px;font-weight:bold;display:inline-block">Reset Password</a>
          </div>
          <p style="color:#999;font-size:14px">This link expires in 1 hour. If you didn't request this, please ignore this email.</p>
        </div>
      </div>
    `
  });
};

const sendOrderStatusEmail = async (email, name, orderId, status) => {
  const statusMessages = {
    order_received: { emoji: '✅', text: 'Your order has been received!', desc: 'We have received your order and it will be processed shortly.' },
    in_kitchen: { emoji: '👨‍🍳', text: 'Your pizza is being made!', desc: 'Our chefs are crafting your perfect pizza right now.' },
    sent_to_delivery: { emoji: '🚴', text: 'Your order is on the way!', desc: 'Your pizza has been handed to our delivery partner and is heading your way.' },
    delivered: { emoji: '🎉', text: 'Your order has been delivered!', desc: 'Enjoy your pizza! Don\'t forget to rate your experience.' },
  };
  const info = statusMessages[status] || { emoji: '📦', text: 'Order Update', desc: `Your order status has been updated to: ${status}` };

  return sendEmail({
    to: email,
    subject: `${info.emoji} Pizza App - Order #${orderId.toString().slice(-8).toUpperCase()} Update`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.1)">
        <div style="background:linear-gradient(135deg,#e63946,#c1121f);padding:30px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:28px">🍕 Pizza App</h1>
        </div>
        <div style="padding:40px;text-align:center">
          <div style="font-size:60px">${info.emoji}</div>
          <h2 style="color:#333">${info.text}</h2>
          <p style="color:#666;font-size:16px">${info.desc}</p>
          <p style="color:#999;font-size:14px">Order ID: #${orderId.toString().slice(-8).toUpperCase()}</p>
          <a href="${process.env.CLIENT_URL}/orders" style="background:linear-gradient(135deg,#e63946,#c1121f);color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-size:15px;font-weight:bold;display:inline-block;margin-top:16px">Track Order</a>
        </div>
      </div>
    `
  });
};

const sendLowStockAlert = async (items) => {
  const itemList = items.map(i => `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee">${i.name}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:center">${i.category}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:center;color:#e63946;font-weight:bold">${i.stock}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:center">${i.threshold}</td></tr>`).join('');

  return sendEmail({
    to: process.env.ADMIN_EMAIL,
    subject: '⚠️ Pizza App - Low Stock Alert',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:700px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.1)">
        <div style="background:linear-gradient(135deg,#e63946,#c1121f);padding:30px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:28px">🍕 Pizza App</h1>
        </div>
        <div style="padding:40px">
          <h2 style="color:#e63946">⚠️ Low Stock Alert</h2>
          <p style="color:#666">The following inventory items have fallen below the threshold level:</p>
          <table style="width:100%;border-collapse:collapse;margin-top:20px">
            <thead>
              <tr style="background:#f8f9fa">
                <th style="padding:10px 12px;text-align:left;color:#333">Item</th>
                <th style="padding:10px 12px;text-align:center;color:#333">Category</th>
                <th style="padding:10px 12px;text-align:center;color:#333">Current Stock</th>
                <th style="padding:10px 12px;text-align:center;color:#333">Threshold</th>
              </tr>
            </thead>
            <tbody>${itemList}</tbody>
          </table>
          <p style="color:#999;font-size:14px;margin-top:24px">Please restock these items as soon as possible to avoid order disruptions.</p>
          <a href="${process.env.CLIENT_URL}/admin/inventory" style="background:linear-gradient(135deg,#e63946,#c1121f);color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-size:15px;font-weight:bold;display:inline-block;margin-top:8px">Go to Inventory</a>
        </div>
      </div>
    `
  });
};

module.exports = { sendEmail, sendVerificationEmail, sendPasswordResetEmail, sendOrderStatusEmail, sendLowStockAlert };

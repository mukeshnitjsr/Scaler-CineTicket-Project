const nodemailer = require("nodemailer");
const fs = require("fs").promises;
const path = require("path");

const interpolateTemplate = (html, variables) => {
  return Object.entries(variables).reduce(
    (content, [key, value]) => content.replaceAll(`{{${key}}}`, value),
    html
  );
};

const sendEmail = async (templateFile, recipientEmail, variables) => {
  try {
    const templatePath = path.join(__dirname, "templates", templateFile);
    const rawHtml = await fs.readFile(templatePath, "utf-8");
    const htmlContent = interpolateTemplate(rawHtml, variables);

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.SENDER_EMAIL,
      to: recipientEmail,
      subject: "CineTicket Notification",
      html: htmlContent,
    });
  } catch (error) {
    console.error("Email delivery failed:", error.message);
  }
};

module.exports = sendEmail;

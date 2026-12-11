export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, email, subject, message } = req.body || {};

  if (!name || !message) {
    return res.status(400).json({ error: "Name and message required" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const adminId = process.env.ADMIN_CHAT_ID;

  if (!token || !adminId) {
    return res.status(500).json({ error: "Server configuration missing" });
  }

  const text =
    `📩 New ComePay Support Message\n\n` +
    `Name: ${name}\n` +
    `Email: ${email || "Not provided"}\n` +
    `Subject: ${subject || "Support"}\n\n` +
    `Message: ${message}`;

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: adminId,
          text
        })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.ok) {
      return res.status(502).json({ error: "Telegram message failed" });
    }

    return res.status(200).json({ success: true });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
}

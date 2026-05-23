import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/contact", async (req, res) => {
    try {
      const { company, name, email, content } = req.body;

      // Initialize Nodemailer transporter
      // For production, the user would need to configure this with actual SMTP credentials via environment variables.
      // Here, we provide the template structure and log to console if not configured, or use credentials if present.
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      // 1. Email to the Customer
      const customerMailOptions = {
        from: `"K.HASEGAWA" <${process.env.SMTP_USER || "no-reply@example.com"}>`,
        to: email,
        subject: "【自動返信】お問い合わせありがとうございます | 長谷川慶太",
        text: `お問合せいただき誠にありがとうございます
内容を確認次第、通常1〜2営業日以内にご連絡いたします。

・貴社名
${company || "未入力"}

・お名前
${name || "未入力"}

・お問い合わせ内容
${content || "未入力"}
`,
      };

      // 2. Email to the Owner (hkta1104@gmail.com)
      const ownerMailOptions = {
        from: `"ポータルフォルオサイト" <${process.env.SMTP_USER || "no-reply@example.com"}>`,
        to: "hkta1104@gmail.com",
        subject: `【新規お問い合わせ】${name} 様より`,
        text: `お問合せいただきました

・社名
${company || "未入力"}

・お名前
${name || "未入力"}

・メールアドレス
${email || "未入力"}

・お問い合わせ内容
${content || "未入力"}
`,
      };

      // Try sending emails if SMTP_USER is set
      if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        await Promise.all([
           transporter.sendMail(customerMailOptions),
           transporter.sendMail(ownerMailOptions)
        ]);
        console.log("Emails sent successfully");
      } else {
        console.log("Development Mode: Simulated sending emails.");
        console.log("Customer Email:", customerMailOptions.text);
        console.log("Owner Email:", ownerMailOptions.text);
      }

      res.status(200).json({ success: true, message: "Inquiry sent successfully." });
    } catch (error) {
      console.error("Failed to send email:", error);
      // Even if email sending fails, we can optionally return a 200 or 500. Let's return 500 on real failure.
      res.status(500).json({ success: false, message: "Failed to send email." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Since Express is V4 here:
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

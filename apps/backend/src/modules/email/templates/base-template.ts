export interface BaseTemplateData {
  hospitalName: string;
  hospitalLogo?: string;
  hospitalAddress?: string;
  hospitalPhone?: string;
  hospitalEmail?: string;
  primaryColor?: string;
  footerText?: string;
}

export function createBaseTemplate(htmlContent: string, data: BaseTemplateData): string {
  const {
    hospitalName,
    hospitalLogo,
    hospitalAddress,
    hospitalPhone,
    hospitalEmail,
    primaryColor = "#0891b2",
    footerText,
  } = data;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${hospitalName}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      margin: 0;
      padding: 0;
      background-color: #f5f5f5;
      line-height: 1.6;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .header {
      background-color: ${primaryColor};
      padding: 30px;
      text-align: center;
    }
    .header h1 {
      color: #ffffff;
      margin: 0;
      font-size: 24px;
      font-weight: 600;
    }
    .logo {
      max-height: 60px;
      margin-bottom: 10px;
    }
    .content {
      padding: 40px 30px;
    }
    .content h2 {
      color: #1a1a1a;
      margin-top: 0;
      font-size: 22px;
      font-weight: 600;
    }
    .content p {
      color: #555555;
      font-size: 16px;
      margin-bottom: 20px;
    }
    .button {
      display: inline-block;
      padding: 12px 30px;
      background-color: ${primaryColor};
      color: #ffffff !important;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
      font-size: 16px;
      text-align: center;
    }
    .button:hover {
      opacity: 0.9;
    }
    .footer {
      background-color: #f9f9f9;
      padding: 30px;
      text-align: center;
      border-top: 1px solid #e5e5e5;
    }
    .footer p {
      color: #888888;
      font-size: 14px;
      margin: 5px 0;
    }
    .footer a {
      color: #888888;
      text-decoration: underline;
    }
    .divider {
      height: 1px;
      background-color: #e5e5e5;
      margin: 20px 0;
    }
    .info-box {
      background-color: #f9f9f9;
      padding: 15px;
      border-radius: 6px;
      margin: 20px 0;
    }
    .info-box p {
      margin: 5px 0;
      color: #555555;
      font-size: 14px;
    }
    .info-label {
      font-weight: 600;
      color: #1a1a1a;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      ${hospitalLogo ? `<img src="${hospitalLogo}" alt="${hospitalName}" class="logo">` : ''}
      <h1>${hospitalName}</h1>
    </div>
    <div class="content">
      ${htmlContent}
    </div>
    <div class="footer">
      <p><strong>${hospitalName}</strong></p>
      ${hospitalAddress ? `<p>${hospitalAddress}</p>` : ''}
      ${hospitalPhone ? `<p>📞 ${hospitalPhone}</p>` : ''}
      ${hospitalEmail ? `<p>✉️ ${hospitalEmail}</p>` : ''}
      ${footerText ? `<p style="margin-top: 20px;">${footerText}</p>` : ''}
      <p style="margin-top: 20px;">
        You're receiving this email because you have an account with ${hospitalName}.
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

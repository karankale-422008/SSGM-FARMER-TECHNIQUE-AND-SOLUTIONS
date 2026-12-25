interface SendInvoiceBody {
  toPhone?: string;
  customerName?: string;
  invoiceNo?: string;
  pdfBase64?: string;
  filename?: string;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const templateName = process.env.WHATSAPP_INVOICE_TEMPLATE;

  if (!token || !phoneNumberId) {
    return res.status(501).json({
      configured: false,
      error: 'WhatsApp Cloud API environment variables are not configured on Vercel.',
    });
  }

  const body = (req.body || {}) as SendInvoiceBody;
  const rawPhone = String(body.toPhone || '').replace(/\D/g, '');
  let to = rawPhone;
  if (to.length === 11 && to.startsWith('0')) to = to.slice(1);
  if (to.length === 10) to = `91${to}`;

  if (!to || !body.pdfBase64 || !body.invoiceNo) {
    return res.status(400).json({ error: 'Missing toPhone, invoiceNo, or pdfBase64.' });
  }

  const filename = body.filename || `SSGM-Invoice-${body.invoiceNo}.pdf`;
  const base64Data = body.pdfBase64.includes(',')
    ? body.pdfBase64.split(',')[1]
    : body.pdfBase64;

  try {
    // 1. Upload PDF to WhatsApp Media API
    const pdfBuffer = Buffer.from(base64Data, 'base64');
    const formData = new FormData();
    formData.append('messaging_product', 'whatsapp');
    formData.append(
      'file',
      new Blob([pdfBuffer], { type: 'application/pdf' }),
      filename
    );

    const mediaResp = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/media`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      }
    );

    const mediaJson = (await mediaResp.json()) as { id?: string; error?: { message?: string } };
    if (!mediaResp.ok || !mediaJson.id) {
      return res.status(502).json({
        error: mediaJson.error?.message || 'Failed to upload PDF to WhatsApp Cloud API.',
      });
    }

    // 2. Send document (via template if configured, otherwise direct document message)
    const messagePayload = templateName
      ? {
          messaging_product: 'whatsapp',
          to,
          type: 'template',
          template: {
            name: templateName,
            language: { code: 'en' },
            components: [
              {
                type: 'header',
                parameters: [
                  {
                    type: 'document',
                    document: { id: mediaJson.id, filename },
                  },
                ],
              },
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: body.customerName || 'Farmer' },
                  { type: 'text', text: body.invoiceNo },
                ],
              },
            ],
          },
        }
      : {
          messaging_product: 'whatsapp',
          to,
          type: 'document',
          document: {
            id: mediaJson.id,
            filename,
            caption: `SSGM Farmer Technique & Solutions — Invoice #${body.invoiceNo}`,
          },
        };

    const msgResp = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messagePayload),
      }
    );

    const msgJson = (await msgResp.json()) as {
      messages?: { id: string }[];
      error?: { message?: string };
    };

    if (!msgResp.ok) {
      return res.status(502).json({
        error: msgJson.error?.message || 'Failed to send WhatsApp message.',
      });
    }

    return res.status(200).json({
      success: true,
      messageId: msgJson.messages?.[0]?.id,
    });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Unexpected server error',
    });
  }
}

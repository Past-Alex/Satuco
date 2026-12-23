// Imitation of PayPhone and PayPal for tests on this computer. It moves no money.
//   node functions/test/simulador.mjs
import { createServer } from 'node:http';

const PORT = 5055;
const base = `http://127.0.0.1:${PORT}`;
const payphone = new Map(); // paymentId -> charge
const paypal = new Map(); // order id -> order
const seen = { captures: 0, confirms: 0 };
let failures = {}; // set by the tests, used once
let next = 1000;

const send = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
};
const page = (res, title, amount, buttons) => {
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html><meta name="viewport" content="width=device-width"><title>${title}</title>
<body style="font:18px sans-serif;max-width:420px;margin:40px auto;padding:0 16px">
<p style="background:#fde68a;padding:12px">SIMULACIÓN. No se cobra dinero.</p><h1>${title}</h1><p>Total: $${amount}</p>
${buttons.map(([id, text, href]) => `<p><a id="${id}" href="${href}">${text}</a></p>`).join('')}`);
};
const go = (res, url) => {
  res.writeHead(302, { location: url });
  res.end();
};

createServer(async (req, res) => {
  const url = new URL(req.url, base);
  let raw = '';
  for await (const chunk of req) raw += chunk;
  const json = () => JSON.parse(raw || '{}');
  const auth = req.headers.authorization ?? '';

  // ---- used by the tests
  if (url.pathname === '/control') {
    failures = json();
    return send(res, 200, seen);
  }

  // ---- PayPhone
  if (url.pathname.startsWith('/payphone/') && req.method === 'POST' && auth !== 'Bearer token-simulado') return send(res, 401, { message: 'No autorizado' });
  if (url.pathname === '/payphone/Prepare') {
    const c = json();
    const sum = c.amountWithTax + c.amountWithoutTax + c.tax + c.service + c.tip;
    if (c.amount !== sum || ![c.amount, c.amountWithTax, c.amountWithoutTax, c.tax, c.tip].every((n) => Number.isInteger(n) && n >= 0)) {
      return send(res, 400, { message: 'Validaciones fallidas', errorCode: 800, errors: [{ message: 'Amount' }] });
    }
    const paymentId = `PP${++next}`;
    payphone.set(paymentId, { ...c, transactionId: ++next, statusCode: 1 });
    return send(res, 200, { paymentId, payWithCard: `${base}/payphone/pagar?paymentId=${paymentId}` });
  }
  if (url.pathname === '/payphone/pagar') {
    const id = url.searchParams.get('paymentId');
    const c = payphone.get(id);
    const result = url.searchParams.get('r');
    if (!result) {
      const link = (r) => `/payphone/pagar?paymentId=${id}&r=${r}`;
      return page(res, 'PayPhone', (c.amount / 100).toFixed(2), [['aprobar', 'Aprobar pago', link(3)], ['rechazar', 'Rechazar tarjeta', link(2)], ['cancelar', 'Cancelar', c.cancellationUrl]]);
    }
    c.statusCode = Number(result);
    return go(res, `${c.responseUrl}?id=${c.transactionId}&clientTransactionId=${c.clientTransactionId}`);
  }
  if (url.pathname === '/payphone/V2/Confirm') {
    seen.confirms++;
    const { id, clientTxId } = json();
    const c = [...payphone.values()].find((p) => p.transactionId === id && p.clientTransactionId === clientTxId);
    if (!c) return send(res, 400, { message: 'La transacción no existe', errorCode: 20 });
    if (failures.confirm) {
      failures = {};
      return send(res, 500, {});
    }
    const amount = failures.amount ?? c.amount;
    failures = {};
    return send(res, 200, { statusCode: c.statusCode, amount, currency: 'USD', clientTransactionId: c.clientTransactionId, transactionId: c.transactionId });
  }

  // ---- PayPal
  if (url.pathname === '/paypal/v1/oauth2/token') {
    return auth === `Basic ${Buffer.from('cliente-simulado:secreto-simulado').toString('base64')}` ? send(res, 200, { access_token: 'acceso' }) : send(res, 401, {});
  }
  if (url.pathname === '/paypal/v2/checkout/orders') {
    const o = json();
    const id = `ORDEN${++next}`;
    paypal.set(id, { id, status: 'PAYER_ACTION_REQUIRED', ...o });
    return send(res, 201, { id, links: [{ rel: 'payer-action', href: `${base}/paypal/pagar?token=${id}` }] });
  }
  if (url.pathname === '/paypal/pagar') {
    const o = paypal.get(url.searchParams.get('token'));
    const { return_url, cancel_url } = o.payment_source.paypal.experience_context;
    const result = url.searchParams.get('r');
    if (!result) {
      const link = (r) => `/paypal/pagar?token=${o.id}&r=${r}`;
      return page(res, 'PayPal', o.purchase_units[0].amount.value, [['aprobar', 'Aprobar pago', link('ok')], ['rechazar', 'Aprobar sin fondos', link('no')], ['cancelar', 'Cancelar', `${cancel_url}&token=${o.id}`]]);
    }
    o.status = 'APPROVED';
    o.noFunds = result === 'no';
    return go(res, `${return_url}&token=${o.id}&PayerID=SIMULADO`);
  }
  if (url.pathname === '/paypal/v1/notifications/verify-webhook-signature') {
    const { transmission_sig, webhook_id } = json();
    return send(res, 200, { verification_status: transmission_sig === 'firma-buena' && webhook_id === 'aviso-simulado' ? 'SUCCESS' : 'FAILURE' });
  }
  const match = url.pathname.match(/^\/paypal\/v2\/checkout\/orders\/(\w+)(\/capture)?$/);
  const o = match && paypal.get(match[1]);
  if (!o) return send(res, 404, { name: 'RESOURCE_NOT_FOUND' });
  if (match[2]) {
    if (o.noFunds) return send(res, 422, { name: 'UNPROCESSABLE_ENTITY', details: [{ issue: 'INSTRUMENT_DECLINED' }] });
    if (o.status === 'COMPLETED') return send(res, 422, { name: 'UNPROCESSABLE_ENTITY', details: [{ issue: 'ORDER_ALREADY_CAPTURED' }] });
    seen.captures++;
    o.status = 'COMPLETED';
    const unit = o.purchase_units[0];
    unit.payments = { captures: [{ id: `COBRO${++next}`, status: failures.pending ? 'PENDING' : 'COMPLETED', amount: unit.amount, custom_id: unit.custom_id }] };
    const lost = failures.lost;
    failures = {};
    if (lost) return send(res, 500, {}); // charged, but the answer is lost
  }
  if (url.searchParams.get('liberar')) o.purchase_units[0].payments.captures[0].status = 'COMPLETED';
  return send(res, 200, o);
}).listen(PORT, '127.0.0.1', () => console.log(`Simulador de pagos en ${base}`));

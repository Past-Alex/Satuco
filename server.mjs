// Servidor de la web para Firebase App Hosting, que exige un programa
// escuchando en PORT. Solo entrega lo que `npm run build` deja en dist/.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist');
const port = Number(process.env.PORT) || 8080;
const app = express();

app.disable('x-powered-by');

// Igual que en firebase.json: PayPhone necesita saber desde qué dominio llegan.
app.use((_req, res, next) => {
  res.set('Referrer-Policy', 'origin-when-cross-origin');
  next();
});

// Los archivos de /assets cambian de nombre en cada versión: se guardan un año.
// Si falta uno se responde 404, nunca la página de inicio en su lugar.
app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y' }), (_req, res) => res.sendStatus(404));
app.use(express.static(dist, {
  setHeaders: (res, file) => {
    if (file.endsWith('.html')) res.set('Cache-Control', 'no-cache');
  },
}));

// Las demás direcciones (por ejemplo /pago/tarjeta) las resuelve la propia web.
app.get('*', (_req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.sendFile(path.join(dist, 'index.html'));
});

app.listen(port, '0.0.0.0', () => console.log(`SATUCO escuchando en el puerto ${port}`));

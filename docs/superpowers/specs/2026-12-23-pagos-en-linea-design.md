# Satuco: pagos en línea con PayPhone y PayPal

Estado: construido y probado con PayPhone y PayPal simulados. Falta probarlo con cuentas reales de prueba y publicarlo.

## 1. Qué queremos y por qué

Que un cliente pague en la web y el pedido quede como **Pagado** sin capturas ni revisión manual.

**Habrá salido bien si** nadie puede pagar menos de lo que cuesta su pedido, nadie paga dos veces y ningún pedido pagado se queda sin preparar.

**Incluye:** tarjeta con PayPhone, PayPal, interruptores en Ajustes y una lista de pedidos para el negocio.

**No incluye:** Stripe (no admite negocios de Ecuador), guardar tarjetas, cuotas configurables, suscripciones, facturación electrónica ni devoluciones desde la web.

**No debe pasar:**
- Que los datos de una tarjeta pasen por nuestra web o servidor.
- Que una clave llegue al navegador o a GitHub, que es público.
- Que un cobro real ocurra durante las pruebas.

## 2. Opciones consideradas

| Opción | Resultado |
|---|---|
| A. PayPal ahora y Stripe apagado | Descartada por el usuario |
| B. PayPal y Stripe a la vez | Exige una empresa en un país admitido por Stripe |
| **C. PayPal y una pasarela ecuatoriana** | **Elegida por el usuario** |

**Pasarela: PayPhone** (decisión mía, se puede cambiar). Tiene registro con RUC, documentación pública, entorno de pruebas y tarifa publicada: 5 % + IVA de esa comisión, sin mensualidad. De una venta de $100 se reciben $94,25. Acepta Visa, Mastercard, Diners y Discover. Kushki y Nuvei no publican una tarifa clara. Otra pasarela solo cambiaría un archivo.

**Pagar en la página de PayPhone o PayPal** (decisión mía), no en un formulario incrustado. Un solo recorrido sirve para los dos y funciona igual en celular.

## 3. Lo que ve el cliente

```
¿Cómo quieres pagar?
[ Tarjeta ]  [ PayPal ]  [ Deuna! ]  [ Transferencia ]  [ Al recibir ]

            [ Pagar $21.38 con tarjeta ]
```

1. Llena sus datos, elige y toca "Pagar".
2. Paga en la página segura de PayPhone o PayPal.
3. Vuelve a la web y ve "Pago recibido" con su número de pedido. El botón de WhatsApp sigue ahí, pero ya no pide captura.

| Situación | Qué pasa |
|---|---|
| Cancela o la tarjeta es rechazada | No se cobra. Conserva el carrito y puede elegir otra forma de pago |
| El precio cambió mientras compraba | Ve el total nuevo antes de pagar |
| Recarga o repite la confirmación | Ve el mismo resultado, sin otro cobro |
| Cierra la página tras pagar con PayPhone | PayPhone devuelve el dinero solo si no confirmamos en 5 minutos |
| Cierra la página tras aprobar en PayPal | No se cobra: el cobro ocurre al volver a la web |
| El resultado no llega a tiempo | Ve "Aún no podemos confirmar tu pago. No vuelvas a pagar", un código y un botón para comprobar |

## 4. Lo que ve el negocio

- **Ajustes → Formas de pago:** activar o apagar cada una. Tarjeta y PayPal vienen apagadas.
- **Pedidos (nuevo):** lista en la barra del editor con los pedidos recientes: número, cliente, detalle, total y estado del pago. Los pagados se distinguen de los pendientes. Permite cambiar el estado del pedido y marcar como pagado un Deuna o una transferencia.

La lista es un añadido mío. Hoy los pedidos se guardan, pero ninguna pantalla los muestra y el negocio depende de que el cliente envíe el WhatsApp. Con cobro automático, alguien podría pagar sin que nadie se entere.

**Devoluciones:** desde el panel de PayPhone o PayPal. PayPhone solo permite reversar el mismo día, hasta las 23:59.

## 5. Cómo funciona por dentro

Firebase Functions, en `functions/`. Exige el plan Blaze.

| Función | Qué hace |
|---|---|
| `iniciarPago` | Recibe productos, cantidades, cupón, entrega y propina, nunca precios. Calcula el total con `satuco_config/main`, guarda el intento y devuelve la dirección de pago |
| `confirmarPago` | Pregunta a PayPhone o PayPal el resultado. Comprueba estado, monto, moneda y número y, solo entonces, crea el pedido como "pagado" |
| `avisoPaypal` | Recibe el aviso firmado de PayPal, por si la respuesta del cobro se perdió |

- **Un solo cálculo:** el del carrito pasa a `src/utils/orderTotals.ts` y lo usan la web y el servidor.
- **El pedido nace pagado:** se crea al confirmar el cobro, no antes. Así la lista de pedidos no se llena de compras abandonadas (cambio frente a la propuesta).
- **Intento reemplazado:** si el cliente empieza de nuevo, el intento anterior ya no se puede cobrar.
- **Intentos de pago:** en `payments/{id}`, solo para el servidor. Cada intento tiene su propio número, para que reintentar no choque con el anterior.
- **Sin cobros dobles:** confirmar es repetible. PayPal recibe el mismo identificador en cada reintento y un pedido pagado no admite otro intento.
- **Reglas de Firestore:** el navegador no puede crear pedidos con tarjeta o PayPal ni marcarlos como pagados. Solo el servidor.
- **Abuso:** límites de tamaño y de funciones simultáneas. El servidor rechaza formas de pago apagadas.
- **Impuestos en PayPhone:** se envía el IVA que ya muestra el carrito. El contador del negocio debe confirmar si envío y propina llevan IVA.

## 6. Claves

PayPhone: token e identificador de tienda. PayPal: cliente, secreto e identificador del aviso.

Se guardan en Secret Manager con `firebase functions:secrets:set`. El usuario las escribe en su terminal. No se comparten en el chat, no van en archivos del repositorio y el navegador nunca las recibe.

## 7. Pruebas

1. **Sin cuentas:** emuladores y un PayPhone y un PayPal simulados. Pago correcto, rechazado, cancelado, monto alterado, precio cambiado, cupón, confirmación repetida, respuesta perdida, aviso falso y forma apagada.
2. **Reglas:** un visitante no puede crear ni marcar pedidos pagados. Los pedidos actuales siguen funcionando.
3. **Con cuentas de prueba:** PayPhone en modo pruebas y PayPal Sandbox. Requiere las claves de prueba.
4. **Recorrido completo** en computadora y celular.

Un cobro real pequeño, antes de abrir al público, lo hace el usuario.

## 8. Orden de trabajo

1. Cálculo compartido, funciones y proveedores simulados.
2. Recorrido de pago en la web e interruptores.
3. Lista de pedidos.
4. Pruebas con cuentas de prueba.
5. Publicación, solo cuando el usuario la pida.

## 9. Lo que debe aportar el usuario o su cliente

- Cuenta PayPhone Business con RUC y un usuario Desarrollador.
- Cuenta PayPal Business.
- Plan Blaze: ya activado, según el usuario. Falta confirmar la alerta de presupuesto.
- Dominio: ya comprado en Namecheap, `satucolasempanas.com`. Falta confirmar que la escritura es la deseada (dice "empanas") y conectarlo a Firebase. PayPhone solo funciona en el dominio registrado.

Los pasos 1 a 3 no necesitan nada de esto.

## 10. Conectar las cuentas

Con `firebase login` hecho con la cuenta dueña del proyecto. Cada comando pide el valor y no lo muestra:

```
npx firebase functions:secrets:set PAYPHONE_TOKEN --project satucoweb
npx firebase functions:secrets:set PAYPHONE_STORE_ID --project satucoweb
npx firebase functions:secrets:set PAYPAL_CLIENT_ID --project satucoweb
npx firebase functions:secrets:set PAYPAL_SECRET --project satucoweb
npx firebase functions:secrets:set PAYPAL_WEBHOOK_ID --project satucoweb
```

Las cinco deben existir para publicar. La que aún no se tenga se llena con la palabra `pendiente`.

- **PayPhone:** aplicación de tipo WEB con el dominio de la tienda. Página de respuesta: `https://DOMINIO/pago/tarjeta`.
- **PayPal:** aviso (webhook) a la dirección de `avisoPaypal`, con los eventos `PAYMENT.CAPTURE.*`. Empieza en modo prueba; para cobrar de verdad se escribe `PAYPAL_ENV=live` en `functions/.env.satucoweb` y se vuelve a publicar.
- Al final, activar las formas de pago en Ajustes y publicar.

Probar en esta computadora: ver el comienzo de `functions/test/pagos.mjs`. `functions/.secret.local` necesita las claves inventadas que espera `simulador.mjs`.

## 11. Por confirmar con las cuentas

- Que PayPhone acepte el número de transacción de 15 letras y números.
- Tarifa vigente de PayPal y retiro a un banco de Ecuador.

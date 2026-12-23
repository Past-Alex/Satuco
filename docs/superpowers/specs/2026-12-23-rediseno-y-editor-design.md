# Satuco: rediseño y editor para el cliente

Fecha: 23 de diciembre de 2026
Estado: pendiente de aprobación

## 1. Por qué

El cliente se queja de dos cosas:

1. El diseño no se ve profesional.
2. No puede cambiar la web él mismo. Para quitar o agregar secciones depende del programador.

**Habrá salido bien si** el cliente entra, cambia un texto y una foto, quita una sección, agrega otra y publica, todo sin ayuda y sin poder estropear el diseño.

## 2. Situación actual (comprobada en la copia local)

| Qué pasa | Causa |
|---|---|
| En computadora no hay cómo iniciar sesión | El acceso solo está en el menú móvil |
| Una foto de 1,6 MB no se guarda | Todas las fotos van dentro de un único documento, y Firestore admite 1 MB por documento |
| La flecha de mover a veces no hace nada visible | Intercambia la sección con otra que está oculta |
| La historia y los títulos del catálogo no se editan | Están escritos en el código |
| Cada cambio sale al público al instante | No existe borrador |
| En móvil la página mide unas 35 pantallas | Favoritos, categorías, catálogo, packs y armador repiten productos |
| Productos distintos con la misma foto | Solo hay dos fotos de empanadas en el proyecto |

## 3. Qué incluye y qué no

**Incluye**
- Rediseño de la página pública, el carrito y el pago.
- Editor sobre la propia página, con borrador, deshacer, vista previa y publicar.
- Fotos de celular que se reducen solas.

**No incluye**
- Mover elementos libremente ni elegir tipografías: es lo que permitiría desarmar el diseño.
- Pantalla de pedidos, cobro con tarjeta, varios idiomas o varias páginas.
- Historial de versiones publicadas.
- Edición simultánea: si dos personas editan a la vez, queda el último cambio guardado.

**No debe pasar**
- Que un cambio a medias llegue a los clientes.
- Que se pierda lo ya corregido: precios, cupones, envío y seguridad.
- Que aparezcan datos inventados. "Opiniones" seguirá oculta hasta tener reseñas reales.

## 4. Formas de hacerlo

| Opción | A favor | En contra |
|---|---|---|
| **A. Editar sobre la página, con secciones ya diseñadas (elegida)** | Se ve lo que se cambia y el diseño no se rompe | Hay que adaptar cada sección |
| B. Mejorar solo la ventana actual | Menos trabajo | Se edita a ciegas, que es parte de la queja |
| C. Pasar a Wix, Shopify o similar | Editor ya hecho | Pago mensual y rehacer cofres, cupones y pedido por WhatsApp |

## 5. Fase 1: rediseño

### Estilo
- **Se conservan** el logo, la mascota y el amarillo `#FFCD00`.
- **Fondo** blanco, con gris cálido muy suave para separar zonas. Texto casi negro `#1C1712`.
- **Amarillo** solo en el botón principal, la selección activa y detalles pequeños.
- **Una sola tipografía**, Plus Jakarta Sans. La letra decorativa queda solo en el logo.
- **Fuera** la textura de madera, los bordes amarillos, las sombras en títulos y las etiquetas en mayúsculas sobre cada título.
- Texto de 14 px como mínimo, salvo notas legales. Contraste AA.

### Página
```
 Logo    Carta  Cofres  Historia  Locales       Buscar  Carrito
 ───────────────────────────────────────────────────────────────
 PORTADA     Foto a todo el ancho; encima, título, frase y [Pedir ahora]
 FAVORITOS   3 productos
 CARTA       [Todas] [Tradicionales] [Especialidades] [Quesos] [Dulces] [Salsas]
             foto  Nombre corto             $4.50   [Añadir]
 COFRES      3, 6, 12 y 24 unidades   [Armar mi cofre]
 HISTORIA    Texto + foto
 LOCALES     Dirección, horario y [Cómo llegar]
 PIE         Contacto, redes y acceso de administrador
```

- Las categorías pasan a ser los filtros de la carta. Son las que ya tiene asignadas cada producto.
- El armador de cofres se abre desde "Armar mi cofre" y deja de ocupar la página.
- En móvil la carta es una lista compacta. **Meta: 12 pantallas como máximo** con el contenido actual.
- El menú superior muestra solo secciones visibles y se desliza sin cortar el botón del carrito a 1024 px.
- Los nombres largos se muestran completos en el detalle. La carta usa un nombre corto editable (campo nuevo y opcional). Propongo los primeros, como "Lomo fino" o "Seco de chivo", y el cliente los corrige.

### Secciones opcionales
Reciben el estilo nuevo y siguen disponibles: promociones, salsas, opiniones, preguntas frecuentes, consulta de pedido, galería, catering, guía de horneado y medios de pago.

Se retiran tres que hoy están ocultas y son decorativas: anatomía del hojaldre, taller de repulgue y cinta en movimiento.

### Fotos
- Las del proyecto se convierten a WebP y se cargan a medida que se baja por la página.
- Un producto sin foto propia muestra un fondo neutro con la mascota, no la foto de otro.
- Las fotos reales de cada empanada las aporta el cliente.

### Punto de control
Primero se construyen **portada y carta**, en escritorio y móvil, y se enseñan. El resto sigue cuando el estilo esté aprobado.

## 6. Fase 2: editor

### Entrar
Enlace discreto "Administrar" al pie, en todos los tamaños de pantalla. Como hoy falta en computadora, se añade al empezar la fase 1.

### Editar
```
┌ Nuestra historia ──────── ↑   ↓   Editar   Quitar ┐
│  La sección tal como la ve el público             │
└───────────────── + Agregar sección ───────────────┘
 Borrador guardado    Deshacer   Vista previa   PUBLICAR
```

- **Textos:** se tocan y se escriben encima. Solo texto simple, con un máximo de letras por campo.
- **Fotos:** se tocan y se elige otra.
- **Editar:** formulario corto para lo que no se ve como texto, como enlaces o productos favoritos.
- **Mover:** cambia el sitio con la siguiente sección *visible*.
- **Quitar:** la oculta y conserva su contenido. Quitar la carta avisa antes de que los clientes no podrán comprar por unidad.
- **Agregar:** aparece justo donde se pulsa. Ofrece las secciones ocultas y cinco modelos: foto con texto, banner, tres ventajas, cita y galería.
- **Borrar del todo:** solo en secciones creadas por el cliente, con confirmación.
- **Nombres** en lenguaje normal: "Portada", "Carta", "Nuestra historia".
- Funciona también desde el celular. Mientras se edita no se pueden enviar pedidos.

### Borrador y publicación
- Los cambios se guardan solos como borrador, que únicamente ve el administrador.
- **También los precios, cupones y datos de pago pasan por el borrador:** nada cambia para el público hasta pulsar Publicar.
- **Deshacer** revierte paso a paso los cambios de la sesión abierta.
- **Descartar borrador** vuelve a lo publicado, con confirmación.
- **Vista previa** oculta los controles y permite ver la versión móvil.
- Si publicar falla, el borrador se conserva y se explica el motivo.

### Panel actual
Se mantiene como "Ajustes" para productos, precios, cofres, salsas, cupones, locales, datos de contacto y pago, y copia de seguridad. Desaparecen las pestañas que pasan a la página: secciones, portada, historia, galería y preguntas. En colores solo se podrá cambiar el color principal, si el texto sigue siendo legible.

## 7. Cómo se guarda

| Documento | Contenido | Quién lee | Quién escribe |
|---|---|---|---|
| `satuco_config/main` | Lo publicado | Todos | Administrador |
| `satuco_config/draft` | El borrador, con la misma forma | Administrador | Administrador |
| `satuco_images/{id}` | Una foto por documento | Todos, por id | Administrador |

- Se agrega el campo `content`, con los textos y fotos de cada sección fija. Las secciones creadas siguen en `customSections`.
- `menu` se divide en favoritos, carta y cofres. Al leer una configuración antigua se convierte conservando orden, visibilidad y contenido.
- Las fotos se reducen en el navegador: 1600 px para portadas y 900 px para productos, en WebP y con un máximo de 300 KB.
- El borrador no se guarda en la copia que el navegador usa para mostrar la tienda, para no confundirlo con lo publicado.
- Restaurar una copia de seguridad crea un borrador; no publica directamente.
- La configuración guarda solo la referencia de cada foto. Al publicar se borran las que ya no usan ni el borrador ni lo publicado.
- Las reglas validan tamaño y formato de las fotos y de `content`. Reglas y web se publican juntas.

**Por qué Firestore y no Firebase Storage:** Storage exige activar el plan de pago con tarjeta. Firestore evita ese paso, pero su cuota gratuita de descarga puede quedarse corta si crecen las visitas. Las fotos se leen desde un único módulo para poder cambiar a Storage sin tocar el resto.

## 8. Comprobaciones

- **Reglas:** un visitante no puede leer el borrador ni escribir fotos; se rechazan fotos demasiado grandes y campos desconocidos. Las 38 pruebas actuales siguen pasando.
- **Recorrido del cliente**, en computadora y móvil: entrar, cambiar texto, subir una foto de 5 MB, quitar, agregar, mover, deshacer, vista previa y publicar.
- **Visitante:** no ve el borrador antes de publicar y sí los cambios después.
- **Configuración antigua:** se convierte sin perder contenido.
- **Ventas:** se repiten las pruebas de descuento, cofre de 24, envío, cupón y pedido.
- **Pantallas:** 375, 768, 1024 y 1440 px, sin desplazamiento lateral.

Todo se prueba con los emuladores, nunca con la tienda real.

## 9. Orden de trabajo

1. Acceso de administrador en computadora.
2. Portada y carta con el estilo nuevo. **Se enseñan y se aprueban.**
3. Resto de la página, carrito y pago.
4. Fotos y borrador.
5. Edición sobre la página.
6. Simplificar el panel y prueba completa.

## 10. Lo que debe aportar el cliente

- Fotos reales de cada empanada.
- Datos de cobro, teléfono y direcciones confirmados.

No bloquea la programación, pero sí la publicación.

## 11. A criterio de quien programe

Nombres internos, división de componentes, animaciones discretas y textos de ayuda, siempre que se respete lo anterior.

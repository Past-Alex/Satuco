# Rediseño Integral E-Commerce SATUCO — Premium Artisanal Food Brand

Transformación visual y de experiencia de compra de **SATUCO** hacia una estética **Premium Artisanal Food Commerce**, inspirada en obradores artesanales de alta gama y boutiques gastronómicas contemporáneas, preservando el 100% de la lógica comercial, carrito, pasarela Deuna!/tarjetas, armador de cajas 3D y sistema de edición en tiempo real.

## User Review & Critical Decisions

> [!IMPORTANT]
> Decisiones confirmadas para alinear la dirección de arte gourmet con todas las capacidades existentes del sistema:

- **Fotografía Gastronómica de Estudio + Subida Propia**: Generaremos un lote completo de fotografías gastronómicas de alta resolución (empanadas recién horneadas con hojaldre dorado para el Hero, categorías del catálogo, cofres de degustación y elaboración artesanal en obrador) e integraremos cada imagen manteniendo intacta la opción de reemplazar o subir fotos propias desde el editor.
- **Arquitectura Editorial Limpia en Portada**: La tienda principal presentará una secuencia curada y sin saturación visual (Header Simplificado → Hero Editorial en 2 Columnas → Nuestros Favoritos → Categorías del Catálogo → Catálogo Completo → Cofres y Packs → Armador de Cajas 3D → De Nuestra Tierra a tu Mesa → Elementos de Confianza → Footer Editorial). Las vistas secundarias (Rastreo de pedidos, Galería, Catering, Reseñas, FAQ y Horno) seguirán accesibles desde la navegación, el footer o activables desde el Gestor de Secciones.
- **Acceso Discreto a Edición en Vivo y Administración**: Sustituiremos la barra flotante de múltiples botones por un único botón discreto en la esquina inferior izquierda que, al desplegarse, abre las herramientas de *Edición en Vivo*, *Porcentajes y Precios*, *Promociones y Cupones* y *Gestor de Secciones*, evitando cualquier apariencia de panel administrativo para el cliente final.

---

## 1. Overview & Core Concept

- **Qué Hace**: Presenta a SATUCO como una casa de alta empanadería ecuatoriana (cocina de fuego y sabores de los Andes y la Costa) donde la fotografía gastronómica, la limpieza editorial y la compra sin fricción son protagonistas.
- **Audiencia Objetivo**: Comensales y amantes de la gastronomía artesanal en Quito, Cumbayá y Samborondón que buscan pedir empanadas recién horneadas, armar cofres para compartir o enviar regalos gastronómicos desde móvil o desktop.
- **Valor Principal**: Elimina la saturación de barras, insignias redundantes y cajas oscuras pesadas para elevar la percepción de marca gourmet y maximizar la conversión comercial en cada tarjeta de producto y cofre.

---

## 2. User Experience & Visual Design

### Flujo Principal de Compra
1. **Llegada & Impacto Visual (Header + Hero)**: El usuario visualiza una única barra superior discreta (*"Envío GRATIS desde $20 | Utiliza SATUCO10 y ahorra 10%"*), un header limpio en una sola fila con buscador, ubicación, favoritos y carrito, y un Hero dividido en dos columnas con fotografía gastronómica protagonista y llamados a la acción claros (*EXPLORAR EMPANADAS* y *DESCUBRIR NUESTROS SABORES*).
2. **Descubrimiento Curado (Nuestros Favoritos & Categorías)**: Debajo del Hero, el usuario explora *"Nuestros favoritos"* con tarjetas amplias donde la fotografía ocupa el 70% de la altura, seguidas por la cuadrícula visual de 6 categorías (*Empanadas de carne*, *Empanadas de pollo*, *Empanadas de queso*, *Especialidades de la casa*, *Empanadas tradicionales* y *Salsas artesanales*).
3. **Compra por Volumen y Experiencia Interactiva (Cofres & Armador 3D)**: La sección *"Momentos que saben mejor compartidos"* presenta los packs de 3 y 6 unidades, descuentos por volumen y cofres de degustación, conectando directamente con el **Armador de Cajas 3D** rediseñado con estética de boutique gastronómica.
4. **Narrativa de Origen y Confianza**: La sección editorial *"De nuestra tierra, a tu mesa"* narra el proceso artesanal con fotografía de ingredientes e íconos minimalistas de confianza (*Entregas a domicilio*, *Recogida en local*, *Ingredientes seleccionados*, *Preparación artesanal*, *Atención personalizada*).
5. **Cierre de Compra Sin Fricción**: El carrito lateral deslizable muestra el progreso hacia el envío gratuito, aplicación de cupones en un clic, desglose transparente y paso directo al checkout con Deuna!, tarjetas o efectivo.

### Identidad Visual & Sistema de Diseño
- **Dirección Estética**: *Premium Artisanal Food Commerce* — limpio, cálido, editorial y luminoso.
- **Paleta de Colores Oficial**:
  - **Fondo Principal (60% Lienzo Dominante)**: Marfil cálido (`#F7F1E7`) combinado con superficies puras en Blanco (`#FFFFFF`) para las tarjetas de producto.
  - **Superficies Estructurales Secundarias (30%)**: Crema suave (`#EFE5D6`) para bloques editoriales alternados y divisores sutiles (`1px solid rgba(84, 55, 36, 0.10)`).
  - **Tipografía Principal & Botones Primarios**: Chocolate oscuro (`#543724`) y Carbón (`#29251F`) para lectura de alto contraste.
  - **Acentos Gastronómicos (10%)**: Terracota (`#A66B3F`) y Dorado artesanal (`#D7A64B`) reservados para indicadores clave, precios destacados y estados activos.
- **Tipografía & Jerarquía (Regla 2+1)**:
  - *Display / Títulos Gastronómicos*: `Cormorant Garamond` / `Playfair Display` con proporciones equilibradas (`clamp(2.25rem, 4vw, 3.75rem)` en Hero y `text-wrap: balance`).
  - *Cuerpo, Navegación y Controles*: `Plus Jakarta Sans` para descripciones claras, botones y navegación de una sola línea.
  - *Precios y Cantidades*: Números tabulares (`tabular-nums`) para alineación impecable en tarjetas, packs y resumen de compra.
- **Disciplina Anti-Saturación**:
  - Eliminación de barras apiladas en el encabezado, puntos parpadeantes decorativos y exceso de etiquetas tipo píldora sobre las fotos.
  - Cada tarjeta de producto presenta como máximo una etiqueta sutil de destacado, fotografía amplia en proporción 4:3, título, descripción concisa, precio tabular, selector de cantidad y botón directo de compra.

---

## 3. Key Product Decisions & Trade-Offs

- **Decisión 1: Simplificación Radical del Header vs. Accesos Rápidos**
  - *Enfoque Elegido*: Reducir el header a una sola barra promocional superior (máximo 36px de alto) y una fila principal con logotipo SATUCO, enlaces editoriales (*Tienda*, *Nuestros sabores*, *Cofres y packs*, *Nuestra historia*, *Contacto*), selector compacto de entrega, buscador desplegable, favoritos y carrito.
  - *Por qué*: Cumple con el límite del 15% de altura fija en móviles y deja que el Hero y la fotografía de producto respiren desde el primer segundo.
- **Decisión 2: Tarjetas de Producto Protagonistas con Selector Integrado**
  - *Enfoque Elegido*: Rediseñar las tarjetas de *"Nuestros favoritos"* y del catálogo para que la fotografía ocupe la mayor parte de la tarjeta sobre fondo blanco/marfil, con un pie de tarjeta limpio que agrupa el selector de cantidad (`- 1 +`) y el botón *Añadir al carrito* en una sola fila armónica.
  - *Por qué*: Evita que múltiples botones compitan entre sí mientras conserva la compra rápida y los descuentos por volumen (x3 y x6).
- **Decisión 3: Preservación Total de la Personalización y Reglas de Negocio**
  - *Enfoque Elegido*: Conectar todos los nuevos bloques visuales (Hero, Favoritos, Categorías, Cofres, Historia y Barra Promocional) al estado global persistente para que cualquier cambio de precio, porcentaje, cupón, texto o imagen realizado por el administrador se refleje instantáneamente en el nuevo diseño.
  - *Por qué*: Garantiza cero pérdida de funcionalidad respecto al sistema 100% editable ya construido.

---

## 4. Technical Architecture & Data Strategy

### Arquitectura y Jerarquía de Componentes

```
┌────────────────────────────────────────────────────────────────────────────┐
│                   CustomizationContext (Estado & Reglas)                   │
│  • Paleta Premium (#F7F1E7, #EFE5D6, #543724, #A66B3F, #D7A64B, #29251F)   │
│  • Catálogo, Packs, Salsas, Cupones, Porcentajes (IVA, Envío, x3/x6)       │
└─────────────────────────────────────┬──────────────────────────────────────┘
                                      │
                                      ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                        Tienda Principal SATUCO                             │
├────────────────────────────────────────────────────────────────────────────┤
│  1. Header Simplificado (Sticky)                                           │
│     ├─ Barra Promo Única: "Envío GRATIS desde $20 | Utiliza SATUCO10..."   │
│     └─ Nav Principal: Logo · Tienda · Sabores · Packs · Historia · Contacto│
│        + Ubicación + Buscador + Favoritos + Carrito                        │
├────────────────────────────────────────────────────────────────────────────┤
│  2. Hero Editorial (Split 2 Columnas)                                      │
│     ├─ Columna Izq: Kicker + Título Serif + Descripción + 2 CTAs +         │
│     │               3 Atributos (Artesanal · Ingredientes · Al momento)    │
│     └─ Columna Der: Fotografía Gastronómica Protagonista (Empanadas)       │
├────────────────────────────────────────────────────────────────────────────┤
│  3. Nuestros Favoritos + Explorador Visual de 6 Categorías                 │
│     ├─ Favoritos: Tarjetas 4:3 amplias con selector de cantidad y Añadir   │
│     └─ Categorías: Carne · Pollo · Queso · Especialidades · Tradición ·    │
│                    Salsas Artesanales (con fotos dedicadas y filtro vivo)  │
├────────────────────────────────────────────────────────────────────────────┤
│  4. Momentos Compartidos (Cofres & Packs) + Armador de Cajas 3D            │
│     ├─ Packs x3, x6, Cofres de Degustación y ahorro por volumen            │
│     └─ Configurador 3D Interactivo con acabado editorial limpio            │
├────────────────────────────────────────────────────────────────────────────┤
│  5. Identidad de Marca ("De nuestra tierra, a tu mesa") + Confianza        │
│     ├─ Narrativa breve + Fotografía de obrador, masa e ingredientes        │
│     └─ 5 Pilares con iconografía minimalista + Footer Editorial Completo   │
└─────────────────────────────────────┬──────────────────────────────────────┘
                                      │
         ┌────────────────────────────┴────────────────────────────┐
         ▼                                                         ▼
┌───────────────────────────────────┐     ┌──────────────────────────────────┐
│   Carrito Lateral & Checkout      │     │  Acceso Discreto de Edición      │
│  • Barra progreso envío gratis    │     │  • Icono compacto inferior izq.  │
│  • Cupones y desglose claro       │     │  • Despliega Edición en Vivo y   │
│  • Pago Deuna!, Tarjeta, Efectivo │     │    Panel Maestro bajo demanda    │
└───────────────────────────────────┘     └──────────────────────────────────┘
```

### Mapeo Interactivo y Estado
- **Navegación & Categorías Visuales**: Al hacer clic en cualquiera de las 6 tarjetas fotográficas de categoría (*Carne*, *Pollo*, *Queso*, *Especialidades*, *Tradicionales*, *Salsas*), el catálogo filtra suavemente los productos correspondientes y desplaza la vista a la grilla activa.
- **Tarjetas de Producto (Favoritos y Catálogo)**: Permiten ajustar la cantidad (`1`, `3`, `6` o incremento unitario), abrir el modal de detalle gastronómico al hacer clic en la imagen o título, guardar en favoritos y añadir al carrito con confirmación visual inmediata.
- **Cofres, Promociones y Armador 3D**: Los packs preconfigurados permiten añadirse directamente al carrito o abrir el Armador de Cajas 3D en el tamaño elegido, manteniendo el cálculo automático de descuentos por volumen y promociones activas.

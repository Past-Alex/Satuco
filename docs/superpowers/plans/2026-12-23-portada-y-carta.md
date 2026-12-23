# Portada y carta: plan de la primera entrega

**Objetivo:** devolver el acceso de administrador en computadora y construir portada, menú superior, favoritos y carta con el estilo nuevo, para aprobar el estilo antes de seguir.

**Diseño aprobado:** `docs/superpowers/specs/2026-12-23-rediseno-y-editor-design.md` (secciones 5 y 6, puntos 1 y 2 del orden de trabajo).

**Ejecución:** en esta misma sesión, sin publicar.

## Reglas
- Fondo blanco, texto `#1C1712`, amarillo `#FFCD00` solo en acción principal, selección y detalles.
- Plus Jakarta Sans. Texto de 14 px como mínimo. Sin desplazamiento lateral a 375, 768, 1024 y 1440 px.
- Los precios salen siempre de `src/utils/pricing.ts`.
- Lo que aún no se rediseña conserva su aspecto actual dentro de `satuco-dark`.

## Tareas
- [x] **1. Acceso.** `LocationFooter` recibe `onOpenAdmin: () => void` y muestra "Administrar" en todos los tamaños.
- [x] **2. Datos.** `Dish.shortName?: string`, editable en el panel. `src/utils/dishes.ts`: `dishShortName(dish)` y `dishPhoto(dish, dishes)`; una foto repetida solo la muestra el primer producto que la usa. Prueba en `src/utils/dishes.test.ts`.
- [x] **3. Portada y menú.** `Hero` y `Navbar`. El menú solo enlaza secciones visibles.
- [x] **4. Carta.** `CartaSection` (favoritos, filtros y lista con cantidad ligada al carrito) sustituye a `MenuSection`; los cofres pasan sin cambios a `PacksSection`.
- [x] **5. Comprobar.** Tipos, compilación, pruebas y recorrido en navegador con emuladores.

## Casos que hay que comprobar
- Producto renombrado por el cliente: se ve su nombre, no el corto antiguo.
- Producto sin foto o con foto rota: aparece la mascota.
- Bajar la cantidad a cero desde la carta quita la línea del carrito.
- La misma empanada "para hornear en casa" no se mezcla con la recién horneada.
- Historia o locales ocultos: su enlace desaparece del menú.

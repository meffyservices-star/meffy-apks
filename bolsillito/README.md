# Bolsillito 🐷

App de finanzas personales (gastos, presupuestos, metas y journal). Publicada en Vercel como **bolsillito** → https://bolsillito.vercel.app. Los datos se guardan en Supabase (proyecto `meffy-bolsillito`).

## Carpetas

- `publicado/` — los archivos tal como están en Vercel. Esta es la carpeta que se sube.
  - `index.html` — arranca la app: descarga `p0.bin`…`p5.bin`, los descomprime y aplica la lista `FIX` (pequeños arreglos sobre el código).
  - `offline.js` — guarda documentos personales en el celular, verifica las versiones en Supabase y gestiona los pendientes.
  - `sw.js` — service worker: deja la app guardada en el celular para que abra sin internet.
  - `p0.bin`…`p5.bin` — el código de la app comprimido (gzip partido en 6).
- `fuente/` — el mismo código de `p*.bin`, pero legible: `app.js`, `estilos.css`, `cuerpo.html`.
- `empaquetar.js` — vuelve a crear `p*.bin` desde `fuente/`.
- `servidor/recordatorio/index.ts` — copia de la función de Supabase `recordatorio` que manda los avisos (pg_cron la llama cada minuto): aviso diario, recordatorios y avisos de amigas.

## Cómo hacer cambios

1. Edita lo que necesites en `fuente/` (o directamente `offline.js`, `sw.js` o `index.html` en `publicado/`).
2. Si tocaste `fuente/`, ejecuta `node bolsillito/empaquetar.js`.
3. Sube los cambios a GitHub (`main`) y publica en Vercel el proyecto **bolsillito** desde ese commit (el proyecto no publica solo al hacer push; también sirve `vercel deploy --prod` desde `bolsillito/publicado`).

Si agregas reglas a `FIX` en `index.html`, comprueba que coincidan con el texto de `fuente/app.js` después de empaquetar.

## Guardado personal · v128

El código de sincronización con Supabase vive en `publicado/offline.js`. Al editar un documento de `user_docs`, la app guarda documentos, versiones y pendientes en una única escritura local por cuenta. El retraso de 700 ms solo agrupa subidas. Al abrir la versión nueva, la copia anterior se retira después de escribir la nueva. Cierra las pestañas antiguas antes de actualizar. Si ya usabas la app, conviene exportar una copia JSON desde el perfil antes de cambiar de versión.

- **Sin internet.** Las ediciones quedan en el teléfono. Si faltaba la biblioteca de Supabase al arrancar, vuelve a abrir con conexión para sincronizar. Si no hay copia utilizable, la app pide volver a intentar en lugar de cargar ejemplos.
- **Más → Revisar.** Se combinan campos y movimientos independientes al volver a abrir. Si un mismo dato se editó de dos formas distintas, se puede elegir qué versión conservar o dejar la decisión pendiente. Las actualizaciones y los borrados comprueban la versión de la fila en Supabase.
- **Guardado incompleto.** Mantén la app abierta. En Más se puede exportar una copia de emergencia, liberar espacio y reintentar. El archivo contiene datos personales. Las listas compartidas importadas se restauran como copias personales.
- **Alcance.** Esta cola corresponde a los documentos personales. Las páginas y listas compartidas, el panel de negocio, las imágenes y los avisos usan servicios separados.

Desde la carpeta `bolsillito` ejecuta `node --test tests/*.test.js` para las pruebas con datos simulados. Al cambiar la versión del paquete, mantén alineadas las referencias a `offline.js` y a los seis archivos `.bin` en `publicado/index.html` y `publicado/sw.js`.

## Historial

- v132 · Cerdito y catálogo de iconos, frascos de ahorro, paseos suaves, cuidados y despensa, sala de juegos y tienda con mostrador, probador y deseos.

- v131 · Nuevas ilustraciones en píxeles para las portadas, los iconos y la apertura del journal. Ajustes al cierre del día, las reacciones de la mascota, el cuarto, los cuidados, los juegos y la tienda.

- v130 · Menos repeticiones en cuentas y movimientos, porcentajes en los frascos de ahorro.

- v129 · Ajustes de contraste, espaciado y relieve en las siete pantallas principales. Nombres de metas y categorías más legibles en celulares.

- v128 · Guardado local inmediato, reintentos de sincronización, revisión de conflictos y copia de emergencia en Más.

  - **Pronombres** (`pronombres.js`): bienvenida pide nombre, edad y cómo hablarle (ella/él/sin preferencia); `settings.pronoun` adapta el texto neutro a femenino o masculino. En el admin se habla de "usuarios". **Temporadas**: botón Diseño (nombre, texto, 3 colores, fechas), `catalog.seStyle`, y las mascotas con "Qué temporada" salen en la tarjeta de la colección. Caché `bolsillito-v48`.
  - **Tiendita rediseñada** (`tienda2.js`): sin tarjeta de saldo (ya está arriba); pestañas Colecciones / Ropa / Cajitas / Deseos; cada colección abierta sale sola con tu mascota grande de modelo (toca una prenda para probársela, elige otra mascota); catálogos en estantes que se deslizan de lado; Diseño de temporada con etiqueta, fondo, tamaño y modelo; aviso en Inicio cuando abre una colección; En casa con filtros por pasillo. Caché `bolsillito-v59`. El modelo es la mascota de la temporada (si no hay, la del usuario). v51: la tienda se ve como tienda (toldo, letrero, letreritos de madera, escaparate y estantes); "¿Por dónde empiezo?" se quita al terminar; sin avisos estorbosos en Inicio; ajuste en Ajustes (botones se salían). v52: retoques de la tienda (letrero sin nombre falso, letreritos sin cortarse, Probador y Decorar sin encimarse, compra más clara). v53: la colección solo muestra la mascota de la temporada y es más compacta. v54: al tocar una prenda sale una ficha (Comprar / Guardar en deseos / Ahora no), ya no compra sola; "Lo nuevo" al inicio con lo último que agrega el admin (`added` en el catálogo); Colecciones nunca vacía (próxima temporada, pasillos, destacado); sin corte al final. v55: al comprar, probar o guardar en deseos la tienda se queda donde estabas (scroll y estantes). v56: lo nuevo va primero en los estantes (ropa, muebles...) con etiqueta NUEVO; el corazón sale también para Meffy+/dueña; ofertas del día (-20/30/40%); regalar una prenda comprada a una amistad desde la ficha; pantalla Compra con calma (`calma`, `settings.calma`). v57: aviso push cuando abre una temporada (9 am Ecuador, `/?tienda=1`) y resumen de la semana los domingos 7 pm (función `recordatorio` v8, columna `push_subs.last_weekly`). v58: Antojos sale de la zona de mascotas y vive en Más (Tu dinero) con diseño nuevo; se quita "Compra con calma" (era lo mismo). v59: corazón de favoritos con el corazón pixel de la app; al dividir un gasto se pueden elegir amistades ya agregadas (chips + autocompletar).
  - **v60 – Entre amistades** (`juntas.js`): Tarrito compartido (ahorran juntas, con pareja también), Cuentas entre amistades (grupos y quién le debe a quién) y Retos con amigas. Requieren sesión y amistades aceptadas.
  - **v61**: al anotar un gasto puedes dividirlo en un grupo de Cuentas entre amistades; el cuarto tiene **Misiones de hoy** con tu mascota (+2 estrellitas cada una, premio del día y racha) (`vida.js`).
  - **v62 – Cuarto con vida** (`vida.js`): las mascotas despiertas pasean por el cuarto, llegan mariposas que dan +1 estrellita (máx. 5 al día), la mascota te habla según tu mes al tocarla y los muebles reaccionan al tocarlos. Amistades viejas (por código) ya se reconocen en tarrito, cuentas y retos.
  - **v63**: arreglado que no dejaba crear tarritos, cuentas ni retos (permisos); amistades viejas por código ya pueden entrar a grupos.
  - **v64**: "Borrar ejemplos" ahora también quita los saldos y presupuestos de ejemplo que no hayas editado (también para quien ya los había borrado).
  - **v65**: se quitaron los Retos; Tarrito compartido rediseñado (tarritos de cristal con monedas, etiquetas, repisa) y Cuentas como recibo; fotos de perfil de tus amistades en ambos.
  - **v66 – Personalizar** (`config.js`): nueva pantalla en Más para mostrar u ocultar secciones del menú, cada juego, las cosas del cuarto (misiones, paseos, mariposas, burbujas) y la guía "Primeros pasitos".
- v127: Vision boards con galería propia (Más → Crear → Vision boards): todos tus tableros como tarjetas, estilo corcho acogedor con marco de madera, chinchetas, clips y cinta, hojas a mano y post-its, plantilla Corcho acogedor, tamaño Fondo de celular (9:16), Compartir y Guardar imagen.
- v126: el resumen del año en historias ahora sale solo desde el 28 de diciembre (antes solo del 1 al 10 de enero); sale una vez por año.
- v125: Seleccionar y borrar varios también dentro de cada cuenta de la Billetera.
- v124: Movimientos: botón Seleccionar para elegir varios (uno por uno o Todos los de la lista/filtro) y borrarlos juntos; los saldos se ajustan solos. Los de préstamos y cuotas se borran desde su sección.
- v123: Cafecito: los clientes grandes (Durazno, fantasmita, alien) ya no se ven borrosos: se dibujan nítidos, píxel por píxel.
- v122: Subidor de dibujos pixel: limpia solo el fondo (brillo oscuro, blanco o transparente) y deja el dibujo completo, sin manchas.
- v121: Cafecito: ahora sí se cocinan el pastel, el pollito KFC, la salchipapa y el encebollado (la albacora). Ingredientes nuevos: crema, limón, cebolla, yuca, matcha, pollo y papa.
- v120: Cafecito: receta nueva Salchipapa e ingrediente Papa.
- v119: Cafecito: ingredientes nuevos de Mefi (miel, taza, tetera, menta, bola, cono, arroz, chispas, panes, carnes, salchicha, queso, menestra, verde, albacora). Un solo pan de hamburguesa y un solo queso.
- v118: Cafecito: nuevo dibujo del encebollado y del bolón.
- v117: Cafecito: recetas nuevas de Mefi (encebollado, bolón, hot dog, cupcake, pastel de fresa, bubble tea, matcha, helados, hotcakes, arroz con menestra) en su dibujo original.
- v116: Cafecito: los dibujos viejos de ingredientes y recetas ya no tapan los nuevos, tamaños parejos y los muñequitos vuelven a su tamaño.
- v115: Cafecito más fácil y más bonito: solo aparecen los ingredientes que sirven para tus recetas, íconos más chicos, dibujos nuevos de miel, taza, té, cono, bola y chispas, y recetas más cortas.
- v114: arreglado el error que impedía abrir Juegos (se trababa si se había quitado un personaje de Cruzar la calle).
- v113: si algo falla aparece un aviso en pantalla con el error (para poder arreglarlo rápido).
- v112: la app ya no se recarga sola (ni por versión nueva ni por cambios de otro celular); Guardar siempre guarda.
- v111: las letras ahora vienen guardadas dentro de la app (ya no dependen de internet), para que siempre se vean bien.
- v110: Cafecito con arte nuevo: 33 ingredientes y 15 recetas en pixel art grande (se dibujan nítidos), nueva pestaña Despensa, y recetas nuevas (Pollito KFC, Matcha con crema, Pastel y Pastel de fresa).
- v109: el corazón del botón al visitar un cuarto ya no se mueve.
- v108: botoncito rosa en el inicio para activar las notificaciones (se esconde solo al activarlas, o 7 días con la X).
- v107: la app se actualiza sola: al detectar una versión nueva se recarga al abrirla (o al volver a ella), sin tener que buscar actualización.
- v106: las confirmaciones de borrar (compra a cuotas, préstamo, amistad, tarrito, grupo) salen dentro de la app, no como cuadro del navegador.
- v105: se quitó "Cuentas entre amistades" del menú Más y de Personalizar (el Dividir de Anotar sigue igual).
- v104: el aviso de versión / buscar actualización ahora es una línea pequeña y discreta.
- v103: Cafecito: una receta o ingrediente tuyo con el mismo nombre que uno de la app lo reemplaza (ya no salen los dos).
- v102: Panel → Cafecito: crear y editar ingredientes y recetas (dibujo, pasos, nivel, precio) y editar los de la app; los animalitos de Cruzar la calle se pueden editar. Mascotas de Cafecito sin procesar.
- v101: Cafecito: mascotas con su arte original (sin procesar). Cruzar la calle: personajes tomados de la imagen de Mefi (conejita, cerdito, pollito, hámster, tigre, elefante, ranita, perrito, osito).
- v100: Cafecito: los personajes grandes (como el cerdito) se ajustan al tamaño de los demás.
- v99: Cafecito: solo salen Gochi, Yaki, Shey, Ale y los que agregaste (los ocultos no); personajes más nítidos; comidas saladas redibujadas. Cruzar la calle: animalitos nuevos (conejita, cerdito, pollito, hámster, tigre, elefante, ranita, perrito, osito, caracol, ratoncito, vaquita).
- v98: Cafecito: salen todos los personajes de la app (incluye los que se agreguen), pestañas Dulces/Comidas nuevas y la receta ya no estorba.
- v97: botón "Buscar actualización" en Ajustes (limpia el caché y recarga) y muestra la versión instalada.
- v96: Cafecito: pestaña de comidas saladas (hot dog, bolón, hamburguesa, arroz con menestra, encebollado) con 10 ingredientes nuevos.
- v95: Cafecito: pantalla nítida, personajes con contorno, cocina con ventana y lucecitas, bote de basura, 3 recetas nuevas y 6 niveles.
- v94: Negocio (admin) conectado con el panel web: ve clientes, suscripciones, pagos y gastos, y lo que anota en la app se guarda tambien en el panel.
- v93: Negocio muestra el vínculo activo y permite cambiarlo desde el inicio.
- v92: panel de Negocio más profesional (fondo liso, tarjetas planas, pestañas subrayadas) y las ventas traídas ya no salen como producto.
- v91: Negocio se adapta a cada tipo (servicios, suscripciones, comida...): pedidos, inventario y renovaciones se activan según lo que necesite.
- v90: Negocio rediseñado estilo panel profesional (paleta rosa/celeste): KPIs, gráfica de ventas y gastos, atención, ranking, estado de resultados, clientas con renovación.
- v89: Vincular Negocio: ingresos y gastos se eligen por separado (solo categorías), sin cuentas.
- v88: Negocio: aviso visible para vincular Meffy Store, opción "Todo el historial", avisa cuántos movimientos trajo.
- v87: barra de abajo 3 + Anotar al centro + 3 (Negocio visible para todas; sin acceso se puede pedir).
- v86: Negocio estilo app de negocios: panel con ventas y gráfica, punto de venta con fotos, pedidos, comprobante para compartir.
- v85: Negocio, Sobres, Planes y Me deben/Debo rediseñados con el estilo nativo (tarjetas, barras, chips); iconos nuevos más suaves.
- v84: Negocio se vincula con tu plata personal (categorías/cuentas -> ventas y gastos del negocio).
- v83: Bolsillito Negocio (activable por la admin): pestaña abajo, ventas, productos y stock, clientas con fiados, gastos, ganancia real, sueldo al personal.
- v82: se quita el chat con IA (queda guardado en fuente/ia.js y la función mascota-ia por si se retoma).
- v80: Vision boards v2: fotos pixel de ejemplo, papeles rasgados, blondas, dibujitos, letra a mano, medalla, plantillas llenas.
- v79: Vision boards (collage con fotos, marcos, letras recortadas, cintas, stickers, fondos, plantillas, guardar imagen), Planes y Me deben/Debo rediseñados, cuentas entre amigas abren su grupo.
- v78: carga más rápida (código desde el celular, fuentes sin bloquear), sobres en cajón con más detalle, icono nuevo, Páginas compartidas fuera de Más.
- v77: Planes (deudas, viajes/eventos, deseos), gastos hormiga en Movimientos y Foto del mes.
- v76: Sobres de presupuesto (sobrecitos pixel por categoría, pasar plata entre sobres).
  - **v75 – Puestito más lleno + botones redondos**: bajo la escena del puestito hay una vitrina de madera con todo lo que vende (tocas y compras); los botones al visitar (Corazón, Carta, Su cajita, Puestito) son círculos con relieve.
  - **v74 – Mi puestito en "Más cositas" + tablero de misiones**: el acceso a tu puestito vive en Cuidar → Más cositas; las misiones del día ahora son un tablero de pixel art (letrero de madera, estrellas de progreso, racha, filas con iconos).
  - **v73 – Botones de visita**: Corazón, Carta, Su cajita y Puestito con iconos en círculo y colores; se quita "Jugar juntas". El texto amigas/amigos/amistades se adapta al instante (sin parpadeo entre una forma y otra).
  - **v72 – Puestitos como en el pueblito**: se quita el "Mercadito" del menú. El puestito de tu amistad se ve al visitar su cuarto (botón "Puestito de …") y el tuyo desde Mi cuarto. Escena dibujada en pixel art (toldo, mostrador, cajitas, tu mascota atendiendo), paneles de madera/crema en pixel art y cajitas de 10 huecos. Columna `pet` en `market_stalls`.
  - **v71 – Mercadito abre directo**: corregido el aviso falso de "necesita internet" (la app usa modo `supa`); portada con puestito y estrellitas, pestañas de madera, carga las amistades antes de mostrar.
  - **v70 – Mercadito** (`mercadito.js`): puestitos entre amistades con toldo y 3 cajitas de 10 huecos; pones muebles y ropita (también tus creaciones del Estudio) con precio en estrellitas, las amistades los compran y tú recoges las ventas. Tablas `market_stalls`, `market_sales` y función `market_buy` (compra atómica, solo entre amistades).
  - **v69 – Sin emojis + Estudio más trabajado**: el cuarto (burbujas, muebles que reaccionan, visitas, mariposas) ahora usa pixel art en vez de emojis; plantillas para empezar en el Estudio (corazón, estrella, nube, flor, maceta, puff, lámpara, mesita, moño, gorrito, corona, lentes), portada y botones con pixel art.
  - **v68 – Estudio de diseño** (`estudio.js`, solo Meffy+): editor de pixeles con paleta kawaii de 36 colores, espejo, contorno automático, aclarar/sombrear, cubeta y gotero. Crea muebles/objetos (cuarto), ropita y accesorios (mascotas) y pegatinas (Journal). Guardado en `settings.studio`; los muebles viajan con su dibujo (`sp`) para que las visitas los vean. Entrada en Más con etiqueta Plus y toggle en Personalizar.
  - **v67 – Cafecito kawaii** (`cocina.js`): minijuego de cocina en Juegos. Atiendes a mascotas con hotcakes, té de burbujas, helado, cupcakes…; plancha con punto de cocción, propinas, combos, 4 niveles que desbloquean recetas.

  - Lenguaje neutro (amistades, personas), menú Más en grupos con descripción y con Juegos/Jardín/Tablero/Páginas compartidas, **Carreritas** con pista en relieve, sombras y profundidad, **Tiendita** con vitrina (saldo, destacado del día, lista de deseos con corazón, atajos; módulo `tienda2.js`). Caché `bolsillito-v47`.

  - **Amigos** (Más → Amigas): solicitudes de amistad (RPC `send_friend_request` / `respond_friend_request`, tabla `friend_requests`), buscar por código con vista previa, última vez en línea con día y hora (`rooms.last_seen`, se puede ocultar), actividad de amigas y explicación de todo lo que se puede hacer juntas. Aviso push de solicitudes (edge `recordatorio`, sección 5). Admin: hora real de última entrada (`profiles.last_seen`), avisos a una o todas (`admin_avisos`) y premio a las 3 más activas. Mascota: dormida ya no pierde felicidad. Jardín: el riego de hoy no se deshace sin querer. Caché `bolsillito-v46`.

- **28-oct-2026 (22h)**
  - Carreritas: cada corredora lleva **su ropita** (la tuya de `rincon.equip`; la de tus amigas y Meffy desde `rooms.body.equip` de su mascota activa), dibujada con `A.accPlace` igual que en el cuarto (`dressedCanvas`). Podio con las mascotas paradas encima (sin flotar) y su nombre abajo. Botones **SALTAR** y **TURBO** nuevos en estilo pixel (el turbo muestra 7 cuadritos que se llenan con estrellitas) y se esconden al terminar. Caché `bolsillito-v45`.

- **28-oct-2026 (cerca de medianoche)**
  - **Carreritas mejoradas**: las rivales corren de verdad (aceleran y se cansan, pero llegan justo en su tiempo), cambian de carril para esquivar y se ven con su nombre; posición en vivo (1.º/4) con avisos de "¡Pasaste a…!" y "…te pasó". Botón **Saltar** (o deslizar hacia arriba / tocar tu mascota) para brincar conos, charcos y cajas; **rampas** que te hacen volar; barra de **Turbo** que se llena con 7 estrellitas; racha de estrellitas que te acelera. Tres tramos con paisaje propio (Pradera, Playa, Dulcelandia), arcos de salida y meta, semáforo de salida, polvito, líneas de velocidad, sacudón al chocar (pierdes 2 estrellitas), confeti y **podio** al terminar. Premio extra por racha (+1 con 6, +2 con 9). Caché `bolsillito-v44`.

- **28-oct-2026 (más noche)**
  - **Regalar estrellitas desde el panel** fallaba porque la tabla `gifts` solo acepta hasta 10 estrellitas por fila (restricciones `gifts_check` y `gifts_qty_check`) y no acepta el tipo `thanks`. Cambiar esas restricciones fue cancelado, así que ahora la app manda paquetitos de 10 que se abren juntos en la cajita, y los "gracias" viajan como `kind: 'tpl'` con `payload.thanks`.
  - **Tiendita → Edición limitada** compacta: una tarjetita con las cosas en una fila que se desliza; **Ver todo** la abre grande y **Achicar** la vuelve a cerrar.
  - **Cajitas sorpresa, ahora como estantería** (28-oct, tarde-noche): la admin dibuja o sube **solo la portada** (14×16) y la app arma la caja con tapa, costado y contorno (`composeBox`, sprite `cbxb_<id>`), con color de caja y **rareza de la cajita** (`bcolor`, `brare`). En la Tiendita van en una estantería de madera: arriba las súper raras, al medio las raras y abajo las comunes, cada estante de la más barata a la más cara. Caché `bolsillito-v43`.
  - **Cajitas sorpresa** (`fuente/cajitas.js`): Panel → Agregar cosas nuevas → **Cajita sorpresa**. Dibujo propio o uno listo (Ropa, Personajes, Muebles y juguetes, Cuadros, Misterio), precio y sorpresitas (ropa, muebles, mascotas, comida o estrellitas) con rareza Común/Raro/Súper raro y su porcentaje. En la Tiendita se ve qué puede traer cada una; al abrirla se sacude, se abre y muestra el premio. Si sale ropa o mascota repetida, devuelve el 40 % del precio. Se guarda en `catalog.boxes` (`cbx_<id>`). Caché `bolsillito-v42`.

- **28-oct-2026 (noche)**
  - **Que nada se pierda** (`publicado/offline.js`): cada celular recuerda la última versión de la nube de cada documento (`base:`). Antes de subir revisa que nadie la haya cambiado; si otro celular la cambió, no la pisa: espera a que no estés escribiendo, recarga y **junta los cambios de los dos** (gastos por `id`, ajustes campo por campo; si el mismo dato cambió en los dos, gana el celular que sube). Al volver a la app trae lo nuevo de la nube. Si falla la subida, se reintenta sola; si el celular se queda sin espacio, avisa. Después de recargar vuelve a la pantalla donde estabas.
  - **Más**: buscador ("Buscar en Bolsillito…") que encuentra todas las secciones y acciones por nombre o por palabras (por ejemplo "luces" → Mi cuarto, "ahorro viaje" → Metas), y un aviso de si todo está guardado en la nube o cuántos cambios esperan internet, con botón **Subir ahora** (`fuente/extras.js`).
  - **Bienvenida con Ale** para usuarias nuevas (3 pantallitas, pide el nombre) y la tarjeta **Primeros pasitos** en Inicio: anotar el primer gasto, elegir mascota, decorar el cuarto, primera lista de compras, activar avisos, agregar una amiga y borrar los ejemplos (+3 estrellitas cada uno y +10 al terminar). Se vuelve a abrir buscando "Primeros pasitos".
  - **Avisos de amigas**: notificación al celular cuando te dejan algo en la cajita y cuando te dan las gracias (la función `recordatorio` revisa la tabla `gifts` cada minuto y marca `payload.avisado`). Al tocar el aviso se abre la cajita. Al abrir un regalo hay **Dar las gracias** con mensajito; los gracias salen en Visitas.
  - **Cajita**: al regalar estrellitas cada botón dice por qué no se puede (te faltan estrellitas o pasa el límite de 10 al día). La dueña no tiene límite y tiene botones de 20 y 50.
  - **Panel → Usuarias → Regalar estrellitas**: a ti se suman al instante; a otra usuaria le llegan a su cajita como regalo de Meffy, con aviso.
  - **Juego nuevo Carreritas** (`fuente/carrera.js`): 600 m en 3 carriles esquivando conos, charcos y cajas, con turbo y estrellitas. Las rivales son tus amigas agregadas y Meffy con su mejor tiempo de la semana (se publica en `rooms.body.race`; `ownerUid` en la configuración identifica a Meffy). Premio: 1 estrellita por cada 3 atrapadas + 10/6/4/2 por el lugar, hasta 60 al día aparte de los otros juegos. Tabla de la semana en Juegos. Caché `bolsillito-v41`.

- **28-oct-2026**
  - **Regalos de amigas**: si el regalo era algo nuevo que la admin agregó en el panel (por ejemplo un mueble `cf_…`), el celular de la amiga usaba la lista vieja guardada y le salía el código raro y no le llegaba. Ahora la configuración nueva se aplica en vivo apenas llega (`Store.refreshConfig` en `offline.js` → `App.reloadConfig`), también al volver a la app; al abrir la cajita, si no conoce el regalo, primero trae la lista nueva. El mueble se guarda igual aunque todavía no esté, y nunca se muestra el código (sale "Un mueble nuevo"). Se reactivó en la cajita el regalo #14 (Usagi Panzón Dorado) que no había llegado.
  - **Compras**: cabecera con banner de la **Tiendita** (toldo a rayas y estantes) y Ale, el pudín, empujando su carrito, como el banner de Inicio (se puede cambiar con el botón del banner). Pestañas con dibujitos, resumen en tres cuadritos (semana, mes, lo que falta en tus listas) y tarjetas de listas con su color.
  - **Cuarto**: los muebles y la oscuridad de la noche ya no se pasan por encima de Cuidar / Cuarto / Jugar al bajar (`isolation` en `.room`).
  - **Luces**: los muebles del panel en la categoría Luces alumbran de noche, y en el panel → Muebles hay **"Hace algo especial"**: alumbra de noche (se toca en la vista del cuarto de dónde sale la luz y se elige el tamaño), es ventana, o nada. Cada lámpara prendida aclara un poco el cuarto.
  - **Ventanas**: un mueble marcado como ventana muestra el paisaje de día, atardecer o noche con estrellas (y la lluvia del clima real). Se elige el color del vidrio para que se vuelva transparente, o se deja el vidrio vacío al dibujar. Caché `bolsillito-v40`.

- **26-oct-2026 (más noche)**
  - Tiendita → Probador: botón **Acomodar la ropa** para todas las usuarias. Se elige la prenda puesta, se arrastra con el dedo sobre la mascota o se mueve con flechitas, y se agranda/achica (40 %–250 %). "Como venía" la deja como la puso la admin.
  - Se guarda por mascota y por prenda en `rincon.equip[mascota].fit` y se ve igual en el cuarto, Cuidar, visitas de amigas y ropa de temporada (`App.accPlace` en `fuente/app.js`). Caché `bolsillito-v38`.
  - El ícono de **Colección** (y de Regalo del día, Crecer, Elegir mascota y las demás pantallas que se abren desde la mascota) ahora se puede cambiar: tocar el ícono junto al título. Los cuadritos de "Más cositas" usan ese ícono si se cambió. Caché `bolsillito-v39`.

- **26-oct-2026 (noche)**
  - Panel → Agregar cosas nuevas: en Mascotas, Muebles, Ropa, Comida, Paredes y Pisos sale **"… que ya vienen en la app"** con botones **Quitar**, **Reemplazar** y **Volver a poner** (por ejemplo Maca, Dony, Gela y Cupi).
  - Quitar: ya no sale en tiendas, adopción ni regalos; quien ya lo tenía lo conserva. Reemplazar: se dibuja o sube el nuevo, el viejo se quita y a quien lo tenía le llega el nuevo (mascota con su cuidado y nivel, ropa puesta, muebles del cuarto, comida de la despensa, pared/piso). Se guarda en la configuración (`catalog.gone` y `catalog.swap`).

- **26-oct-2026**
  - **Compras** nueva (Más → Tu dinero → Compras, en `fuente/compras.js`): varias listas (súper, mercado, farmacia, casa, otra) con presupuesto, plantillas y listas que se repiten cada semana o mes.
  - Cada cosa con cantidad, unidad (und, kg, g, lb, litro, ml, paquete, docena) y precio; subtotal y total en vivo (en el carrito / falta / total). Entiende lo que se escribe o dicta: "2 kg de tomate a $1.20", "leche x3", "media docena de huevos".
  - Se ordena por pasillo con íconos pixel (frutas, verduras, carnes, lácteos, panadería, despensa, bebidas, snacks, limpieza, aseo, farmacia, mascotas). Tachado animado, casilla pixel y la mascota empujando el carrito según lo que vas marcando.
  - Dictar con la voz, pegar una lista de WhatsApp, mandarla por WhatsApp y **lista compartida** con amigas de Visitas (tabla `shared_lists` en Supabase, con cambios en vivo; sin internet se guarda y sube después).
  - **Cerrar compra**: se vuelve un gasto en la cuenta elegida (el saldo se ajusta solo), guarda tienda y precios, actualiza "En casa", +5 estrellitas si cumplió el presupuesto y la primera vez regala el mueble **Carrito de súper** (también está en la tienda del cuarto).
  - **En casa**: lo que hay en casa (hay / queda poco / se acabó) y pasar lo que falta a una lista.
  - **Precios**: último precio de cada cosa, si subió o bajó, historial y en qué tienda sale más barato.
  - **Resumen**: total de la semana y del mes, promedio semanal, proyección del mes, presupuesto mensual de compras, gráfico de 8 semanas, en qué se va y dónde compraste.

- **25-oct-2026**
  - Tablero de sueños: se quitaron las frases "Este es mi año" y "Me lo merezco" (también para quien ya las tenía) y la estrellita, el brillo y el corazón de adorno. Ahora solo muestra las fotos y lo que pone la usuaria.
  - **Recordatorios** nuevos (Más → Recordatorios, en `fuente/recordatorios.js`): pago de tarjeta, suscripciones, servicios, cobrar, cumples, salud y "otra cosita". Cada uno con hora, monto y notita opcionales, repetición (una vez, diario, semanal, mensual, anual) y aviso el mismo día, 1, 3 o 7 días antes. Sugiere avisos para las tarjetas con día de pago y las suscripciones que encuentra.
  - Los recordatorios llegan como **notificación** del celular (con el tono de notificaciones del teléfono, vibran y se quedan hasta tocarlas); al tocarla se abre Recordatorios. Con la app abierta sale además un aviso chiquito. Sin sonidos propios ni cuadro grande de alarma (a pedido de la dueña); el relojito queda solo de decoración junto a la mascota.
  - Al abrir la app, si el celular tiene permiso de avisos, se vuelve a registrar como activo en `push_subs` (antes, apagar el aviso diario en la versión vieja dejaba el celular sin avisos). pg_cron revisa cada minuto.
  - **Tablero de sueños → Decorar con stickers** (`fuente/tablero.js`): stickers pixel, mascotas especiales, regalos de amigas, cintas washi (las de la Tiendita si las compró) y stickers propios que sube la usuaria (quedan guardados en "Los míos"). Se mueven con el dedo, se agrandan/giran con dos dedos o con los botones, se duplican, se traen al frente y se quitan.
  - Despensa: al comprar comida ya no se vuelve a abrir la hoja (no salta arriba); se actualiza el contador, las estrellitas y la despensa de atrás al instante.
  - Más rápido: los personajes ahora se muestran con una referencia corta (blob:) en vez de meter la imagen entera en cada pantalla, así el celular no las vuelve a decodificar al refrescar.
  - Servidor: tabla `reminders` en Supabase, columna `push_subs.daily` (el aviso para anotar ahora es aparte de los avisos del celular) y pg_cron cada minuto.

- **24-oct-2026**
  - Personajes nuevos en toda la app: Ale (pudín), Gochi, Shey, Yaki (rollito de canela) y el chanchito de ahorro (también en el juego de atrapar monedas). Están en `fuente/personajes.js`: son las imágenes originales tal cual (360 px, sin redibujar), y `Pix.sprite` las entrega con el tamaño de un dibujo de 20x20. Los colores especiales (fresa, menta, noche, chocolate) se tiñen solos. La ropa se reacomodó a los dibujos nuevos.
  - Ícono nuevo de la app con la nueva Ale (web y Android). El ícono del APK cambia cuando se vuelve a generar el APK.
  - Editor pixel del panel (mascotas, muebles, ropa, etc.): botón **Pantalla grande** junto al dibujo. Abre solo el cuadro de dibujo ocupando toda la pantalla, con las herramientas en una fila arriba, la vista previa en pequeño y los colores abajo. Se acerca con dos dedos (pellizco), con los botones − / + o la rueda del mouse; se mueve con dos dedos o con la herramienta Mover. "Ver todo" vuelve al tamaño completo y "Listo" regresa al formulario.
  - Los textos de la mascota de Inicio ahora usan el nombre y el dibujito de la mascota que tenga cada usuaria (Ale, Pandy o la que elija): el consejo "Soy … y cuido tu dinerito", el cierre del día (título, tarjeta, frase de la noche y aviso) y los textos de recompensas. En el panel, las **Frases de la noche** aceptan `{nombre}` (y "Ale" también se cambia solo).
  - Cruzar la calle tiene sonido de ambiente propio por escenario (pajaritos, tráfico y bocinas, olas y gaviotas, viento y campanitas, cajita musical) y sonidos cercanos: el carro que pasa a tu lado, el río y el tren. Va bajito y se apaga si la usuaria quitó los sonidos.
  - Juego nuevo **Cruzar la calle** (estilo Crossy Road), en `fuente/calle.js`: calles con carros, ríos con troncos y nenúfares, vías de tren con aviso, y 5 escenarios que cambian cada 34 pasos (Pradera, Ciudad pastel, Playa, Bosque nevado, Dulcelandia). Lo que se atrapa son estrellitas para la tienda. Si te quedas quieta, la nubecita te alcanza.
  - Personajes del juego: Pandy de inicio, selector dentro del juego y máquina gacha (30 estrellitas; los repetidos devuelven 10). Trae 6 personajes pixel propios (Pollito, Ranita, Gatito, Pingüino, Conejita, Unicornio) y la admin agrega más en el panel → Agregar cosas nuevas → **Personaje** (máquina gacha con rareza, con estrellitas o gratis).
  - La música de "Atrapar comidita (despensa)" en el panel se reemplazó por la de Cruzar la calle.
  - Tarjetas de la sección Juegos más delgadas: portada, nombre en una línea, récord en insignia y botón Jugar pixelado.
  - Vercel ahora publica desde la carpeta `bolsillito/publicado` (rootDirectory del proyecto); antes una subida desde git publicó la carpeta equivocada y salía "page doesn't exist".
  - Juego de saltar: siempre hay una plataforma alcanzable. Las que se rompen ahora son trampas extra (no reemplazan a la plataforma que te deja seguir) y el hueco máximo entre plataformas útiles quedó por debajo de lo que sube un salto.
  - Música para los juegos: en el panel de admin (Música de los juegos) se sube una canción por juego, con volumen y prendido/apagado. Se guarda en Supabase Storage, bucket `music` (solo la admin puede subir).
  - Sonidos en Cuidar (burbujas al bañar, luz al dormir y despertar, mimos, "ñam ñam" al comer), en los minijuegos y en el cuarto.
  - Cada mascota tiene su propia vocecita al tocarla en el cuarto (las nuevas del panel reciben una sacada de su nombre).
  - Corazones nuevos, más bonitos y animados, al mimar y tocar a la mascota.
  - La mascota bebé ya no se encoge al terminar un mimo.
  - El fondo de Cuidar es aparte de la Sala: se decora solo desde Cuidar (botón Decorar) y la Sala solo desde Cuarto. Los muebles quedan detrás de los textos.

- **22-oct-2026**
  - Ahora abre sin internet aunque el celular diga que está conectado.
  - Ya no pide iniciar sesión cuando falla la red.
  - Al editar una cuenta se escribe el **Saldo de hoy** y la app ajusta el cálculo sola, como Money+.

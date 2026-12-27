# La granada incompleta · Mesa de juego

Aplicación web instalable (PWA) para dirigir la campaña. Funciona en móvil, tableta y ordenador.

## Publicarla en GitHub Pages

1. Crea un repositorio nuevo en GitHub.
2. Descomprime el ZIP y sube **todo su contenido** a la raíz del repositorio. En un ordenador: *Add file → Upload files* y arrastra las carpetas y los archivos. La web de GitHub admite 100 archivos por envío y la carpeta `voz` tiene más: súbela en dos veces, o usa GitHub Desktop, que no tiene ese límite.
3. En el repositorio, abre *Settings → Pages*. En *Source* elige *Deploy from a branch*, rama `main`, carpeta `/ (root)`, y guarda.
4. En unos minutos tendrás la dirección `https://TU-USUARIO.github.io/TU-REPOSITORIO/`.

Con una cuenta gratuita, GitHub Pages necesita que el repositorio sea público. Por eso el contenido del director va cifrado en `datos/director.enc`. Los manuales con secretos también van cifrados, en `manuales/`. **No subas** aparte el Libro del director, las Ayudas para la mesa ni el Módulo para IA sin cifrar.

## Instalarla

La aplicación pregunta una vez a quien no la tiene instalada. Si responde *Ahora no*, espera dos semanas. El botón *Instalar* sigue en la portada y en la ficha del jugador.

- **Android y ordenador (Chrome, Edge):** *Instalar* abre la ventana del sistema.
- **iPhone, iPad y Safari en Mac:** el sistema no deja instalar con un botón. La aplicación muestra los pasos.
- En la pantalla de la mesa no pregunta.

Tras la primera visita se abre sin conexión. La portada recuerda la última mesa en la que entraste.

## En la televisión

- Abre la dirección de la aplicación en el navegador de la tele, sin nada detrás, y escribe el código de la sala. Está en *Sala*, en el dispositivo del director. La próxima vez lo recuerda.
- Pulsa OK en el botón rojo para tener pantalla completa y sonido.
- Las teles usan una versión ligera, sin dados 3D: muestra el resultado de la tirada. Se elige sola.
- Comprobada con los motores Chromium 78, 79 y 88. En teles anteriores a 2020 puede no funcionar.
- Si la tele no puede reproducir la voz, suena en el dispositivo del director y te avisa. También puedes elegirlo tú en *Escena → La voz suena en*.
- La aplicación mantiene en marcha un vídeo casi invisible para que la tele no ponga el salvapantallas.
- Mientras conecta, la tele dice en qué paso está. La primera vez puede tardar hasta medio minuto.
- Al pie de la portada, *Conexión directa: no* significa que esa tele no puede unirse. Conecta un ordenador por HDMI o duplica en ella la pantalla del móvil.

## Compartir y manuales

- **Compartir** está en la portada, en *Sala* y en la ficha del jugador. Si el dispositivo no tiene menú de compartir, enseña un código QR y el enlace.
- **Manuales del director:** en *Libro*, arriba. Se descifran en tu dispositivo. El PDF descargado ya no está cifrado: guárdalo donde no lo vean los jugadores.
- **Cuaderno de jugadores:** en la portada y en *Reglas*. No tiene secretos.
- Las descargas necesitan conexión.

## Prólogo y tablas

- *La última venta* es una aventura de una sesión. Está en *Escena → Prólogo*, con sus plazos, reparto, plano y narración.
- En *Ahora → Improvisar* hay catorce tablas de un dado de diez.
- Cada ficha del reparto tiene *Su voz*: frases grabadas que puedes oír o decir en la mesa.
- Si ya tenías una partida, Iván y Noa aparecen apartados en *Reparto*. *Dejar solo los elegidos* aparta a los personajes que nadie lleva.

## Jugar con una IA que dirige

No hace falta clave ni director. El dispositivo del jugador hace de mesa.

1. En la portada, elige *Jugar con una IA* y después tu personaje.
2. Abre una conversación en ChatGPT, Claude u otra IA que admita archivos. Adjunta `Modulo_para_IA.md`, versión 4.1 o posterior, y envía el texto de *Copiar mensaje de arranque*. No leas el módulo: cuenta toda la historia. Quien tenga la clave puede descargarlo en *Dirigir*.
3. La IA termina sus respuestas con una línea como `[[CODIGO-0000; RELOJ 22:10]]`. Copia la respuesta entera y pulsa *Pegar respuesta* en la pestaña *IA*. También puedes escribir un código a mano.
4. Aparece lo que toca: la escena con su voz, un retrato, un plano, un papel o los dados. Si hay varias cosas, las siguientes esperan en el botón *Ver ahora*.
5. Escribe qué haces y pulsa *Copiar para la IA*. Lleva también tus tiradas, la hora y tu ficha.

La tele y otros móviles entran con el código de la sala, que está al final de la pestaña *IA*. La partida se guarda en el dispositivo que la abrió y no se copia en los demás.

Las piezas van en `datos/codigos.json`, cada una cifrada con su propio código. Sirve para no ver nada por accidente. Quien se empeñe en forzar los códigos con un programa puede conseguirlo.

La aplicación no se conecta con la IA. Todo pasa por copiar y pegar.

## Primera sesión

1. Abre la dirección, pulsa **Dirigir** y escribe la clave del director.
2. Ve a **Sala**. Abre el enlace *Pantalla* en la televisión o el proyector.
3. Cada jugador escanea el código *Jugadores* y elige personaje.
4. Vuelve a **Escena** y pulsa *Narrar la escena*.

Mantén abierta la ventana del director: es la que conecta a los demás.

## Narración y códice

- **Narrar la escena** muestra el texto y lo lee. Suena en la pantalla si hay una conectada; si no, en el dispositivo del director. Se puede fijar en *Puesta en situación*.
- La pantalla necesita un toque al abrirse para poder sonar. Es una norma de los navegadores.
- El **Códice** crece solo: unas entradas se abren al narrar una escena y otras al marcarla como jugada. También se dan o retiran a mano.
- Las voces se descargan al usarlas. Para jugar sin conexión, pulsa antes *Códice → Guardar las voces sin conexión*.

## Ahora, plazos y diario

- **Ahora** (`A`) reúne lo que hace falta en cada momento: escena, pistas, tiradas, personajes, próximos plazos y a dónde pueden ir.
- **Plazos:** al adelantar el reloj, avisa de lo que vence. Nada ocurre solo: tú eliges *Ha ocurrido* o *Lo han evitado*. Cada plazo muestra su señal previa y cómo se evita.
- **Escenas:** en la tira de escenas se atenúan las que ya han caducado. Puedes jugarlas igual.
- **Noche siguiente** salta al anochecer y puede tirar el control de Enardecimiento de cada personaje al despertar.
- **Sesiones:** *Empezar la sesión* devuelve la Fuerza de Voluntad superficial desde la segunda. *Cerrar la sesión* propone un resumen, suma experiencia y avisa del Remordimiento.
- **Diario:** apunta solo escenas, pistas, plazos, papeles, críticos, fallos bestiales, daño agravado, Ansia 5 y Máculas. Las tiradas secretas no entran. El ojo decide qué pasa al resumen de los jugadores.
- **Anteriormente:** el resumen se lee en la mesa con la voz del dispositivo del director, que necesita tener instalada una voz en español. Los jugadores lo encuentran en *Papeles*.
- **Copiar para la IA** incluye los secretos. No pegues ese texto donde lo vean los jugadores.

## Mensajes, votaciones, ambiente y niebla

- **Jugadores** (`M`) reúne los mensajes privados y las votaciones.
- **Mensajes privados:** van al móvil de quien lleva ese personaje, con un papel adjunto si quieres. El jugador los lee y contesta en *Papeles*. No salen en la pantalla ni en los demás móviles. Si alguien elige el personaje de otro, verá sus mensajes.
- **Votaciones:** de dos a ocho opciones. Se puede cambiar el voto hasta que cierres. En las secretas, los jugadores no ven quién votó qué, pero tú sí.
- **Ambiente por escena:** cada escena trae una mezcla, que empieza al narrarla. En *Escena → Ambiente* puedes guardar la tuya, elegir una pista de tu música o desactivar el cambio automático.
- **Niebla:** en *Mapa*, elige un plano o un mapa tuyo y pulsa *Cubrir con niebla*. *Descubrir* y *Tapar* pintan sobre él. Lo tapado se borra de la imagen que reciben los jugadores, y los PNJ que estén ahí tampoco se envían.
- Con *Los personajes descubren al moverse*, cada ficha abre un círculo a su alrededor. Atraviesa paredes: úsalo donde no importe.

## Copias, relevo y deshacer

- **Deshacer:** botón en el panel lateral o `Ctrl+Z`. Recupera los últimos 30 cambios de fichas, reloj, pistas, votos, mapa y notas. `Ctrl+Mayús+Z` rehace. En pantallas estrechas aparece al hacer cada cambio, y también en *Estado*. Se vacía al cerrar la aplicación.
- **Copias en tu dispositivo:** una cada cinco minutos si hay cambios. Guarda las 30 últimas. Están en *Estado → Copias en este dispositivo*.
- **Copias en los demás:** cada móvil y cada pantalla de la sala guarda la última partida, cifrada. No pueden leerla.
- **Director de reserva:** abre su enlace, en *Sala*, en otro dispositivo y pon la clave. Deja la ventana abierta. Si el principal falla, pulsa *Tomar el mando*.
- **Si se borra tu navegador:** entra en *Dirigir*, elige *Recuperar la mía* y escribe el código de la sala. Pide a los jugadores que abran su enlace.
- Solo dirige una ventana. Si aparece otra con un mando más reciente, la antigua deja de cambiar la partida.
- Las copias no incluyen la música que hayas cargado. Las de los demás dispositivos dejan fuera tus mapas propios si la partida pesa más de 3 MB. *Exportar partida* sí guarda los mapas.

## Actualizar desde una versión anterior

Sube todo el contenido del ZIP encima del anterior. La partida y los enlaces siguen valiendo. Tendrás que escribir la clave una vez en cada dispositivo. Si la habías cambiado, el ZIP trae otra vez la original: entra con ella y repite el cambio. Actualiza todos los dispositivos antes de jugar.

## Atajos del director

`A` abre Ahora, `M` abre Jugadores, `Ctrl+Z` deshace, `N` narra la escena, `1`–`9` y `0` cambian de sección, `D` abre los dados, `B` deja la pantalla en negro, `Esc` cierra.

## Cambiar la clave

*Estado → Cambiar la clave del director* descarga un `director.enc` nuevo. Sustituye con él el de la carpeta `datos`.

## Qué se guarda y dónde

- La partida y la música quedan en el navegador del director. Exporta la partida de vez en cuando desde *Estado*.
- Los dispositivos se conectan directamente entre sí. Para encontrarse usan el servidor público de PeerJS, que no recibe el contenido de la partida. En *Sala → Opciones de conexión* puedes indicar uno propio.
- Quien tenga el código de la sala puede entrar. Puedes cambiarlo en ese mismo menú.
- Si una red bloquea las conexiones directas, usa *Abrir ventana* en el ordenador del director y lleva esa ventana a la televisión.

## Dados

El valor sale de un generador criptográfico. La simulación física decide cómo rueda y cae cada dado, y el número se rotula en la cara superior. Así todas las pantallas muestran el mismo resultado.

## Modificar el código

`npm install` y `npm run construir`. El código TypeScript está en `fuente/`.

## Créditos

- **Retratos y cuadro de las cuevas:** pinturas de acceso abierto de la National Gallery of Art, Washington. La lista completa, con enlaces, está en *Créditos*, en la portada.
- **Mapas:** © colaboradores de OpenStreetMap, ODbL, modificados. Conserva esta atribución.
- **Fotografías:** Unsplash, viradas de color.
- **Iconos:** game-icons.net, CC BY 3.0.
- **Tipografías:** Fontsource, licencia OFL. Special Elite, licencia Apache 2.0.
- **Voces:** generadas con Piper. Narración: voz es_ES «davefx», datos CC0. Códice: voz es_ES «sharvard», datos CC BY 3.0, Universidad de Edimburgo. Ambas se entrenaron a partir de la voz inglesa «lessac», cuyos datos tienen condiciones propias: revísalas si algún día quieres un uso comercial.
- **Programas:** three.js, cannon-es, PeerJS y qrcode-generator, licencia MIT.

Material de aficionados no oficial. *Vampiro: La Mascarada* pertenece a sus titulares. Hace falta el libro básico.

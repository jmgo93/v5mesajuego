# La granada incompleta · Mesa de juego

Aplicación web instalable (PWA) para dirigir la campaña. Funciona en móvil, tableta y ordenador.

## Publicarla en GitHub Pages

1. Crea un repositorio nuevo en GitHub.
2. Descomprime el ZIP y sube **todo su contenido** a la raíz del repositorio. En un ordenador: *Add file → Upload files* y arrastra las carpetas y los archivos.
3. En el repositorio, abre *Settings → Pages*. En *Source* elige *Deploy from a branch*, rama `main`, carpeta `/ (root)`, y guarda.
4. En unos minutos tendrás la dirección `https://TU-USUARIO.github.io/TU-REPOSITORIO/`.

Con una cuenta gratuita, GitHub Pages necesita que el repositorio sea público. Por eso el contenido del director va cifrado en `datos/director.enc`. **No subas** el Libro del director, las Ayudas para la mesa ni el Módulo para IA: contienen secretos.

## Instalarla

- **Android y ordenador (Chrome, Edge):** botón *Instalar* de la portada o del navegador.
- **iPhone y iPad (Safari):** Compartir → *Añadir a pantalla de inicio*.

Tras la primera visita se abre sin conexión.

## Primera sesión

1. Abre la dirección, pulsa **Dirigir** y escribe la clave del director.
2. Ve a **Sala**. Abre el enlace *Pantalla* en la televisión o el proyector.
3. Cada jugador escanea el código *Jugadores* y elige personaje.
4. Vuelve a **Escena** y pulsa *Mostrar apertura*.

Mantén abierta la ventana del director: es la que conecta a los demás.

## Atajos del director

`1`–`9` y `0` cambian de sección, `D` abre los dados, `B` deja la pantalla en negro, `Esc` cierra.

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
- **Programas:** three.js, cannon-es, PeerJS y qrcode-generator, licencia MIT.

Material de aficionados no oficial. *Vampiro: La Mascarada* pertenece a sus titulares. Hace falta el libro básico.

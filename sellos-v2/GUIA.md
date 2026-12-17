# Sellos Argentimate · Guía de puesta en marcha

Sistema de tarjeta de sellos automático para argentimate.com.

## Cómo funciona

1. **Alguien compra en la web.** Empretienda manda el mail "Tienes una nueva orden #…" a argentiimate@gmail.com.
2. **El script de Gmail** (corre solo cada 10 minutos) lee ese mail y le pasa al sistema el número de orden, el método de pago, el estado y el total. También lee los mails "Pago aprobado" de Mercado Pago, que traen el nombre y el mail del comprador: el sistema los junta con la orden (mismo total, pocos minutos de diferencia) y **le suma el sello solo** al comprador, que recibe su tarjeta por mail sin hacer nada.
3. **El cliente entra a la página "Sumá tu sello"** (sellos-argentimate.netlify.app), pone solo su número de orden y su mail. El sistema comprueba que la orden exista, que no esté cancelada, que sea de los últimos 30 días y que nadie la haya registrado antes, y le suma el sello. Los sellos se juntan por mail. (Si algún día quieren más seguridad, en `lib/config.mjs` se puede volver a pedir el total con `pedirTotal: true`.)
   - **Mercado Pago (Finalizado):** el sello se suma al instante.
   - **Transferencia (Pendiente):** el sello queda "en camino". Lo confirman ustedes desde el panel, o se confirma solo a los 5 días si Empretienda no mandó el mail de orden cancelada. Si Empretienda la cancela, el sello se anula solo.
4. **Al cliente le llega un mail** con su tarjeta (lo manda el mismo script desde argentiimate@gmail.com), y puede agregarla a **Google Wallet**. La tarjeta se actualiza sola con cada sello, le llega una notificación y Google le avisa cuando pasa por Corrientes 988 o por Bv. Oroño 14 bis.
5. **Premios:** sello 4 = 10% OFF, sello 5 = 20% OFF. Al completar los 5 empieza una tarjeta nueva. Además, quien guarda la tarjeta en Google Wallet recibe una sola vez 5% OFF (cupón `WALLET5`, de un uso por cliente). Google le avisa al sistema cuando la guardan y el sistema lo confirma con Google antes de dar el premio.

Las ventas por WhatsApp se cargan en el panel (pestaña "+ Sello") con el mail o el WhatsApp del cliente (mejor el mail, así se junta con sus compras web). Desde ahí le pueden mandar la tarjeta por WhatsApp con un toque.

## Direcciones

| Qué | Dirección |
|---|---|
| Página para clientes | https://sellos-argentimate.netlify.app |
| Tarjeta de cada cliente | https://sellos-argentimate.netlify.app/tarjeta?t=… (llega por mail) |
| Panel (ustedes) | https://sellos-argentimate.netlify.app/panel |

## Puesta en marcha (una sola vez)

### 1. Conectar el sitio con GitHub (Netlify)
1. Entrá a https://app.netlify.com/projects/sellos-argentimate.
2. **Project configuration → Build & deploy → Link repository** (o "Connect to Git").
3. Elegí GitHub → el repo **ARGENTIMTAE/SELLOS-ARGENTIMATE**.
4. Configuración:
   - **Branch to deploy:** `sellos-v2`
   - **Base directory:** `sellos-v2`
   - El resto (build command, publish, functions) lo toma solo del archivo `netlify.toml`.
5. Deploy. Después de eso, cada cambio que se suba a esa rama se publica solo.

Las variables (clave del script, PIN del panel y códigos de cupón) ya están cargadas en Netlify.

### 2. Crear los cupones en Empretienda
En el panel de Empretienda → Cupones, creá:
- `SELLOS10`: 10% de descuento
- `SELLOS20`: 20% de descuento

Son códigos compartidos: cualquiera que tenga el código lo puede usar. Para controlarlo, en la pestaña "Premios" del panel ven quién lo ganó y lo marcan como usado. Si después prefieren otros códigos, se cambian en Netlify (variables `CUPON_10` y `CUPON_20`).

### 3. Instalar el script de Gmail
1. Con la cuenta **argentiimate@gmail.com**, entrá a https://script.google.com → **Nuevo proyecto**.
2. Ponele de nombre "Sellos Argentimate".
3. Borrá lo que hay y pegá todo el archivo **Codigo.gs** (el que tiene la clave ya completa).
4. Guardá (ícono del disquete).
5. Arriba, en el menú de funciones, elegí **instalar** → **Ejecutar**.
6. Google va a pedir permisos (leer Gmail, mandar mails, conectarse a internet): aceptá. Si aparece "Google no verificó esta app", tocá **Configuración avanzada → Ir a Sellos Argentimate**. Es tu propio script.
7. Listo: desde ahí corre solo cada 10 minutos.

Para comprobar que lee bien los mails: elegí la función **probarParser** → Ejecutar, y mirá el registro de ejecución.

### 4. Activar Google Wallet (Android y Samsung)
1. Con la cuenta de Argentimate, entrá a https://pay.google.com/business/console → **Google Wallet API** → crear la cuenta de emisor. Copiá el **Issuer ID** (un número largo).
2. Entrá a https://console.cloud.google.com:
   - Creá un proyecto ("sellos-argentimate").
   - Buscá **Google Wallet API** → Habilitar.
   - **IAM y administración → Cuentas de servicio → Crear**. No hace falta darle roles.
   - En la cuenta creada → **Claves → Agregar clave → JSON**. Se descarga un archivo.
3. Volvé a la consola de Wallet → **Usuarios** → invitá el mail de esa cuenta de servicio (termina en `iam.gserviceaccount.com`) como **Desarrollador**.
4. Entrá al panel → **Ajustes** → pegá el Issuer ID y el contenido del archivo JSON → **Guardar y activar**.

Mientras Google no apruebe la cuenta para publicar, la tarjeta solo se puede agregar desde las cuentas de prueba (las que figuran como usuarios en la consola de Wallet). Para que la use cualquier cliente, en la consola de Wallet tocá **Solicitar acceso de publicación**. Google lo revisa en unos días.

La notificación por cercanía la decide Google: aparece si el cliente tiene activadas las notificaciones de Wallet y la ubicación precisa siempre activa. El texto de esa notificación también lo pone Google.

### 5. Qué hacer con el sistema viejo
El sitio anterior (argentimatesellos.netlify.app) queda como está. Cuando arranquen con este en enero, pueden poner ahí un aviso con el link al nuevo, o borrarlo.

## Día a día

- **Pestaña "Por confirmar":** transferencias registradas por el cliente. Cuando ven la plata, tocan "Ya pagó" y al cliente le llega el aviso.
- **"+ Sello":** ventas por WhatsApp o en mano.
- **"Sin reclamar":** órdenes de la web que el cliente no registró. Se pueden asignar a mano buscando el cliente en Empretienda.
- **"Premios":** quién ganó un descuento y todavía no lo usó.
- **"Ajustes" → Descargar clientes:** toda la base en CSV para abrir en Excel.

Para que más clientes registren sus sellos, conviene poner el link o un QR de sellos-argentimate.netlify.app en el packaging, en el mensaje de WhatsApp de confirmación y en el pie de la tienda.

## Cambiar las reglas
Todo está en `lib/config.mjs`: cantidad de sellos, premios, días para confirmar solo y puntos de retiro (hasta 10). Después de cambiar los puntos, en el panel → Ajustes → "Actualizar puntos de retiro en Google".

Las imágenes de la tarjeta se generan con `python3 tools/generar_tarjetas.py` si cambian los premios.

## Pruebas
`npm test` prueba la lectura de los mails de Empretienda, los premios, las transferencias, las cancelaciones, la confirmación automática y Google Wallet (sin internet).

# Política de privacidad — iaai safe Famille

**Versión:** 1.6
**En vigor:** a partir de la fecha de puesta en servicio

> De conformidad con el Reglamento General de Protección de Datos (UE) 2016/679 («RGPD») y con la Ley francesa de
> Informática y Libertades n.º 78-17, de 6 de enero de 1978, en su versión modificada (loi Informatique et Libertés),
> la presente Política describe cómo se recogen, utilizan, comparten, conservan y protegen los datos personales en la
> aplicación iaai safe Famille (en App Store y Google Play: «iaaisafe») y en el sitio web de presentación `https://iaaisafe.com`.
>
> iaai safe Famille permite a niños y niñas de 8 a 16 años utilizar una inteligencia artificial (IA) conversacional
> en un entorno protegido. Como estos datos se refieren a menores, aplicamos una regla sencilla: **recoger lo mínimo
> posible, no conservar nada que no sea necesario y no mostrar nunca publicidad.** En el artículo 9 figura una
> versión de esta Política escrita para los niños.

---

## 1. ¿Quién es el responsable del tratamiento?

**Responsable del tratamiento:** Snouki.fr SAS, editora de iaai safe
**Domicilio social:** 110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France
**Registro Mercantil (RCS):** Nanterre 882 650 062 (SIREN 882 650 062)
**Contacto del DPD:** `dpo@iaaisafe.com`
**Dirección postal del DPD:** Snouki.fr SAS — DPO — 110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France

**Autoridad de control:** Commission nationale de l'informatique et des libertés (CNIL) — 3 Place de Fontenoy,
TSA 80715, 75334 París Cedex 07, Francia — `www.cnil.fr`.

---

## 2. Cómo funciona iaai safe Famille, en resumen

- Una única aplicación con dos modos: el **modo padre/madre** y el **modo niño**.
- El **padre o la madre** (titular de la patria potestad) crea una cuenta con una dirección de correo electrónico y
  una contraseña, o mediante el inicio de sesión con Google, Apple o LinkedIn.
- El **teléfono del niño** se vincula a la cuenta del progenitor mediante un **código de emparejamiento**
  (8 caracteres, válido durante 10 minutos) que el progenitor aprueba.
- Desde su espacio, el progenitor configura la duración de las sesiones y las horas de calma.
- **Los padres nunca leen las conversaciones del niño.** Reciben alertas (puntos de atención) y consejos. **Única
  excepción:** en caso de peligro grave, se puede mostrar al progenitor la frase que desencadenó la alerta.
- iaai safe Famille **no es un producto sanitario**. Detecta señales, no enfermedades, y no sustituye a un médico, a
  un psicólogo ni a los servicios de emergencia. En caso de peligro, orienta al niño hacia los números de ayuda del
  país (por ejemplo, en Francia: 112, 119, 3114); **no avisa por sí misma a los servicios de emergencia.**

---

## 3. ¿Qué datos tratamos?

### 3.1 Cuenta del progenitor

- Dirección de correo electrónico, nombre de pila, idioma elegido;
- contraseña, **conservada únicamente en forma de hash** (nunca en claro);
- fecha de aceptación de las Condiciones de uso y de la presente Política;
- número de teléfono (opcional, para los SMS);
- en caso de inicio de sesión con Google, Apple o LinkedIn: el identificador de la cuenta en dicho proveedor, así como la
  dirección de correo electrónico y el nombre de pila que nos transmite.

### 3.2 Familia y ajustes

- Teléfonos emparejados: nombre dado al teléfono por el progenitor (por ejemplo, «Teléfono de Lea»), plataforma
  (iOS, Android, web, ordenador), fechas de uso;
- ajustes: duración de las sesiones, horas de calma, zona horaria.

### 3.3 Teléfono del niño

- El teléfono del niño se reconoce mediante un **token de dispositivo**. Nuestro servidor solo conserva **una huella
  (hash)** de él, que no permite reconstruir el token.
- **No pedimos el apellido, la dirección de correo electrónico, el número de teléfono ni la foto del niño.**

### 3.4 Conversaciones del niño con la IA

- **iaai safe no conserva las conversaciones.**
- Mientras se trata un mensaje, este transita **cifrado** por una cola de espera en los servidores alojados en
  Scaleway SAS, en Francia (París). Esta cola se **borra como máximo 24 horas** después del tratamiento.
- El historial de una sesión permanece en la memoria de la aplicación, **en el teléfono del niño**, y se **borra al
  final de la sesión** (al cerrar la aplicación o al terminar el tiempo de sesión).
- El mensaje se transmite al encargado del tratamiento de IA (artículo 5) **sin el nombre ni la dirección de correo
  electrónico del niño o del progenitor**.

### 3.5 Alertas y consejos al progenitor

- Cuando un mensaje del niño presenta una señal de riesgo, se envía al progenitor una **alerta** con consejos
  (recomendaciones). La alerta no contiene la conversación.
- **Solo en caso de peligro grave**, la alerta puede contener **la frase** que la desencadenó.
- Plazo de conservación de las alertas y los consejos: **12 meses**.

### 3.6 Categorías especiales de datos (art. 9 RGPD)

iaai safe no pretende recoger datos sensibles. No obstante, una señal de alerta puede, por su naturaleza, **revelar
información sensible** sobre el niño (salud, violencia sufrida…). Este tratamiento se **limita estrictamente a la
protección del niño**: informar al progenitor y orientar al niño hacia una ayuda adecuada. No se utiliza con ningún
otro fin.

- **Base jurídica:** el **consentimiento explícito del progenitor** titular de la patria potestad, recabado en el
  registro (art. 6.1.a y 9.2.a RGPD) y, en caso de peligro grave para el niño, la **protección de sus intereses
  vitales** (art. 6.1.d y 9.2.c RGPD).
- **Retirada del consentimiento:** el progenitor puede retirar este consentimiento en cualquier momento desde su espacio
  (apartado «Alertas») o escribiendo a `dpo@iaaisafe.com`. Las alertas al progenitor se detienen entonces; la orientación del niño hacia los números de
  ayuda se mantiene.
- **Evaluación de impacto (EIPD, art. 35 RGPD):** antes de la puesta en servicio se realizó una evaluación de impacto
  relativa a la protección de datos, ya que el servicio afecta a menores y se basa en una tecnología innovadora. Se
  mantiene actualizada con cada evolución del servicio.

### 3.7 Datos de pago

- Suscripción y opciones pagadas en la web: tratadas por Stripe (Stripe Payments Europe, Ltd., Dublín, Irlanda — certificado PCI-DSS de nivel 1). El progenitor
  introduce los datos de su tarjeta y su dirección de facturación **directamente en la página de pago de Stripe**:
  Snouki.fr SAS nunca recibe el número de la tarjeta. Stripe utiliza la dirección de facturación (en particular el
  país) para calcular el IVA del país de residencia e indicarlo en la factura.
- Solo conservamos: el identificador de cliente y el identificador de suscripción asignados por Stripe, el estado de
  la suscripción (prueba, activa, cancelada, impagada), las fechas de fin de la prueba y de fin del periodo, el número
  de plazas y de opciones, y la lista de las notificaciones de pago ya tratadas (identificador y fecha). Las facturas
  las conserva Stripe y el progenitor puede consultarlas desde el botón «Gestionar mi suscripción (tarjeta, facturas)».
- Prueba de la aceptación de las CGV y de la solicitud de inicio inmediato del servicio (fecha), recogida al realizar
  el pedido.
- **Prueba gratuita única**: al suprimir una cuenta, conservamos una **huella** (hash) de la dirección de correo
  electrónico y la fecha de la prueba, para que una misma dirección no pueda volver a empezar una prueba gratuita.
  Esta huella no permite recuperar la dirección.
- Las aplicaciones iOS y Android no venden nada por ahora. Cuando se ofrezca en ellas la compra integrada, el pago lo
  tramitarán Apple o Google según sus propias normas; solo recibiremos la información necesaria para activar la
  suscripción (identificador de la transacción, producto comprado, fechas de compra y de vencimiento, estado de la
  renovación), nunca sus datos bancarios ni su identidad en Apple o Google.

### 3.8 Datos técnicos

- Registros técnicos del servidor (dirección IP, fecha y hora de las solicitudes) necesarios para la seguridad y el
  correcto funcionamiento del servicio, conservados **6 meses** como máximo: dirección IP, fecha y hora, dirección solicitada y código
  de respuesta, nunca el contenido de un mensaje.
- En el sitio de presentación `iaaisafe.com`: estadísticas de visitas mediante **Matomo alojado por Snouki, sin
  cookies**, con direcciones IP anonimizadas y respeto de la opción «Do Not Track» del navegador.
- **Registro de actividad de la cuenta**: fecha y tipo de cada acción importante en la cuenta (registro, inicio de
  sesión y su modo, vinculación o retirada de un dispositivo, ajustes modificados, consentimiento dado o retirado,
  alerta enviada, exportación, eliminación), en forma de códigos, **sin contenido, sin texto libre y sin dirección IP**,
  conservado **6 meses**. Sirve para la seguridad de la cuenta y el soporte; el progenitor lo encuentra en la
  exportación de sus datos.

### 3.9 Lo que nunca recogemos

- Ninguna cookie publicitaria ni de medición de audiencia en la aplicación;
- ningún identificador publicitario (IDFA, identificador publicitario de Android);
- ninguna geolocalización, ningún acceso a los contactos, la cámara o el micrófono del niño.

El detalle del almacenamiento en el navegador figura en la **Política de cookies**.

### 3.10 Extensión para ordenador (navegador)

- La extensión iaai safe para el navegador del ordenador (Chrome, Edge) solo actúa en los **sitios de IA de la lista publicada por iaai safe** (por ejemplo ChatGPT, Perplexity, Mistral). No lee ninguna otra página ni recoge el historial de navegación.
- **En un ordenador emparejado con la familia** (con el código dado por el progenitor), en los sitios de la lista que sabe comprobar, la extensión **lee la pregunta escrita por el niño y la respuesta de la IA para comprobarlas** con nuestro servidor: una pregunta peligrosa no se envía al sitio e iaai safe responde en su lugar; una respuesta problemática se sustituye por una versión corregida. Para esta comprobación, la pregunta y la respuesta pueden transmitirse a nuestro encargado del tratamiento de IA (artículo 5.3), **sin nombre ni dirección de correo electrónico**.
- **No se guarda nada**: ni la extensión ni nuestro servidor conservan la pregunta o la respuesta, y **nunca se muestran a los padres**. Única excepción, como en el asistente iaai safe: en caso de peligro inmediato, la frase del niño que desencadenó la alerta (artículo 3.5).
- Como en el asistente, se aplican la duración de las sesiones, las horas de calma y el número de mensajes del día; solo se llevan contadores sin contenido.
- **En un ordenador no emparejado**, o en un sitio de la lista que la extensión no sabe comprobar, no lee nada: redirige al niño al asistente iaai safe.
- En el navegador, la extensión solo guarda el token del ordenador, la lista de sitios y, por cada respuesta que ha sustituido, una **huella**: un código de 64 bits calculado a partir del comienzo de la respuesta, que no permite recuperar el texto. Sirve para que una respuesta sustituida, que sigue en el historial del sitio de IA, no vuelva a mostrarse tal cual cuando el niño reabre la conversación. Estas huellas no salen del ordenador (no se envían ni a nuestro servidor ni a los padres); la extensión guarda como máximo 500 y se borran al desinstalar la extensión.
- **La lista de sitios de IA se actualiza cada mes.** Una IA recién añadida queda **bloqueada** por la extensión hasta que la familia haya autorizado a iaai safe a supervisarla (botón «Autorizar» de la extensión). Mientras tanto, la extensión indica a nuestro servidor el **nombre (dominio) de esos sitios**, y nada más, para avisar a los padres en su espacio.
- El sitio de IA recibe la pregunta que el niño escribe en él, igual que sin la extensión; la trata bajo su propia responsabilidad, según su propia política de privacidad.

### 3.11 Clientes profesionales y socios de formación del MCP iaai

Esta Política cubre también la oferta profesional **MCP iaai** (condiciones generales de venta profesionales y contrato de licencia).

- **Clientes profesionales**: nombre y dirección de correo electrónico del contacto, empresa, NIF-IVA, país y plantilla, dirección de facturación (en Stripe), pedido y licencias, puestos activados y conexiones al espacio cliente (fecha, sin contenido). El pago lo gestiona Stripe (artículo 3.7).
- **Socios de formación** (organismos y formadores independientes que acompañan y forman a los clientes): nombre de la entidad, número SIREN, contacto, número de declaración de actividad y número Qualiopi si lo hay, porcentaje de comisión, y los **documentos de su expediente**: extracto Kbis, certificado de seguro de responsabilidad civil profesional, certificado de declaración de actividad, certificado Qualiopi, certificado de formador, anexo de independencia y contrato firmado.
- Los documentos los sube el propio socio, mediante un enlace personal válido 30 días (o los envía a Snouki.fr SAS, que los sube por él). Se guardan **cifrados** en nuestros servidores en Francia y nunca se publican. Para ayudar a verificarlos, su texto se **lee automáticamente en nuestro servidor** (reconocimiento de caracteres), sin servicio externo ni IA: fechas de validez, número SIREN, nombre. **Cada documento lo acepta o rechaza después una persona** de Snouki.fr SAS; la lectura automática no decide nada.
- Un correo avisa al socio 30 días antes de que caduque un documento con fecha (seguro, Qualiopi). En el sitio solo se muestran el nombre, la presentación, el sitio web y el logotipo de un socio cuyo expediente está completo y validado.

---

## 4. ¿Para qué tratamos estos datos? Cuadro de tratamientos

| Tratamiento | Finalidad | Datos | Base jurídica | Plazo de conservación |
|---|---|---|---|---|
| Cuenta del progenitor | Crear y gestionar la cuenta, permitir el inicio de sesión | Correo electrónico, nombre de pila, idioma, contraseña en hash, identificador Google/Apple/LinkedIn en su caso | Ejecución del contrato (art. 6.1.b) | Duración del contrato; cuenta inactiva: suprimida tras 3 años sin inicio de sesión, previo envío de un correo de aviso 30 días antes; tras la supresión de la cuenta por el progenitor: datos borrados en un plazo de 30 días (salvo facturas) |
| Prueba de aceptación de las condiciones y de los consentimientos | Acreditar la aceptación de las Condiciones y de la Política, y los consentimientos prestados | Fecha, versión aceptada, consentimiento del progenitor, conformidad del adolescente de 15 años o más | Obligación legal e interés legítimo (art. 6.1.c y f) | 5 años tras el fin de la cuenta |
| Emparejamiento y ajustes | Vincular el teléfono del niño, aplicar la duración de las sesiones y las horas de calma | Código de emparejamiento, nombre del teléfono, plataforma, fechas de uso, huella del token de dispositivo, ajustes, zona horaria | Ejecución del contrato celebrado con el progenitor (art. 6.1.b) | Código de emparejamiento: 10 minutos; teléfono y ajustes: hasta la retirada del teléfono o la supresión de la cuenta |
| Respuestas de la IA al niño | Producir una respuesta adaptada a la edad y a las reglas de tono | Mensaje del niño (sin nombre ni correo electrónico) | Ejecución del contrato celebrado con el progenitor (art. 6.1.b) | No conservado por iaai safe; cola cifrada borrada como máximo 24 h después; historial de sesión en el teléfono del niño: borrado al final de la sesión |
| Comprobación en sitios de IA (extensión, ordenador emparejado) | Comprobar la pregunta del niño y la respuesta de una IA de la lista, sustituirla si es necesario, orientar hacia una ayuda | Pregunta del niño y respuesta de la IA (sin nombre ni correo electrónico), nombre del sitio | Ejecución del contrato celebrado con el progenitor (art. 6.1.b) | No conservadas; en caso de peligro inmediato, la frase del niño se guarda con la alerta (12 meses) |
| Alertas y consejos al progenitor | Proteger al niño: señalar un punto de atención, orientar hacia una ayuda | Tipo de señal, fecha, consejos; en caso de peligro grave, la frase desencadenante | Consentimiento explícito del progenitor, recabado en el registro (art. 6.1.a y 9.2.a); en caso de peligro grave, protección de los intereses vitales del niño (art. 6.1.d y 9.2.c); EIPD realizada antes de la puesta en servicio (art. 35) | 12 meses |
| Facturación y pago | Cobrar la suscripción y las opciones, calcular el IVA, llevar la contabilidad | Plan, plazas y opciones, estado y fechas de la suscripción, identificadores de cliente y de suscripción de Stripe, dirección de facturación (en Stripe), facturas | Ejecución del contrato y obligación legal (art. 6.1.b y c) | Estado de la suscripción: duración del contrato; facturas y datos de facturación: 10 años (art. L.123-22 del Código de Comercio francés) |
| Prueba del pedido | Acreditar la aceptación de las CGV y la solicitud de inicio inmediato del servicio (derecho de desistimiento) | Fecha de la aceptación | Obligación legal e interés legítimo (art. 6.1.c y f) | 5 años tras el fin de la cuenta |
| Prueba gratuita única | Evitar que una misma dirección encadene pruebas gratuitas | Huella (hash) de la dirección de correo electrónico, fecha | Interés legítimo (art. 6.1.f) | 5 años tras la supresión de la cuenta |
| Avisos de fin de la prueba | Avisar al progenitor 3 días antes del final de la prueba gratuita y, después, el día en que termina | Correo electrónico, nombre de pila, idioma, fecha de fin de la prueba | Ejecución del contrato (art. 6.1.b) | Durante la prueba (fecha de envío conservada con la suscripción) |
| Soporte | Responder a las preguntas del progenitor | Intercambios con el soporte | Ejecución del contrato (art. 6.1.b) | 3 años tras el último intercambio |
| Seguridad del servicio | Prevenir abusos e intrusiones, garantizar el funcionamiento | Registros técnicos | Interés legítimo (art. 6.1.f) | 6 meses |
| Registro de actividad y soporte | Proteger las cuentas, responder al progenitor, controlar los accesos internos | Fecha y código de la acción (registro, inicio de sesión, vinculación, ajustes modificados, alerta enviada…), sin contenido ni dirección IP | Interés legítimo (art. 6.1.f) | 6 meses |
| Estadísticas del sitio `iaaisafe.com` | Medir la afluencia al sitio de presentación | Datos de visita anonimizados (Matomo, sin cookies) | Interés legítimo (art. 6.1.f), en el marco de la exención de consentimiento admitida por la CNIL | 13 meses |
| Clientes profesionales del MCP iaai | Gestionar pedidos, licencias, facturas, el espacio cliente y el soporte | Contacto, empresa, NIF-IVA, país, plantilla, pedido, licencias, puestos, conexiones al espacio cliente | Ejecución del contrato y obligación legal (art. 6.1.b y c) | Duración de la relación comercial; facturas: 10 años |
| Expediente de los socios de formación | Verificar la existencia, el seguro, la cualificación y la independencia de los socios antes de presentarlos | Identidad de la entidad, SIREN, contacto, números de declaración y Qualiopi, documentos del expediente y su texto leído automáticamente, decisiones | Ejecución del contrato de colaboración e interés legítimo (art. 6.1.b y f) | Duración de la colaboración y después 5 años (prescripción); documento retirado antes de la validación: borrado de inmediato |
| Respuesta a las autoridades | Atender una solicitud legal | Únicamente los datos solicitados | Obligación legal (art. 6.1.c) | Duración del procedimiento |

**Sin publicidad, sin elaboración de perfiles comerciales, sin reventa.** Los datos de las familias nunca se utilizan
para mostrar publicidad, ni al niño ni al progenitor.

### 4.1 Decisiones automatizadas (art. 22 RGPD)

La detección de una señal en un mensaje se realiza de forma automatizada. No produce **ninguna decisión que produzca
efectos jurídicos** sobre el niño o el progenitor ni que les **afecte significativamente**: proporciona al progenitor
un punto de atención y consejos, y **es el progenitor quien decide** qué hacer. Por tanto, no constituye una decisión
basada únicamente en el tratamiento automatizado en el sentido del art. 22 RGPD.

---

## 5. ¿Quién tiene acceso a los datos?

### 5.1 Destinatarios internos

Las personas autorizadas de Snouki.fr SAS (soporte, técnica, seguridad, contabilidad), según el principio de
«necesidad de conocer» y sujetas a una obligación de confidencialidad. **Nadie en Snouki.fr SAS lee las
conversaciones de los niños, que no se conservan.**

El acceso interno a las cuentas se realiza mediante una **consola de administración**, reservada a una
única cuenta y protegida por contraseña; cada consulta y cada acción quedan registradas. Muestra la dirección, el nombre y el
idioma del progenitor, sus fechas de registro y de inicio de sesión, el número de hijos y de dispositivos vinculados y el
registro de actividad; **no muestra las conversaciones, ni la frase o la naturaleza de una alerta, ni el nombre de los
hijos**, y no permite actuar en lugar del progenitor. El soporte solo puede desactivar o reactivar una cuenta, regalar la
suscripción o ampliar la prueba, y reenviar a la dirección del progenitor el enlace para elegir una nueva contraseña
(sin ver nunca esa contraseña); estas acciones figuran en la exportación de sus datos.

### 5.2 Los padres

El progenitor ve los ajustes, los teléfonos emparejados, las alertas y los consejos. **No ve las conversaciones**,
salvo la frase desencadenante en caso de peligro grave (artículo 3.5).

### 5.3 Encargados del tratamiento (art. 28 RGPD)

| Encargado | Función | Datos tratados | Ubicación | Garantías |
|---|---|---|---|---|
| Scaleway SAS — 8, rue de la Ville l'Évêque, 75008 Paris, France | Alojamiento de los servidores | Todos los datos del servicio | Francia (París), UE | Acuerdo de tratamiento de datos (art. 28 RGPD) de Scaleway; centros de datos certificados ISO/IEC 27001 |
| Anthropic, PBC (modelo de IA Claude) | Producir las respuestas de la IA | Mensaje del niño, sin nombre ni correo electrónico del niño o del progenitor; Anthropic no recibe la identidad del niño | Estados Unidos | Acuerdo de tratamiento de datos (DPA) de Anthropic que incorpora las cláusulas contractuales tipo de la Comisión Europea (art. 46 RGPD); según las condiciones comerciales de Anthropic aplicables a la API, los datos enviados no se utilizan para entrenar sus modelos |
| Stripe (Stripe Payments Europe, Ltd., Dublín, Irlanda — certificado PCI-DSS de nivel 1) | Pago de las suscripciones web, cálculo del IVA, facturas, portal de gestión de la suscripción | Correo electrónico del progenitor, datos de la tarjeta, dirección de facturación, suscripción elegida; ningún dato del niño | Irlanda (UE); Stripe puede transferir datos a Estados Unidos | Cláusulas contractuales tipo de la Comisión Europea. Para la prevención del fraude y sus obligaciones legales, Stripe actúa como responsable del tratamiento independiente |
| Prelude (prelude.so) | Envío de SMS al progenitor (por ejemplo, códigos de verificación o alertas), si el progenitor facilita un número de teléfono | Número de teléfono del progenitor y mensaje de alerta neutro (ni el tema ni la frase del niño) | Francia, UE | Contrato de encargo del tratamiento (art. 28 RGPD) |
| OVH SAS (OVHcloud) — 2 rue Kellermann, 59100 Roubaix, France | Envío de los correos de servicio (restablecimiento de contraseña, etc.) desde `contact@iaaisafe.com` | Dirección de correo electrónico, contenido del mensaje | Francia, UE | Anexo «Tratamiento de datos personales» de las condiciones de OVHcloud (art. 28 RGPD) |

### 5.4 Servicios de terceros que actúan por cuenta propia

- **Google, Apple y LinkedIn**: si el progenitor elige iniciar sesión con uno de estos proveedores, es redirigido a él;
  dicho proveedor aplica sus propias cookies y su propia política de privacidad.
- **Apple y Google (App Store, Google Play)**: distribución de la aplicación y, en su caso, compras integradas, según
  sus propias normas y políticas.

Estas empresas actúan como **responsables del tratamiento independientes** respecto de los datos que tratan en este
marco: no son encargados del tratamiento nuestros.

### 5.5 Ninguna venta de datos

Ningún dato personal se vende, alquila o cede a terceros con fines comerciales.

### 5.6 Autoridades

Los datos pueden comunicarse a las autoridades competentes previa solicitud legal, en las condiciones previstas por
la ley. iaai safe no avisa por sí misma a los servicios de emergencia (artículo 2).

---

## 6. Transferencias fuera de la Unión Europea

Los servidores están alojados en Scaleway SAS, en Francia (París). El encargado de IA **Anthropic, PBC** está
establecido en **Estados Unidos**: se le transmite el mensaje del niño para producir la respuesta, sin el nombre ni la
dirección de correo electrónico del niño o del progenitor; Anthropic no recibe la identidad del niño. Esta
transferencia está amparada por el **acuerdo de tratamiento de datos (DPA) de Anthropic**, que incorpora las
**cláusulas contractuales tipo** adoptadas por la Comisión Europea (art. 46 RGPD). Según las condiciones comerciales
de Anthropic aplicables a la API, los datos enviados **no se utilizan para entrenar sus modelos**.

El proveedor de pago **Stripe** (Stripe Payments Europe, Ltd.) está establecido en Irlanda (UE); puede transferir datos
a Estados Unidos. Esta transferencia está amparada por las cláusulas contractuales tipo de la Comisión Europea.

Las transferencias relacionadas con el inicio de sesión con Google, Apple o LinkedIn y con las tiendas de aplicaciones se
rigen por las garantías propias de dichas empresas: el Marco de Privacidad de Datos UE-EE. UU. (Data Privacy Framework)
para Google y LinkedIn, y las cláusulas contractuales tipo de la Comisión Europea para Apple.

---

## 7. ¿Durante cuánto tiempo conservamos los datos?

| Categoría | Plazo |
|---|---|
| Conversaciones del niño | **No conservadas** por iaai safe |
| Mensaje en tratamiento (cola cifrada) | Como máximo 24 horas |
| Historial de sesión en el teléfono del niño | Borrado al final de la sesión (al cerrar la aplicación o al terminar el tiempo de sesión) |
| Pregunta y respuesta leídas por la extensión en un sitio de IA (ordenador emparejado) | **No conservadas** (salvo la frase del niño en caso de peligro inmediato, guardada con la alerta) |
| Código de emparejamiento | 10 minutos |
| Teléfonos emparejados, huella del token, ajustes | Hasta que el progenitor retire el teléfono o se suprima la cuenta |
| Cuenta del progenitor activa | Duración del contrato |
| Cuenta del progenitor inactiva | Suprimida tras 3 años sin inicio de sesión, previo envío de un correo de aviso 30 días antes |
| Datos tras la supresión de la cuenta por el progenitor | Borrados en un plazo de 30 días, salvo facturas y pruebas |
| Estado de la suscripción (identificadores de Stripe, fechas, plazas y opciones) | Duración del contrato; borrado con la cuenta |
| Notificaciones de pago ya tratadas | Borradas con la cuenta |
| Prueba de la aceptación de las CGV y de la solicitud de inicio inmediato | 5 años tras el fin de la cuenta |
| Huella de la dirección de correo electrónico (prueba gratuita única) | 5 años tras la supresión de la cuenta |
| Alertas y consejos | 12 meses |
| Prueba de aceptación de las condiciones y de los consentimientos | 5 años tras el fin de la cuenta |
| Facturas y datos de facturación | 10 años (obligación contable, art. L.123-22 del Código de Comercio francés) |
| Registros técnicos del servidor | 6 meses |
| Registro de actividad de la cuenta | 6 meses (eliminado con la cuenta) |
| Intercambios con el soporte | 3 años tras el último intercambio |
| Estadísticas Matomo del sitio | 13 meses |
| Token de sesión del progenitor en el navegador | 7 días |

Transcurridos estos plazos, los datos se suprimen o se anonimizan.

---

## 8. ¿Cómo protegemos los datos?

- Conexiones cifradas (HTTPS) entre la aplicación y nuestros servidores;
- contraseñas conservadas únicamente en forma de hash;
- token de dispositivo del niño conservado únicamente en forma de huella;
- mensajes cifrados en la cola de espera, que se borra como máximo 24 horas después;
- minimización: sin nombre ni correo electrónico del niño, sin conservación de las conversaciones;
- autorizaciones limitadas (mínimo privilegio) y obligación de confidencialidad;
- registro de las actividades de tratamiento (art. 30 RGPD);
- alertas: frase del niño cifrada en nuestros servidores, legible solo en el espacio de padres;
- servidores: cortafuegos, acceso de administración únicamente mediante clave, actualizaciones de seguridad
  automáticas;
- copia de seguridad cifrada de la base de datos cada noche, conservada 7 días;
- contraseñas con hash mediante el algoritmo argon2.

**En caso de violación de la seguridad de los datos** que pueda suponer un riesgo para sus derechos y libertades,
lo notificamos a la CNIL en un plazo de 72 horas y, cuando la ley lo exija, se lo comunicamos sin dilación indebida
(arts. 33 y 34 RGPD).

---

## 9. Los niños

### 9.1 Marco jurídico

- La cuenta la crea el **progenitor titular de la patria potestad**, que consiente en nombre del niño (art. 8 RGPD).
- En Francia, la edad a partir de la cual un menor puede consentir por sí solo el tratamiento de sus datos para un
  servicio en línea es de **15 años** (art. 45 de la loi Informatique et Libertés). El progenitor crea la cuenta para
  todos sus hijos:
  - para un niño de **8 a 14 años**, basta con el consentimiento del progenitor;
  - **a partir de los 15 años**, el adolescente **también da su propia conformidad**, en su teléfono, en el momento del
    emparejamiento, tras una explicación con palabras sencillas. Puede ejercer él mismo sus derechos (artículo 10), en
    particular solicitar la supresión de los datos que le conciernen, escribiendo a `dpo@iaaisafe.com`.
- Se informa al niño con palabras adaptadas a su edad (art. 12 RGPD): véase a continuación.
- Las reglas de protección de iaai safe están en proceso de validación con los poderes públicos; las fichas de
  respuesta están validadas por profesionales.

### 9.2 Para ti, con palabras sencillas

> **Lo que debes saber sobre tus datos**
>
> - iaai safe es una aplicación que te permite hablar con una inteligencia artificial. **Es una máquina, no una
>   persona.**
> - **Tus padres no leen tus conversaciones.** Nadie en iaai safe las lee tampoco.
> - **No guardamos tus conversaciones.** Tu mensaje pasa por nuestros ordenadores mientras se prepara la respuesta,
>   protegido por un código secreto, y después se borra (como mucho al cabo de un día). Tus conversaciones de la
>   sesión se quedan solo en tu teléfono, y se borran al final de la sesión.
> - Para responderte, tu mensaje se envía a una empresa que hace funcionar la inteligencia artificial (Anthropic, en
>   Estados Unidos). **No le damos ni tu nombre ni tu correo electrónico.** Esa empresa no usa tus mensajes para
>   entrenar su inteligencia artificial.
> - En un **ordenador emparejado** con tu familia, si usas una IA como ChatGPT, la extensión iaai safe **lee tu pregunta y la respuesta** para comprobar que no son peligrosas. **No se guarda nada y tus padres no ven nada**, salvo la frase que muestra que estás en grave peligro.
> - Si escribes algo que muestra que podrías estar **en peligro**, tus padres reciben una alerta con consejos para
>   ayudarte. No ven toda la conversación. Solo si el peligro es muy grave pueden ver la frase que hizo saltar la
>   alerta.
> - Si estás en peligro, la aplicación te da números a los que llamar (en Francia: **112** para emergencias, **119**
>   para niños en peligro, **3114** si tienes pensamientos muy tristes). La aplicación no puede llamar a los
>   servicios de ayuda por ti: llámalos tú o habla con un adulto de confianza.
> - **Nada de publicidad**, nunca. No vendemos nada sobre ti.
> - Si tienes **15 años o más**, también te pedimos **tu conformidad**, en tu teléfono, cuando se conecta con el de tu
>   padre o tu madre. Antes te lo explicamos todo con palabras sencillas.
> - Tienes derechos: saber qué datos tenemos sobre ti, pedir que se corrijan o se borren. Pídeselo a tu padre o a tu
>   madre, o escribe tú mismo a `dpo@iaaisafe.com`. Si tienes 15 años o más, puedes pedir tú mismo que borremos tus
>   datos.

---

## 10. Sus derechos

De conformidad con el RGPD (capítulo III), usted dispone de los siguientes derechos. En el caso de un niño menor de
edad, los ejerce el progenitor titular de la patria potestad; el niño también puede escribirnos directamente. **A
partir de los 15 años**, el adolescente puede ejercer él mismo sus derechos, en particular solicitar la supresión de
los datos que le conciernen.

- **Derecho de acceso** (art. 15): saber si se tratan datos que le conciernen y obtener una copia.
- **Derecho de rectificación** (art. 16): corregir datos inexactos; la mayoría se pueden modificar directamente en el
  espacio del progenitor.
- **Derecho de supresión** (art. 17): solicitar la supresión de los datos, sin perjuicio de las obligaciones legales
  (facturas durante 10 años). El progenitor también puede retirar en cualquier momento un teléfono emparejado.
- **Derecho a la limitación del tratamiento** (art. 18): solicitar la suspensión temporal de un tratamiento.
- **Derecho de oposición** (art. 21): oponerse a un tratamiento basado en el interés legítimo.
- **Derecho a la portabilidad** (art. 20): recibir los datos facilitados en un formato estructurado y de lectura
  mecánica: botón «Descargar mis datos» de la sección «Mi cuenta» (archivo JSON).
- **Retirada del consentimiento**: en cualquier momento, sin que ello afecte a la licitud del tratamiento anterior.
  Si el progenitor retira su consentimiento a las alertas, estas se detienen; la orientación del niño hacia los números
  de ayuda se mantiene.
- **Instrucciones post mortem** (art. 85 loi Informatique et Libertés): indicar el destino de sus datos tras su
  fallecimiento.
- **Reclamación ante la CNIL**: `www.cnil.fr` o 3 Place de Fontenoy, TSA 80715, 75334 París Cedex 07, Francia.

**Cómo ejercer sus derechos:** escriba al DPD a `dpo@iaaisafe.com` o por correo postal a Snouki.fr SAS — DPO —
110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France. Podemos pedirle que acredite su identidad o su condición de titular de la patria potestad. Respondemos en
un plazo de **1 mes** (prorrogable 2 meses en caso de complejidad, con información previa). La respuesta es
**gratuita**, salvo en caso de solicitud manifiestamente infundada o excesiva (art. 12.5 RGPD).

---

## 11. Modificaciones de la presente Política

Esta Política puede evolucionar para adaptarse a la normativa, a la aplicación o a nuestra actividad. Toda
modificación importante se notifica al progenitor por correo electrónico **al menos 30 días antes de su entrada en
vigor**, con un resumen de los cambios; en caso de desacuerdo, puede suprimir su cuenta antes de esa fecha.

---

## 12. Idioma

La presente Política está disponible en francés, inglés, alemán, español, italiano y neerlandés. **En caso de
discrepancia entre las versiones, prevalecerá la versión francesa.**

---

## 13. Cuadro de conformidad — información obligatoria (art. 13 RGPD)

| Exigencia | Artículo |
|---|---|
| Identidad del responsable del tratamiento | § 1 |
| Datos de contacto del DPD | § 1 |
| Finalidades y bases jurídicas | § 4 |
| Destinatarios de los datos | § 5 |
| Transferencias fuera de la UE y garantías | § 6 |
| Plazos de conservación | § 7 |
| Derechos de los interesados | § 10 |
| Derecho a presentar una reclamación | § 10 |
| Decisiones automatizadas | § 4.1 |
| Información adaptada a los niños (art. 12) | § 9.2 |

Véase también: **Condiciones de uso**, **Condiciones generales de venta**, **Política de cookies**, **Aviso legal**
(`https://iaaisafe.com/legal/es/<page>.html`).

---

## Anexo — Historial de versiones

| Versión | Fecha | Modificaciones |
|---|---|---|
| v1.0 | 02/12/2026 | Versión inicial |
| v1.1 | 04/12/2026 | Registro de actividad de la cuenta y consola de administración de solo lectura (artículos 3.8, 4, 5.1 y 7) |
| v1.2 | 04/12/2026 | Pago con Stripe en la web: datos conservados, dirección de facturación e IVA, prueba del pedido, prueba gratuita única y sus avisos (artículos 3.7, 4, 5.3 y 7); consola de administración: acciones de soporte (artículo 5.1) |
| v1.3 | 06/12/2026 | Extensión para ordenador: lectura de la pregunta y de la respuesta en los sitios de IA de la lista, sin conservación (artículos 3.2, 3.10, 4, 7 y 9.2) |
| v1.4 | 06/12/2026 | Extensión para ordenador: lista de sitios de IA actualizada cada mes, nueva IA bloqueada hasta la autorización de la familia, nombre de esos sitios enviado al servidor para avisar a los padres (artículo 3.10) |
| v1.5 | 07/12/2026 | Extensión para ordenador: huella de las respuestas sustituidas guardada en el navegador, sin el texto, para que no vuelvan a mostrarse desde el historial del sitio (artículo 3.10) |
| v1.6 | 07/12/2026 | Clientes profesionales y socios de formación del MCP iaai: datos tratados, documentos del expediente cifrados y leídos automáticamente en nuestro servidor, decisión humana (artículos 3.11 y 4) |

---

*Para cualquier pregunta: `dpo@iaaisafe.com`.*

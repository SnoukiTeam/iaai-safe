# Política de Cookies — iaai safe Famille

**Versión:** 1.0
**Vigente:** a partir de la fecha de puesta en servicio

> Conforme a la Directiva 2002/58/CE («ePrivacy»), al Reglamento (UE) 2016/679
> (RGPD), al artículo 82 de la Ley francesa n.º 78-17, de 6 de enero de 1978,
> modificada («Informatique et Libertés») y a las directrices y recomendación de
> la CNIL (autoridad francesa de protección de datos) de 17 de septiembre de 2020
> sobre cookies y otros rastreadores.

---

## 1. ¿Qué es una cookie o un rastreador?

Una **cookie** es un pequeño archivo de texto que un sitio web deposita en el
dispositivo del usuario (ordenador, teléfono, tableta) durante la navegación. En
sentido más amplio, la ley contempla todos los **rastreadores**: cualquier
información leída o escrita en su dispositivo, ya sea una cookie, un elemento del
**almacenamiento local** del navegador (`localStorage`), del **almacenamiento de
sesión** (`sessionStorage`) o un identificador guardado por una aplicación móvil.

Estos rastreadores pueden ser depositados por el editor del servicio
(**rastreadores propios**) o por servicios de terceros (**rastreadores de
terceros**).

**En resumen, para iaai safe Famille:**
- **ninguna cookie publicitaria ni de medición de audiencia** en la aplicación;
- solo algunos elementos **estrictamente necesarios** para el funcionamiento se
  guardan en el almacenamiento local de su dispositivo (artículo 3.1);
- el sitio de presentación `https://iaaisafe.com` mide sus visitas **sin ninguna
  cookie** (artículo 3.3);
- por lo tanto, **no es necesario ningún banner de consentimiento**.

---

## 2. ¿Quién es el responsable?

Los rastreadores aquí descritos son gestionados por la sociedad **Snouki.fr SAS**,
110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France, RCS Nanterre 882 650 062 (en adelante, «**iaai safe**»), editora del sitio
`https://iaaisafe.com`, de la aplicación web `https://iaaisafe.com/app`
y de las aplicaciones móviles iaai safe Famille,
publicadas con la cuenta de desarrollador Snouki.

Contacto: `dpo@iaaisafe.com`

---

## 3. ¿Qué rastreadores utilizamos?

### 3.1 Aplicación iaai safe Famille — elementos estrictamente necesarios (exentos de consentimiento)

La aplicación no deposita ninguna cookie de seguimiento. Solo guarda, en el
almacenamiento de su navegador (o en el almacenamiento local de la aplicación en
un teléfono), los siguientes elementos, indispensables para el servicio
solicitado. No se utilizan para publicidad, medición de audiencia ni elaboración
de perfiles.

| Elemento | Dónde | Finalidad | Duración |
|----------|-------|-----------|----------|
| Token de sesión del progenitor | Almacenamiento local (`localStorage`) | Mantener al progenitor conectado a su espacio tras la autenticación | 7 días |
| Idioma elegido | Almacenamiento local (`localStorage`) | Mostrar la aplicación en el idioma elegido (fr, en, de, es, it, nl) | Hasta que usted cambie de idioma o borre los datos del navegador o de la aplicación |
| Token de dispositivo del menor | Almacenamiento local (`localStorage`), teléfono del menor | Reconocer el teléfono vinculado del menor; el servidor solo conserva una huella (hash), nunca el propio token | Mientras el teléfono siga vinculado a la cuenta familiar, o hasta que se borren los datos de la aplicación |
| Vinculación en curso | Almacenamiento local (`localStorage`), teléfono del menor | Continuar la vinculación mientras el progenitor aprueba el código (8 caracteres, válido durante 10 minutos) | Durante la vinculación; deja de tener utilidad una vez finalizada la vinculación o caducado el código |
| Token de control del inicio de sesión con Google / Apple / LinkedIn | Almacenamiento de sesión (`sessionStorage`) | Verificar que el regreso desde Google, Apple o LinkedIn corresponde al inicio de sesión solicitado por el progenitor (protección contra la falsificación de solicitudes) | Durante el inicio de sesión; se borra, a más tardar, al cerrar la pestaña |

**Historial de la sesión:** el historial de una sesión del menor permanece en la
memoria de la aplicación, en el teléfono del menor, y se borra al final de la
sesión (al cerrar la aplicación o al terminar el tiempo de sesión). iaai safe no lo conserva en
sus servidores y los progenitores no tienen acceso a él (véase la Política de
Privacidad).

**Base jurídica:** estos elementos son estrictamente necesarios para la
prestación del servicio expresamente solicitado por el usuario; están exentos de
consentimiento previo (artículo 82, apartado 2.º, de la Ley francesa
«Informatique et Libertés»).

### 3.2 Rastreadores que no utilizamos

iaai safe no deposita ni lee, ni en la aplicación ni en el sitio web:
- **ninguna cookie ni rastreador publicitario** (redes publicitarias, redes
  sociales, retargeting);
- **ninguna herramienta de medición de audiencia** en la aplicación;
- **ninguna herramienta de grabación de sesiones** ni mapas de calor;
- en las aplicaciones móviles, **ningún identificador publicitario** (IDFA de
  Apple, identificador publicitario de Android de Google), ningún identificador
  de hardware persistente (dirección MAC, IMEI, número de serie) ni ninguna
  huella digital del dispositivo («fingerprinting»); no se integra ningún kit de
  desarrollo (SDK) con fines publicitarios o de elaboración de perfiles.

Una parte de los usuarios de la aplicación son **menores de 10 a 16 años**:
ningún dato se utiliza con fines publicitarios, de elaboración de perfiles
comerciales o de reventa.

**Notificaciones:** cuando el progenitor activa las notificaciones, su navegador o su teléfono proporciona una dirección de suscripción emitida por el servicio de notificaciones del dispositivo (Apple, Google o Mozilla). iaai safe la conserva únicamente para enviar las alertas al progenitor, hasta la supresión de la cuenta o hasta que el servicio de notificaciones la declare caducada; no se utiliza para ningún otro fin. El progenitor puede desactivar las notificaciones en cualquier momento en los ajustes de su navegador o de su teléfono.

### 3.3 Sitio de presentación iaaisafe.com — medición de audiencia sin cookies

El sitio `https://iaaisafe.com` utiliza **Matomo, alojado por Snouki.fr SAS**,
configurado **sin ninguna cookie**:
- direcciones IP **anonimizadas**;
- respeto de la configuración «**Do Not Track**» de su navegador;
- estadísticas utilizadas únicamente para conocer las visitas al sitio, sin
  cruzarlas con otros tratamientos y sin cederlas a terceros.

**Base jurídica:** exención de consentimiento prevista por la CNIL para la
medición de audiencia estrictamente limitada a estas finalidades; no se muestra
ningún banner.

### 3.4 Inicio de sesión con Google, Apple o LinkedIn

El progenitor puede crear su cuenta o iniciar sesión con Google, Apple o LinkedIn. Al
hacer clic en este botón, es **redirigido al sitio de dicho proveedor**, que
aplica **sus propias cookies y su propia política** de privacidad, bajo su
exclusiva responsabilidad. iaai safe no deposita ninguna cookie de estos
proveedores en sus propias páginas. Al regresar, iaai safe solo recibe el
identificador del progenitor en dicho proveedor, su dirección de correo
electrónico y su nombre de pila.

Para más información, consulte las políticas de cookies y de privacidad de
Google, de Apple y de LinkedIn.

---

## 4. ¿Cómo gestionar estos rastreadores?

### 4.1 Sin banner de consentimiento

Dado que los únicos elementos utilizados son estrictamente necesarios (artículo
3.1) o están exentos (artículo 3.3), no se muestra ningún banner de
consentimiento. Si iaai safe llegara a utilizar un rastreador sujeto a
consentimiento, solo se depositaría tras su acuerdo explícito, recabado mediante
un banner que le permita **rechazar con la misma facilidad que aceptar**, y la
presente Política se actualizaría previamente.

### 4.2 Borrar los datos de su navegador o de la aplicación

Puede borrar en cualquier momento el almacenamiento local y las cookies desde la
configuración de su navegador:

- **Chrome**: Configuración → Privacidad y seguridad → Cookies y otros datos de sitios
- **Firefox**: Ajustes → Privacidad & Seguridad → Cookies y datos del sitio
- **Safari**: Ajustes → Privacidad → Gestionar datos de sitios web
- **Edge**: Configuración → Cookies y permisos del sitio

En un teléfono, puede borrar los datos de la aplicación desde los ajustes del
sistema o desinstalar la aplicación.

**Atención:** al ser estos elementos necesarios para el servicio, su borrado
**cierra la sesión del progenitor** en su espacio y, en el teléfono del menor,
**elimina la vinculación**: el teléfono deberá vincularse de nuevo con un nuevo
código aprobado por el progenitor.

### 4.3 Retirar un teléfono de la familia

El progenitor puede retirar en cualquier momento un teléfono vinculado desde su
espacio; la huella del token de dispositivo correspondiente deja entonces de ser
reconocida por el servidor.

---

## 5. Transferencias de datos fuera de la Unión Europea

Los elementos descritos en el artículo 3.1 permanecen en su dispositivo y en los
servidores alojados en Scaleway SAS, en Francia (París).
La medición de audiencia del sitio (artículo 3.3) está alojada por Snouki.fr SAS.

Cuando utiliza el inicio de sesión con Google, Apple o LinkedIn, sus intercambios con
estos proveedores se rigen por sus propias políticas, que pueden prever
transferencias fuera de la Unión Europea.

Los demás tratamientos del servicio (en particular, el envío de los mensajes al
modelo de IA) no se basan en rastreadores y se describen en la Política de
Privacidad.

---

## 6. Sus derechos conforme al RGPD

De conformidad con el RGPD y la Ley francesa «Informatique et Libertés», usted
dispone de los siguientes derechos sobre los datos relacionados con los
rastreadores:

- **Derecho de acceso**: saber qué datos tenemos sobre usted;
- **Derecho de rectificación**: corregir datos inexactos;
- **Derecho de supresión**: solicitar su eliminación;
- **Derecho de oposición**: oponerse al tratamiento;
- **Derecho a la limitación**: restringir el tratamiento;
- **Derecho a la portabilidad**: recibir sus datos en un formato estructurado;
- **Derecho a establecer directrices** sobre el destino de sus datos tras su
  fallecimiento.

El progenitor, titular de la patria potestad, ejerce estos derechos en nombre de
su hijo o hija; a partir de los 15 años, el adolescente también puede
ejercerlos él mismo, en particular solicitar la supresión de los datos que le
conciernen.

Para ejercer estos derechos: `dpo@iaaisafe.com`.

En caso de reclamación no resuelta, puede acudir a la **CNIL**: `www.cnil.fr` o
por correo postal: 3 Place de Fontenoy, TSA 80715, 75334 Paris Cedex 07,
Francia.

---

## 7. Enlaces útiles

- **CNIL — Cookies y otros rastreadores**: `https://www.cnil.fr/fr/cookies-et-autres-traceurs`
- **CNIL — Sus derechos**: `https://www.cnil.fr/fr/les-droits-pour-maitriser-vos-donnees-personnelles`
- **Reglamento General de Protección de Datos (RGPD)**:
  `https://eur-lex.europa.eu/eli/reg/2016/679/oj`
- **Política de Privacidad de iaai safe**: `https://iaaisafe.com/legal/es/confidentialite.html`

---

## 8. Modificaciones de la presente Política

iaai safe puede modificar la presente Política de Cookies para reflejar
evoluciones técnicas, normativas o de uso. Toda modificación significativa se
comunica en la aplicación y en el sitio web antes de su entrada en vigor,
actualizando la versión y la fecha.

---

## 9. Idioma

La presente Política está disponible en francés, inglés, alemán, español,
italiano y neerlandés. **En caso de discrepancia, prevalecerá la versión
francesa.**

---

## Anexo — Historial de versiones

| Versión | Fecha | Modificaciones principales |
|---------|-------|----|
| v1.0 | a partir de la fecha de puesta en servicio | Versión inicial |

---

*Para cualquier consulta: `dpo@iaaisafe.com`.*

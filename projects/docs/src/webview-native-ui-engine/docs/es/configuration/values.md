---
title: "Enlaces de valores"
sourceRevision: "42394149a5a0bdbcca6d15e7c39ec5074d71356039852e4e3a0f232c58570df9"
---

# Refleja los valores del componente en el DOM.

Un cambio nativo, selección de tabulación o control de texto puede cambiar mientras funciona su alternativa web.
Está oculto. Refleja sus valores actuales para que el fallback y la aplicación puedan
Observa la misma selección cuando se vuelven visibles. Esto es separado de
[Estado de la proyección](../reference/state.md): una pestaña seleccionada representa datos de la componente, no un
Solicitud de cambiar su renderizado entre la versión nativa y la web.

Por ejemplo, un usuario activa un cambio de modo nativo mientras que el modo Web alternativo está oculto.
Si la captura se vuelve inaccesible en el futuro, se mostrará un recurso de respaldo sin cambios.
Devuelve el valor booleano actual a través de `readValues` y lo asigna al host compatible.
Propiedad `checked`. Las notificaciones de formularios de aplicación todavía utilizan la componente de
Adaptador existente; el Motor solo mantiene alineados los datos que se muestran.

Configurar esta conexión en el `NativeUIProjection` existente del plugin.
Inicialización. No se requiere un envoltorio en el lado de la aplicación. Estas opciones funcionan con
Registro tanto en Capacitor como en Cordova. Los valores se aplican al mismo elemento.
Se encuentra asignado a `projectionSelector`, no a un control secundario ni a un destino de vinculación separado.
Elija un [contenedor de proyección admitido](../reference/containers.md): por ejemplo,
Un `ion-toggle` o un elemento personalizado de la aplicación que expone el estado `checked` o `value`.
Los elementos HTML `input`, `select` y `textarea` no son contenedores de proyección directa. Cuando
Al utilizar un wrapper alrededor de uno, su propio observador de atributos o setter de propiedades debe
Reenviar el valor al control interno. El Motor no detecta ese control.
Estas asociaciones pertenecen a registros nativos; el renderizador de nivel inferior APIs lo mantiene.
Sincronización del valor existente del renderizador.

## Comience con los atributos de datos

Proporcione `readValues` para activar la reflexión. Lee los valores **actuales** del plugin.
Incluyendo cambios programáticos; los payload de eventos no se utilizan como almacén de valores.
Cada clave devuelta tiene por defecto el valor `data-native-ui-value-<key>`. Para omitir el valor `readValues`…
Mantener el comportamiento existente sin solicitudes de valor.

Por ejemplo, estos argumentos en un registro de Swift exponen la pestaña seleccionada como
`data-native-ui-value-selected`:

```swift
receiveListeners: .init(update: ["updated", "tabSelected"]),
readValues: { [weak self] in
    ["selected": self?.selectedTabID ?? ""]
},
```

Utilice claves en minúsculas que comiencen con una letra, seguidas por letras, dígitos o guiones.
Devuelva valores compatibles con JSON. Las cadenas de texto se escriben literalmente; números, booleanos,
Los arrays, objetos y null utilizan texto JSON. Null se convierte en el texto del atributo `null`.
Una cadena vacía produce un atributo vacío. Ni se elimina el atributo, y
Una clave omitida deja el valor anterior sin cambios. Utilice `NSNull()` en Swift o
`JSONObject.NULL` in Kotlin to return JSON null (`JSONObject.put(key, null)`
Elimina la clave en su lugar).

El motor lee los valores cuando aparece el DOM correspondiente, después de la reconexión de la página.
Y en los eventos configurados de `update`. Ignora las respuestas de aquellos que ya se han ido.
DOM o solicitud sustituida. La llamada de retorno se ejecuta en el hilo nativo UI: lectura de datos almacenados.
Estado, en lugar de realizar trabajo de bloqueo.

## Elija una propiedad del DOM cuando la componente lo necesite.

Un host de componentes web compatible puede exponer `value`, `checked` u otros datos.
property instead of reading attributes. Override only those keys with `values`:

```swift
receiveListeners: .init(update: ["updated", "selectionChanged"]),
values: ["selected": .init(property: "value")],
readValues: { [weak self] in
    ["selected": self?.selectedTabID ?? ""]
},
```

Los argumentos de registro equivalentes en Kotlin son:

```kotlin
receiveListeners = NativeUIProjection.ReceiveListeners(
    update = listOf("updated", "selectionChanged")
),
values = mapOf(
    "selected" to NativeUIProjection.ValueBinding(property = "value")
),
readValues = { JSONObject().put("selected", selectedTabID) },
```

La asignación de propiedades preserva los tipos JSON: un valor booleano sigue siendo un valor booleano en lugar de
Convertirse en una cadena de atributos. Elija una propiedad de datos escritible que sea compatible con el
Componente. Las propiedades de HTML, estilo y controlador de eventos no son destinos vinculantes.
Una sobreescribir de propiedad reemplaza la reflexión de atributos para esa clave. Otros valores devueltos
Las claves todavía utilizan los atributos de datos predeterminados.

Cuando los enlaces de propiedad apuntan a un elemento personalizado autónomo (como `<my-toggle>`)
Eso aún no está definido, el
La motora espera a que se defina antes de leer y asignar valores. Esto mantiene
Una tarea temprana: ocultar el setter eventual de la componente. Se vuelve a verificar el DOM.
Propiedad y actualizaciones pendientes después de la espera. Las asociaciones solo de atributos pueden reflejar
Valores antes de que el elemento personalizado se defina. Defina elementos incorporados personalizados (como
`<input is="my-input">`) antes de habilitar los enlaces de propiedad; su definición personalizada
El nombre no está disponible de manera fiable desde el DOM.

## Mantener los eventos de la aplicación en el adaptador de componentes

El Motor conecta el estado nativo con el DOM. No implementa el framework.
Unión bidireccional o despacho de `input`, `change`, `ionChange` u otro componente
Eventos. Las lecturas iniciales, las selecciones del usuario y las actualizaciones programáticas se llevan a cabo de acuerdo con…
El mismo camino de reflexión. Las lecturas concurrente utilizan la respuesta más reciente, y las respuestas
Para un contenedor que ya no existe, se ignoran los datos.

Mantener las notificaciones de la aplicación en la API de eventos existente del plugin. El adaptador
Para un control de formulario, un elemento personalizado o un framework, es el que decide cómo se trata ese evento nativo.
Actualiza el modelo de aplicación. Por ejemplo, el evento `tabSelected` de un plugin de pestañas.
Puede actualizar el estado de la pestaña seleccionada de la aplicación mientras el Motor se encuentra separado.
Refleja la selección actual en la propiedad `value` del fallback. No se debe
Lee el DOM a partir de ese controlador de eventos, esperando la actualización asincrónica del motor.
Se debe haber completado; utilice el payload documentado del evento del plugin en su lugar.

Un elemento personalizado puede reaccionar a un atributo reflejado a través de su
`attributeChangedCallback`, o aceptar una propiedad a través de su setter. Utilice eso.
Gancho para renderizar el valor actual. Los setters que emitan eventos de la aplicación conservan
Su propio comportamiento; el Motor ni suprime esos eventos ni inventa algo nuevo.
Forma de evento universal. Reflejar una propiedad no conecta por sí sola a
Framework form.

El Motor no invoca los setters nativos, se observan las propiedades del DOM para enviar valores.
De vuelta a la versión nativa, o acciones de reproducción. Se mantienen las características web a nativo del componente.
Evite los bucles de setter/event incondicionales.

En el proceso de desmontaje, los valores reflejados permanecen disponibles para el fallback web. El Motor
Elimina su marcador de estado de proyección, pero no restaura los datos de los componentes.

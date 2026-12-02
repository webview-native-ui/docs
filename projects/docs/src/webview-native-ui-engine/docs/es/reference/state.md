---
title: "Intención de presentación observable"
sourceRevision: "d47c8e0c2eb605531d72341cf829aff9f2b02390a6100655826e23108bb3e001"
---

# Observar el estado de la proyección

Estado de proyección que indica **dónde se debe presentar el componente**. Es
Independiente de su valor, como el estado de selección de una opción o una pestaña seleccionada.
Consulte [bindinges de valores](../configuration/values.md) para obtener información sobre esa conexión.

Por ejemplo, una barra de tabuladores permanece oculta inesperadamente después de cerrar un modal.
Inspecciona este atributo para distinguir una solicitud `web` restante de una solicitud `native`.
Solicitud cuya restauración aún está pendiente. Ayuda a diagnosticar la propiedad.
Se trata de una elección; no es una permisión para revelar la barra o descartar su imagen antes de tiempo.

Un registro de `NativeUIProjection` basado en un selector escribe lo que es de solo lectura.
Atributo `data-native-ui-destination` en su contenedor DOM actual:

| Valor    | Significado                                                                                         |
| -------- | ----------------------------------------------------------------------------------------------- |
| `native` | Se solicita una presentación nativa.                                                               |
| `web`    | Se solicita una presentación web, ya sea de forma explícita o debido a que una superposición registrada cubre el contenedor. |
| `none`   | No se solicita ninguna presentación.                                                                   |

Sin una notificación previa del destino, el inicio deriva la intención inicial de
Visibilidad de vista nativa; una vista oculta o ausente comienza con `none`. El plugin…
Luego, en los eventos de proyección, seleccione `native`, `web` o `none`. Cobertura de superposición
Cambia una solicitud nativa a Web; no sobrepasa una solicitud explícita.
`none`. El motor actualiza el atributo a medida que reconcilia la presentación y elimina
Se trata de cuando el contenedor se reemplaza o la registración se destruye. Reserve esto.
Atribuir el atributo al Motor, en lugar de establecerlo desde el código de la aplicación.

Esta es la **intención** de la presentación, no un reconocimiento de que existe un marco nativo o
La imagen ha terminado de dibujarse. La presentación web puede utilizar una imagen nativa almacenada en caché o la…
fallback interactivo existente, según la disponibilidad y la integración de la solución.
Política. No ocultes el fallback únicamente porque este atributo indica `native`:
La transferencia del motor mantiene la representación anterior hasta que la siguiente esté lista.

Utilice este atributo para diagnósticos y estados de la aplicación que no se sobrepasan.
Visibilidad. Continúe utilizando los eventos de proyección documentados para solicitar un cambio.
Consulte el [contrato de proyección](projection.md#projection-contract) para conocer los derechos de propiedad.
Reglas de fallback e interacción. Los atributos de snapshot internos no son adicionales.
APIs de estado público.

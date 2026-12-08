# Reportes SSLL móvil: qué se necesita de TI

App web instalable (PWA) para ver desde el celular (iPhone y Android) el catálogo de reportes de la Gerencia de Servicios Logísticos, el que está en el equipo de Teams **Reportes SSLL → General**.

- **Ingreso:** cada persona entra con su cuenta Arauco (Microsoft Entra ID).
- **Lectura:** la app lee los archivos con Microsoft Graph, en nombre de esa persona y con sus propios permisos de SharePoint. Solo lee: no escribe nada.
- **Datos:** no hay servidor propio ni base de datos. El sitio web solo entrega los archivos de la app (HTML, JS e íconos).

Solicitante: Arturo Quijada, Operaciones Portuarias.

## 1. Registrar la app en Entra ID

Entra ID → Registros de aplicaciones → Nuevo registro:

| Campo | Valor |
|---|---|
| Nombre | Reportes SSLL móvil |
| Tipos de cuenta | Solo cuentas de este directorio (Arauco, inquilino único) |
| URI de redirección | Plataforma **Aplicación de página única (SPA)**: `https://<dirección donde se publique>/` (con la barra final) |

Después, en **Permisos de API** → Microsoft Graph → **Delegados**:

| Permiso | Para qué |
|---|---|
| `User.Read` | Saber quién entra (correo), para mostrarle solo los reportes que le corresponden |
| `Sites.Read.All` | Leer el catálogo y los reportes del sitio `/teams/ReportesSSLL` |

- **Consentimiento:** conviene que un administrador dé el **consentimiento para la organización**, así nadie ve la pantalla de "pedir permiso".
- **Permisos delegados:** la persona solo puede leer lo que ya puede abrir hoy en Teams.
- **Sin secreto de cliente:** es un cliente público con PKCE (MSAL.js 3.28.1).

Lo que hay que devolverle a Arturo es el **Id. de aplicación (cliente)**. Va en `config.js` → `clientId`.

## 2. Publicar la carpeta en un sitio HTTPS

Se publica la carpeta completa, unos 360 KB de archivos estáticos:

```
index.html  config.js  msal-browser.min.js  manifest.webmanifest  sw.js
logo-arauco.png  icon-192.png  icon-512.png  icon-maskable-512.png  apple-touch-icon.png
```

(`LEEME-TI.md` no hace falta publicarlo).

- **Opción sugerida:** Azure Static Web Apps, plan gratuito. Da una dirección del tipo `https://<nombre>.azurestaticapps.net`. También sirve cualquier servidor web interno con HTTPS y certificado válido, siempre que sea accesible desde los celulares (también fuera de la red de Arauco).
- **No sirve SharePoint:** descarga los `.html` en vez de mostrarlos.
- La dirección final es la que va en la URI de redirección del punto 1.

## 3. Revisar el acceso condicional y Defender for Cloud Apps

- Si hay políticas de acceso condicional para celulares (dispositivo administrado, MFA), se aplican al iniciar sesión. Conviene revisar que no bloqueen una app web de inquilino único.
- La app llama directo a `graph.microsoft.com` y a las URLs de descarga de SharePoint. Si el proxy de Defender for Cloud Apps (`mcas.ms`) intercepta esas llamadas, la app no carga. Hoy ese proxy ya rompe el catálogo cuando se abre desde Teams en el navegador.

## Cómo se instala en el celular (para los usuarios)

- **iPhone:** abrir la dirección en **Safari** → Compartir → **Agregar a inicio**.
- **Android:** abrir la dirección en **Chrome** → menú ⋮ → **Instalar app** (o "Agregar a la pantalla principal").

Queda con su ícono y se abre a pantalla completa, como una app.

## Notas técnicas

- **Origen de los datos:** el catálogo sale del bloque `/*<DATOS>*/` de `General/Catalogo de Apps.html`, que ya genera el PC servidor. La app respeta las áreas, el orden, los tipos ocultos por área y la lista de accesos por persona (`_accesos` y `_excluidos`).
- **Cómo se abre cada tipo:**
  - Los reportes HTML se muestran dentro de la app, en un `iframe` aislado (`sandbox` sin `allow-same-origin`): el reporte no puede leer la sesión de la app.
  - Excel, Word y PDF se abren con su `webUrl` de SharePoint.
  - Los enlaces se abren aparte.
- **Para cambiar la app:** se editan los archivos y se sube `VERSION` en `sw.js` para que los celulares tomen la versión nueva.

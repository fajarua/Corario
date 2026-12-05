# Corario para iPhone: cómo publicarla gratis

Corario para iPhone es una app web instalable. Para que otros la usen, esta carpeta tiene que estar en internet con una dirección **https**. **GitHub Pages** lo hace gratis y sin mensualidad.

## Archivos que se suben

Sube estos archivos, con las carpetas tal como están:

- `index.html`
- `app.js`
- `app.css`
- `sw.js`
- `manifest.webmanifest`
- `catalogo.json`
- `apple-touch-icon.png`
- `icono-192.png`
- `icono-512.png`
- `icono-maskable-512.png`

La carpeta `herramientas/` y este archivo no hacen falta.

## Publicar la primera vez (unos 10 minutos)

1. Entra a https://github.com y crea una cuenta gratuita. El nombre de usuario será parte de la dirección. Por ejemplo, con el usuario `fajarua` la dirección queda `https://fajarua.github.io/corario/`.
2. Arriba a la derecha toca **+ › New repository**.
   - Nombre: `corario`
   - Marca **Public**
   - Toca **Create repository**.
3. En el repositorio nuevo toca **uploading an existing file**. Arrastra los archivos de la lista y la carpeta `iconos`, y luego toca **Commit changes**.
4. Ve a **Settings › Pages**.
   - En **Branch** elige `main` y la carpeta `/ (root)`.
   - Toca **Save**.
5. Espera 1 o 2 minutos. Arriba aparece la dirección: `https://TU-USUARIO.github.io/corario/`.

## Instalarla en el iPhone

1. Abre la dirección en **Safari**. Tiene que ser Safari, no Chrome.
2. Toca el botón **Compartir** (el cuadro con la flecha hacia arriba).
3. Elige **Agregar a pantalla de inicio** y luego **Agregar**.
4. Corario queda con su ícono. Después de abrirla una vez con internet, funciona sin conexión.

Comparte esa dirección en el grupo de WhatsApp para que los hermanos con iPhone la instalen. También sirve en Android y en computadores.

## Agregar canciones nuevas para todos

Hay dos caminos, y se pueden usar los dos.

**A. Archivo de la base (igual que en Android).** En el editor (`Editor-Corario.html`) toca **Exportar base para WhatsApp** y envía el archivo al grupo. En el iPhone se hace así:

1. En WhatsApp, abrir el archivo y tocar **Compartir › Guardar en Archivos**.
2. En Corario, ir a **Respaldo › Restaurar o cargar base**.

**B. Actualizar la página, y le llega a todos solos.**

1. En el editor, toca **Más… › Exportar catálogo para la app**.
2. Reemplaza `catalogo.json` en GitHub: abre el archivo, toca el ícono de lápiz o elige **Add file › Upload files** y sube el nuevo.
3. En `app.js` sube en 1 el número de `VERSION_CATALOGO`.
4. En `sw.js` cambia `VERSION`, por ejemplo de `corario-1.0.0` a `corario-1.0.1`.

La próxima vez que cada iPhone abra Corario con internet, recibirá las canciones nuevas. No se pierde nada de lo que cada persona tiene, y las canciones que alguien editó no se tocan.

Si prefieres, pásale los archivos a Claude y él hace estos cambios.

## Probar en el computador

En esta carpeta abre PowerShell y ejecuta:

```powershell
python -m http.server 8766
```

Luego abre http://localhost:8766 en el navegador.

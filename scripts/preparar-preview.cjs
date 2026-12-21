// Prepara exclusivamente la salida de una Deploy Preview. Nunca modifica las fuentes.
const fs = require("node:fs");
const path = require("node:path");

if (process.env.CONTEXT !== "deploy-preview") {
  throw new Error("Se requiere el contexto deploy-preview.");
}

for (const [directory, title] of [
  ["aviso-legal", "Aviso legal"],
  ["privacidad", "Política de privacidad"],
]) {
  const file = path.join("dist", directory, "index.html");
  let html = fs.readFileSync(file, "utf8");
  const article = `<article class="pagina-legal" aria-labelledby="titulo-legal">
    <div class="contenedor contenido-legal">
      <p class="etiqueta-seccion">Vista previa</p>
      <h1 id="titulo-legal">${title}</h1>
      <p>La información legal estará disponible cuando se complete su revisión.</p>
    </div>
  </article>`;
  if (!/<article\b[\s\S]*?<\/article>/.test(html)) {
    throw new Error(`No se encontró el artículo legal en ${file}`);
  }
  html = html.replace(/<article\b[\s\S]*?<\/article>/, article);
  fs.writeFileSync(file, html);
}

function preparePage(file) {
  let html = fs.readFileSync(file, "utf8");
  if (!/<meta\s+name="robots"\s+content="noindex, nofollow"\s*\/>/i.test(html)) {
    throw new Error(`Falta noindex, nofollow en ${file}`);
  }
  if (/<form\b/i.test(html)) {
    throw new Error(`No se permiten formularios en la vista previa: ${file}`);
  }
  // Mantiene la presentación de los enlaces y desactiva destinos externos y canales reales.
  html = html.replace(/<a\b[^>]*>/gi, (tag) => {
    if (!/\bhref="(?:https?:|mailto:|tel:)/i.test(tag)) return tag;
    return tag.replace(/\s+href="[^"]*"/i, ' role="link" aria-disabled="true"');
  });
  fs.writeFileSync(file, html);
}

for (const file of [
  "dist/index.html",
  "dist/contacto/index.html",
  "dist/sesiones-online/index.html",
  "dist/aviso-legal/index.html",
  "dist/privacidad/index.html",
]) preparePage(file);

fs.writeFileSync("dist/_headers", "/*\n  X-Robots-Tag: noindex, nofollow\n");

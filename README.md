# NAYIRU

Catálogo artesanal en español, generado con Astro. Las fichas y fotos públicas se generan desde el repositorio. Las consultas abren WhatsApp al +54 353 656 9598. Cada ficha incluye su nombre en el mensaje sugerido.

## URLs del catálogo

| Vista | Ejemplo |
| --- | --- |
| Catálogo | `/es/shop/` |
| Categoría | `/es/shop/categoria/pulseras/` |
| Colección | `/es/shop/coleccion/joyeria/` |
| Etiqueta o material | `/es/shop/etiqueta/mostacillas/` |
| Página de una vista | `/es/shop/coleccion/joyeria/pagina/2/` |
| Ficha de producto | `/es/shop/categoria/medicinas/rape-samsara-20g/` |

Cada vista se publica con hasta 20 piezas por página. La búsqueda (`q`) y el orden (`sort`) viajan en la URL y se aplican en el navegador. Los enlaces anteriores con `?collection=` siguen abriendo la colección o categoría correspondiente.

Los enlaces desde el catálogo pueden incluir `desde` con la vista de origen. **Volver a la tienda** usa esa vista, incluso al abrir una pieza relacionada. Los enlaces canónicos de las fichas y los que se comparten por WhatsApp usan la URL de producto de la tabla.

Los enlaces anteriores con el identificador inmediatamente después de `/es/shop/` redirigen a la ficha dentro de su categoría.

## Desarrollo

Requiere Node.js 24.

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

En desarrollo, abre `http://localhost:4321/`. El resultado de producción se escribe en `dist/`.

## Editar piezas en Pages CMS

1. Abre **Administrar catálogo** en el pie de página e inicia sesión con GitHub. Si Pages CMS todavía necesita acceso, instala su GitHub App para el repositorio `itsJASPERr/nayiru-store`. [Editor de piezas](https://app.pagescms.org/itsJASPERr/nayiru-store/main/collection/products)
2. Abre la rama `main` y selecciona **Piezas**. El editor toma los campos de [`.pages.yml`](.pages.yml). Cada ficha se guarda como un archivo JSON en [`content/products/`](content/products/) y las fotos se guardan en `media/products/`.
3. Guarda como **Borrador** mientras preparas la ficha y cambia el estado a **Publicada** cuando esté lista. El primer producto publicado sustituye la selección de referencia editorial. El compilado incluye las fichas visibles y las fotos que utilizan.
4. Conserva el identificador de URL de una pieza publicada para que siga funcionando su enlace. Las consultas usan el número configurado en [`src/lib/site.ts`](src/lib/site.ts).
5. En **Disponibilidad**, elige **En stock**, **Sin stock** o **Disponible a pedido**. Puedes indicar **Unidades en stock** cuando conozcas la cantidad. Las piezas publicadas sin una disponibilidad indicada aparecen como **Disponible a pedido**.

## GitHub Pages

El sitio se publica en la raíz de [nayiru.life](https://nayiru.life/). El workflow **GitHub Pages** valida y construye el sitio con cada cambio en `main`, incluidos los guardados en Pages CMS. El despliegue publica el contenido de `dist/`.

GitHub Pages requiere un plan compatible para un repositorio privado. El sitio publicado en GitHub Pages es público. El repositorio puede conservar su visibilidad privada con un plan compatible. [Documentación de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

El mapa del sitio reúne la portada, el catálogo y las fichas visibles. [Sitemap XML](https://nayiru.life/sitemap.xml)

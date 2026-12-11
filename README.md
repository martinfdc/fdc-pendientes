# FDC · Pendientes — v1.4

[Instalar o abrir](https://martinfdc.github.io/fdc-pendientes/)

En iPhone, abrí el enlace en Safari, tocá Compartir y Agregar a pantalla de inicio. En Windows usá Instalar en Edge o Chrome. En Mac usá Agregar al Dock en Safari o Instalar en Chrome.

Abrí la app instalada con internet y esperá la marca «Disponible sin conexión». Tocá el indicador para verificar de nuevo y recuperar recursos faltantes. Si el sistema borra todos los datos, abrí la app con conexión para recuperar la copia local.

En Android, Chrome → menú → Instalar aplicación o Agregar a pantalla principal. También aparece un botón de instalación cuando el navegador lo permite. Abrir el archivo HTML directamente no instala la app: requiere HTTPS o localhost para pruebas.

Una línea por metro equivale a un milímetro por metro. La tabla combina ejemplos orientativos y referencias documentales identificadas. El cálculo usa distancia horizontal, pendiente y sentido. Una pendiente negativa invierte el sentido seleccionado.

## Tuberías y cielo falso

Configura hueco bajo losa, diámetro exterior real, longitud, pendiente descendente, separación superior y reserva de montaje sobre el cielo. El esquema muestra eje inicial, holgura final e invasión del cielo. Incluye longitud máxima geométrica, referencias PVC Tigre Bolivia editables, ejemplos y copia del resultado.

Unidades: H, G, R y D en cm; L en m; pendiente S en porcentaje numérico (2 significa 2 %).

Caída en cm = L × S. Eje inicial bajo losa = G + D/2. Borde inferior final = G + D + L × S. Holgura final = H − G − D − L × S. Margen útil = holgura − R. Longitud máxima = (H − R − G − D)/S si S > 0 y el tubo cabe al inicio.

Ejemplo: hueco 30 cm, diámetro exterior 70 mm, separación 0, pendiente 2 %, recorrido 8 m, reserva 0 → eje inicial 3,5 cm bajo losa y 26,5 cm sobre cielo; caída 16 cm; holgura final 7 cm; longitud máxima 11,5 m. A 12 m invade 1 cm el cielo.

Es un tramo recto, con diámetro como altura vertical aproximada para pendientes pequeñas (entrada limitada a 10 %), sin campanas, codos, cruces ni aislamiento. La reserva se mide sobre la cara superior del cielo. La holgura geométrica no confirma viabilidad de montaje ni capacidad hidráulica. Los DN no son diámetros exteriores universales.

## Terrazas con porcelanato adherido

Comparación de desniveles con 0,5 / 1 / 1,5 / 2 %. El 0,5 % es un escenario comparativo, no una recomendación general. Cada opción permite pasar a la calculadora descendente.

- [RENISDA julio 2011, §3.6, punto 4, p. 271](https://sihita.org/wp-content/uploads/2022/05/REG-Ins-Sanitarias-jul2011.pdf#page=272): terrazas y patios, mínimo 1 %. Confirmar edición y exigencias locales vigentes.
- [Century, área técnica](https://www.century-ceramica.it/en/area-tecnica/): mínimo 1,5 % para exteriores, formar pendiente en soporte.
- [Schlüter, sistema de balcón A.1](https://eu.schluter.com/en-DE/balcony-assembly-a-1-covering-assembly-with-bonded-waterproofing-10201.html): soporte con pendiente 1,5–2 %.
- [Tigre Bolivia, catálogo desagüe](https://tigrecombr-prod.s3.amazonaws.com/tigre.com.bo/files/catalogos-tecnicos/2019-09/Linea%20Desague.pdf): dimensiones de referencia de tuberías.

Revisión documental: 11/12/2026. El acabado antideslizante no autoriza reducir pendientes. No se aplica un incremento numérico automático por textura de madera. Verificar producto y sistema exactos, ejecución, drenaje y accesibilidad. Las fuentes externas necesitan internet; los criterios resumidos se conservan sin conexión.

## Publicación y actualizaciones

Conservá la dirección y todos los archivos. No cambies id, scope o start_url del manifiesto para actualizar una instalación existente. La caché v4 incluye HTML, scripts, manifiesto e iconos. Al activar, elimina las cachés antiguas de esta app y recarga las ventanas existentes una vez para migrar también versiones antiguas. Se buscan cambios al abrir, recuperar conexión y volver a primer plano. Los valores válidos de tuberías y recorrido de terraza se guardan localmente.

Para publicar cambios, actualizá la versión de caché en sw.js junto con los recursos, en una sola publicación. El service worker se activa después de descargar y verificar todos los recursos esenciales.



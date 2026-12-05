# Maps PUCP

Aplicación académica para el curso de Análisis y Diseño de Algoritmos. Representa un sector del campus como un grafo ponderado y permite encontrar rutas mínimas entre sus ubicaciones.

## Funciones

- Mapa con 14 destinos, 13 cruces y 30 senderos bidireccionales.
- Selección de origen y destino desde el mapa o el buscador.
- Sugerencias por prefijo, sin distinguir mayúsculas y tildes, mediante búsqueda binaria sobre un catálogo ordenado.
- Cálculo y reconstrucción de la ruta mínima con Dijkstra y montículo mínimo.
- Distancia total, itinerario, intercambio de extremos y recálculo al cambiar la selección.
- Mismo origen y destino: distancia cero. Si no hay conexión, no se dibuja un recorrido.
- Zoom, uso con teclado e interfaz adaptable a escritorio y móvil.

## Ejecutar

Requisito: Node.js 22 o posterior. Verificado con Node.js 24.16.0 y npm 11.13.0. Desde la carpeta que contiene el proyecto:

```powershell
cd maps-pucp
npm start
```

Abrir **http://127.0.0.1:4173** y mantener la terminal abierta. Detener con Ctrl+C. No se necesita instalar dependencias para ejecutar la aplicación. Si el servidor ya está abierto, recargar la página. No abrir `index.html` directamente: los módulos ES y el JSON requieren HTTP.

Para otro puerto: `$env:PORT=4197; npm start`.

## Demostración

La selección inicial es Estudios Generales Ciencias · E / Biblioteca Central: **215 m ficticios**. Probar `SECCIÓN QUÍ` para ver la normalización del buscador, seleccionar dos puntos mediante ◎ e intercambiar los extremos. Elegir el mismo punto en ambos campos produce 0 m.

Guion de exposición: `docs/DEMOSTRACION.md`.

## Arquitectura

| Responsabilidad | Archivo | Complejidad |
|---|---|---|
| Construcción y validación del grafo | `src/graph/graph.js` | Tiempo y espacio O(V+E) |
| Montículo mínimo binario | `src/algorithms/paths/min-heap.js` | Inserción/extracción O(log H), espacio O(H) |
| Dijkstra y reconstrucción | `src/algorithms/paths/dijkstra.js` | O(V+(V+E) log(E+2)); O((V+E) log V) en grafos simples; espacio O(V+E) |
| MergeSort | `src/algorithms/search/sorts.js` | O(n log n) tiempo, O(n) espacio auxiliar |
| Búsqueda binaria lower-bound y coincidencias | `src/algorithms/search/prefix.js` | O(log n + k) comparaciones, salida O(k) |
| Catálogo y normalización | `src/features/locations/catalog.js` | Normalización y una ejecución de MergeSort al crear el catálogo |
| Consulta de ruta según los extremos | `src/features/routing/routes.js` | Una ejecución de Dijkstra |
| Mapa e interacción | `src/ui/map.js`, `src/ui/search.js` | Dibujan resultados y emiten eventos |
| Inicio y estado común | `src/main.js` | Origen, destino y modo de selección |

Los algoritmos son independientes del DOM. Dijkstra acepta pesos no negativos, descarta prioridades obsoletas y conserva los IDs de tramo en la reconstrucción. El catálogo normaliza los nombres con NFD, eliminación de marcas diacríticas, minúsculas y trim. MergeSort ordena una sola vez al crear el catálogo, usando un comparador lexicográfico de claves normalizadas. No modifica la entrada y conserva el orden relativo de claves iguales. El catálogo ordenado se reutiliza en todas las consultas, sin ejecutar un segundo ordenamiento ni comparar listas en producción.

Las sugerencias utilizan el resultado de MergeSort. La búsqueda binaria encuentra la primera clave mayor o igual al prefijo y recorre desde allí las coincidencias consecutivas con `startsWith`. Una consulta vacía muestra el catálogo completo. Las complejidades de ordenamiento y búsqueda consideran comparaciones de claves de costo constante; para cadenas largas se añade el costo de comparar caracteres. No se reportan benchmarks.

## Plano y datos

El plano proporcionado se conserva en `docs/mapaPUCP-PABELLONES.pdf`, adaptación Oficina de Comunicaciones FCAC-PUCP / 2023. Se digitalizó el sector central con destinos identificables y caminos alternativos. La imagen completa permanece como referencia visual; la red interactiva corresponde únicamente al sector indicado.

**Las conexiones son esquemáticas y todas las distancias son ficticias.** El plano no permite verificar una escala ni certificar transitabilidad. No hay distancias medidas ni estimadas como reales. La aplicación no debe usarse como guía de navegación real. No se recibió una rúbrica separada ni una propuesta adicional; el enunciado original está en `docs/ENUNCIADO.txt` y describe los objetivos generales del proyecto.

Para ampliar la red, editar `data/campus.json`:

1. Añadir nodos con `id`, `name`, `x`, `y` y `type` (`location` para destinos buscables, `junction` para cruces). Opcionalmente, `code` identifica un marcador.
2. Añadir tramos con IDs únicos, `from`, `to`, `distance` no negativa, `bidirectional` y `distanceType`.
3. Mantener las coordenadas del render de 1548 × 1095, con vista del campus `0 0 1548 840`. Usar cruces intermedios para curvas; cada tramo se dibuja como segmento recto.
4. Conservar la identificación de distancias ficticias. Para incorporar mediciones reales, documentar método, fecha y fuente y actualizar los avisos.
5. Ejecutar las pruebas y ajustar el guion si cambia la red.

## Pruebas

```powershell
npm test
npm ci
npx playwright install chromium
npm run test:browser
```

Las pruebas de lógica usan Node sin dependencias. Playwright es una dependencia de desarrollo. La configuración respeta `PORT` para el servidor y la URL. Para un puerto alternativo y un directorio de resultados nuevo:

```powershell
$env:PORT=4197
npx playwright test --output=test-results-sector-central
```

Resultados reales y límites: `docs/VALIDACION.md`. Capturas: `docs/desktop.png` y `docs/mobile.png`.

## Desarrollo previsto

Los cierres y reaperturas se implementarán al final, con restablecimiento, comparación entre ruta actual y base, y pruebas de desvíos y aislamiento. Quedan pendientes las verificaciones con Floyd–Warshall y fuerza bruta que requiere el enunciado final. Esta versión integra el mapa, Dijkstra, MergeSort y búsqueda binaria por prefijo.

El proyecto es estático, sin backend, GPS, persistencia ni servicios externos. La copia distribuible se entrega como `maps-pucp.zip`.

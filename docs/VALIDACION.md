# Validación de Maps PUCP

Fecha: 1 de diciembre de 2026 (America/Lima).

## Entorno y resultados

Windows, PowerShell, Node.js 24.16.0, npm 11.13.0 y Chromium mediante Playwright.

| Comando o comprobación | Resultado |
|---|---|
| `npm test` | 8 pruebas aprobadas, 0 fallos, 0 omitidas |
| `$env:PORT=4203; npx playwright test --output=test-results-mergesort` | 5 pruebas aprobadas, 0 fallos; 15,9 segundos de duración de suite |
| Revisión visual de `desktop.png` y `mobile.png` | Mapa del sector central, buscador, distancia e itinerario; sin controles de cierres |

La ejecución del navegador se realizó con autorización del sistema fuera del entorno restringido, usando un puerto alternativo para no detener un servidor existente. La duración de la suite no constituye un benchmark de algoritmos.

## Pruebas de lógica

1. Montículo mínimo: prioridades repetidas, extracción ordenada, vacío e inserciones intercaladas.
2. Grafo: identificadores, extremos y pesos válidos; rechazo de consultas a nodos desconocidos.
3. Dijkstra en un grafo pequeño con resultados conocidos: mejora de prioridades, pesos cero, empates, aristas dirigidas y destino desconectado.
4. Ruta inicial de 215 m ficticios, selección incompleta y origen igual al destino.
5. Sector central: 14 destinos, 30 senderos y conectividad de todos los destinos; continuidad, sentido y suma de pesos de los recorridos.
6. Catálogo ordenado y búsqueda binaria: mayúsculas, tildes, espacios, consulta vacía y ausencia de coincidencias.
7. MergeSort frente a un orden esperado independiente: 36 entradas que incluyen vacíos, repetidos, tildes, orden ascendente/descendente y datos seudoaleatorios con semilla 20261201. Se comprueban estabilidad y ausencia de mutaciones.
8. Lower-bound: primera posición entre duplicados, extremos, entrada vacía y bloque consecutivo de coincidencias.

## Pruebas de navegador

1. Buscador de ambos extremos, sugerencias, normalización, teclado y eliminación del recorrido al editar una selección.
2. Selección en el mapa, intercambio de extremos y distancia cero al elegir la misma ubicación.
3. Recuento de ubicaciones y senderos, ausencia de controles de cierres y navegación Aulario / Arte y Diseño y Puerta principal / Biblioteca CIA.
4. Carga sin excepciones JavaScript ni respuestas HTTP de error, zoom, capturas de escritorio y móvil y flujo de búsqueda móvil.
5. Sugerencias alfabéticas: Aulario y ambas bibliotecas en el orden esperado, consulta con tildes y selección de la primera coincidencia mediante Enter.

Las capturas se regeneraron para esta versión con viewport de escritorio de 1280 × 720 y móvil de 390 × 844. El plano móvil admite desplazamiento horizontal dentro de su contenedor.

## Límites

Solo se verificó Chromium y un viewport móvil, no otros navegadores ni dispositivos físicos. Las pruebas validan el software sobre datos de demostración, no la transitabilidad real ni mediciones del campus.

Los cierres, la comparación de escenarios y los algoritmos previstos en el README no forman parte de las pruebas de esta versión.

## Presentación de la interfaz

El HTML se organizó con sangría, comentarios por secciones y encabezados accesibles. La hoja de estilos se separó en variables, navegación, distribución, controles, resultados, mapa, itinerario y adaptación móvil. Se eliminaron estilos sin uso. Las cinco pruebas de navegador se ejecutaron con el catálogo ordenado; las capturas actuales corresponden a esta presentación y se inspeccionaron visualmente. Las rutas y los datos del mapa conservan su comportamiento. El buscador integra MergeSort y búsqueda binaria.

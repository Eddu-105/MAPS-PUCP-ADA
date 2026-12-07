# Maps PUCP

Aplicación académica estática en HTML, CSS y JavaScript con módulos ES. Integra selección en mapa y buscador, rutas mínimas y simulación de cierres bidireccionales. No necesita claves, servidor de datos ni servicios externos.

## Ejecutar

Requisito: Node.js 22 o posterior (verificado con Node 24.16.0 y npm 11.13.0).

En PowerShell, desde la carpeta que contiene el proyecto:

```powershell
cd maps-pucp
npm start
```

Abrir **http://127.0.0.1:4173** en el navegador. Mantener la terminal abierta; detener con Ctrl+C. No abrir `index.html` directamente: `fetch` y los módulos requieren HTTP. Para ejecutar la aplicación no hace falta instalar dependencias. Para cambiar el puerto: `$env:PORT=4180; npm start`.

## Datos y alcance

El plano entregado por el usuario se conserva en `docs/mapaPUCP-PABELLONES.pdf`. Su pie indica adaptación Oficina de Comunicaciones FCAC-PUCP / 2023. Se renderizó en `data/campus.png` y se revisó visualmente para identificar nombres y disposición. Se digitalizó el campus representado en el plano completo: 49 destinos, 26 cruces y 88 tramos bidireccionales. Incluye los 23 pabellones identificados por letras, los 17 espacios numerados, siete puertas, un punto exterior de referencia de la Huaca y el acceso a la zona deportiva. Los códigos de pabellón se muestran sobre los puntos del mapa; P1–P5 y V1–V2 identifican puertas peatonales y vehiculares, y HU/DP las dos referencias adicionales. Las coordenadas son posiciones gráficas sobre el plano, no coordenadas geográficas ni mediciones.

**La conectividad es un escenario de demostración y todas las distancias son ficticias.** El documento no aporta escala verificable ni información suficiente para certificar senderos transitables. No hay distancias medidas ni estimadas como reales. Los accesos se simplifican como puntos próximos a los pabellones; los cruces, enlaces y pesos son decisiones reversibles en JSON. No sirve como guía de navegación real o de accesibilidad. No se recibió una propuesta adicional, una rúbrica separada ni un sector marcado; se siguió el enunciado adjunto y se amplió la cobertura a todo el plano con caminos alternativos. El PDF se trató como referencia de datos, no como instrucciones de ejecución.

## Uso

- Buscar un nombre por prefijo, sin distinguir mayúsculas ni tildes. Vaciar el campo muestra todo el catálogo; escribir algo invalida la selección previa y elimina la ruta hasta elegir una sugerencia. Pulsar Enter selecciona la primera; flechas permiten navegar; Escape cierra la lista.
- Pulsar ◎ junto a origen o destino y elegir un punto del mapa. Después de seleccionar, el modo alterna al otro extremo. Los puntos admiten Tab y Enter/Espacio y muestran su nombre al pasar el cursor.
- Cerrar un tramo mediante su casilla o pulsando su línea. Tab y Enter/Espacio funcionan también en los tramos. El identificador es el mismo en JSON, grafo, casilla y SVG. El cierre elimina ambos sentidos porque comparten ese ID.
- Al cambiar los extremos o los cierres se recalcula con Dijkstra. El resumen muestra únicamente la distancia del recorrido disponible y el mapa lo dibuja en verde. Un clic sobre un sendero lo cierra en ambos sentidos y lo marca en rojo; otro clic lo reabre.
- Si el destino queda desconectado, se elimina el recorrido y el itinerario y se informa que no hay conexión. Origen igual a destino produce 0 m incluso aislado.
- Restablecer reabre todos los senderos sin cambiar origen y destino. El zoom permite ampliar y desplazarse mediante las barras de la vista.
- “Verificar escenario actual” ejecuta Floyd–Warshall una vez sobre una instantánea de los cierres y compara Dijkstra para los 5.625 pares ordenados. No se usan los resultados de Floyd para sustituir el cálculo interactivo. Cambiar el escenario invalida el mensaje de verificación anterior.

## Guion de demostración

1. Iniciar la aplicación. Origen **Estudios Generales Ciencias · E**, destino **Biblioteca Central**: **215 m** ficticios. Ruta T12, T06, T05, T04.
2. Escribir `ESTUDIOS GENERALES CI` y `BIBLIÓTECA CEN` y seleccionar las sugerencias para reproducirla desde el buscador. Repetir con los puntos del mapa usando los controles ◎.
3. Cerrar **T05** (Cruce Biblioteca / Cruce Tontódromo): el tramo se marca cerrado y la ruta disponible pasa por el corredor sur, **500 m**.
4. Cerrar además **T18**: se conserva una ruta por el corredor norte. Pulsar “Verificar escenario actual”: 5.625/5.625 pares coinciden para exactamente esos cierres.
5. Cerrar **T04**, el acceso a Biblioteca Central: destino desconectado y desaparece la ruta verde. Intercambiar extremos para comprobar que el cierre afecta ambos sentidos.
6. Reabrir T04: reaparece una ruta. Pulsar Restablecer: se recuperan 215 m. Intercambiar de nuevo si se invirtieron extremos.
7. Elegir el mismo punto como origen y destino: 0 m. Buscar `SECCIÓN QUÍ` y después `ZZZ` para demostrar normalización y ausencia de coincidencias.

## Organización y algoritmos

Los algoritmos son funciones sin DOM. `src/main.js` mantiene el estado común `{origin, destination, closed, pick}` y conecta las vistas. Los módulos de interfaz reciben resultados y eventos; `data/campus.json` contiene el mapa y el catálogo de destinos se deriva de sus nodos, evitando duplicación.

| Responsabilidad | Implementación | Tiempo | Espacio auxiliar |
|---|---|---|---|
| Construcción y validación del grafo | `src/graph/graph.js` | O(V+E) | O(V+E) |
| Montículo mínimo binario | `src/algorithms/paths/min-heap.js` | push/pop O(log H) | O(H) |
| Dijkstra y reconstrucción por predecesores e ID de tramo | `src/algorithms/paths/dijkstra.js` | O(V+(V+E) log(E+2)) con entradas obsoletas en heap; O((V+E) log V) en grafos simples | O(V+E) |
| Floyd–Warshall, programación dinámica por vértice intermedio | `src/algorithms/paths/floyd-warshall.js` | O(V³) | O(V²) |
| MergeSort explícito y estable | `src/algorithms/search/sorts.js` | O(n log n) | O(n) |
| QuickSort explícito de tres vías, pivote central | `src/algorithms/search/sorts.js` | Promedio O(n log n), peor O(n²) | Esta variante con arreglos: promedio O(n), peor O(n²) por arreglos retenidos en recursión |
| Búsqueda binaria lower-bound y recorrido consecutivo | `src/algorithms/search/prefix.js` | O(log n + k) | O(k) salida |
| Normalización y comparación de ambos catálogos | `src/features/locations/catalog.js` | Normalizar O(L); ordenamientos según tabla | O(n+L) más ordenamientos |
| Ruta con los cierres actuales | `src/features/routing/routes.js` | Una ejecución de Dijkstra | Según Dijkstra |
| Fuerza bruta de caminos simples, solo en pruebas | `tests/brute-force.js` | Factorial en grafo completo pequeño sin arcos paralelos, con coste de exploración por adyacencia | O(V) pila y visitados |

Las complejidades de ordenamiento y búsqueda consideran comparaciones de claves de costo constante; para cadenas largas se añade su costo. La clave común es NFD, eliminación de marcas diacríticas, minúsculas y trim; se compara por orden lexicográfico JS (`<`/`>`), no por una colación regional. Ambos sorts conservan el orden relativo de claves iguales y se comparan sobre la misma entrada, sin mutarla. El buscador ejecuta lower-bound para encontrar la primera posición posible y recorre únicamente el bloque consecutivo de coincidencias. No se reportan benchmarks ni se infiere rendimiento a partir de la duración de las pruebas.

Dijkstra acepta pesos no negativos, admite entradas repetidas en la cola y descarta las obsoletas. Floyd usa el mínimo de los arcos paralelos. El constructor valida IDs únicos, extremos existentes, coordenadas finitas y pesos no negativos. Los pesos cero, arcos unidireccionales, empates y desconexiones están cubiertos por pruebas. No se exige un recorrido específico ante empates: se valida distancia, continuidad, sentido y ausencia de tramos cerrados.

## Ampliar el mapa

Editar `data/campus.json` sin modificar algoritmos:

1. Añadir un nodo a `nodes` con `id` único, `name`, `x`, `y` y `type` (`location` para un destino buscable o `junction` para un cruce). Ejemplo: `{"id":"nuevo","name":"Nuevo pabellón","x":700,"y":500,"type":"location"}`.
2. Las coordenadas siguen el sistema del render de 1548 × 1095 píxeles; el mapa interactivo muestra `viewBox: "0 0 1548 840"`. Colocar los accesos sobre el camino, no necesariamente en el centro del edificio.
3. Añadir a `edges` un ID único, `from`, `to`, `distance` en metros, `bidirectional` y `distanceType`. Ejemplo: `{"id":"T31","from":"nuevo","to":"c4","distance":25,"bidirectional":true,"distanceType":"ficticia"}`. Un arco direccional usa `bidirectional:false` (la interfaz actual describe cierres de la red bidireccional de esta demo).
4. Para caminos con curvas, añadir cruces intermedios; cada tramo se dibuja como segmento recto. Evitar enlaces que atraviesen edificios o creen intersecciones visuales sin nodo compartido.
5. Si se incorporan mediciones reales, registrar su método, fecha, fuente y tipo en los datos, y actualizar los avisos de demo de la interfaz y este README. No convertir pesos ficticios en “medidos” por cambiar la etiqueta.
6. Ejecutar las pruebas y ajustar los valores esperados del guion si se cambia la red. No eliminar las comprobaciones de corrección para hacerlas pasar.

## Pruebas reproducibles

```powershell
npm test
npm ci
npx playwright install chromium
npm run test:browser
```

`npm test` usa el runner integrado de Node sin dependencias. Playwright es solo una dependencia de desarrollo; el lockfile fija la versión instalada. La suite de navegador inicia y detiene su propio servidor, o reutiliza uno existente en 4173. Los pantallazos reproducibles quedan en `docs/desktop.png` y `docs/mobile.png`. Los resultados reales y las incidencias resueltas se documentan en `docs/VALIDACION.md`.

La comprobación por fuerza bruta está limitada a grafos de seis nodos, nunca se importa en producción. Se prueban 32 grafos seudoaleatorios con semilla 20261130, cada uno con y sin cierres: 2.304 pares. En el campus se prueban 5 escenarios fijos de 5.625 pares: 28.125 comparaciones de Dijkstra contra Floyd–Warshall y validación de los caminos reconstruidos.

## Entrega y límites

No hay backend, autenticación, GPS, persistencia de cierres ni datos en tiempo real: recargar inicia la demostración sin cierres. Todo se ejecuta localmente y puede alojarse como archivos estáticos conservando rutas relativas. No se desplegó un servicio público: la entrega solicitada es el proyecto local reproducible. Las capturas son evidencia de QA, no sustituyen la aplicación interactiva. La versión actual muestra solo el recorrido disponible, según la preferencia de presentación solicitada. Queda pendiente validar la red y medir distancias si se quiere usar para orientación real.

## Ampliación del campus (30/11/2026)

La ampliación añade corredores norte, oeste y este y rutas entre extremos como Puerta peatonal Urubamba / Facultad de Artes Escénicas, CETAM / Puerta N° 8 y Aulas Móviles C / CEPREPUC. Los 49 destinos están conectados y admiten selección desde el mapa o el buscador. La prueba de cobertura exige todos los códigos del plano, verifica conectividad y comprueba alternativas al cerrar un corredor en rutas entre extremos. Los nuevos pesos son ficticios de demostración, no conversiones a metros a partir del plano. Las puertas vehiculares se incluyen como referencias del plano, sin afirmar acceso peatonal autorizado. La Huaca se representa mediante una referencia exterior; no se propone ingresar al área arqueológica.

Para probar en otro puerto si 4173 está ocupado: `$env:PORT=4193; npx playwright test --output=test-results-campus-final`. El puerto de Playwright y su servidor se configuran con la misma variable. Los cierres de la demostración original siguen produciendo 215 m, 500 m y 710 m respectivamente.

## Restauración verificada

El 6 de diciembre de 2026 se recuperó la versión completa del campus: 49 destinos y 88 senderos, con cálculo de rutas, cierres, reaperturas y algoritmos de verificación. Se ejecutaron de nuevo las pruebas de lógica y navegador. El registro está en `docs/VALIDACION.md`. La copia actual se distribuye en `maps-pucp.zip`.

## Evidencias del proyecto

La sección **Evidencias** de la aplicación muestra el benchmark real, los casos CP-01 a CP-05 con esperado frente a obtenido y los resultados de navegador. La metodología, límites y tablas completas se encuentran en [docs/EVIDENCIAS.md](docs/EVIDENCIAS.md).

```powershell
npm ci
npx playwright install chromium
npm run evidence:generate
npm test
npm run test:browser
npm run evidence:report
npm run evidence:capture
```

`npm run benchmark` genera mediciones de tiempo y memoria para 100, 500, 1.000 y 5.000 nodos; `npm run test:stress` prueba ese volumen. Floyd–Warshall se mide hasta 500 nodos y sus tamaños mayores se registran como omitidos. La fuerza bruta sigue limitada a pruebas pequeñas. Las evidencias son archivos de ejecuciones reales, no se recalculan al cambiar un sendero desde la interfaz.

Datos: `data/evidence/benchmark.json`, `benchmark.csv`, `acceptance.json` y `browser.json`. Capturas y salidas: `docs/evidence/`. El generador del informe comprueba que los cinco casos, sus capturas y las pruebas de navegador existan antes de generar el reporte.

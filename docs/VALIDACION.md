# Registro de validación

Fecha: 30 de noviembre de 2026 (America/Lima).

Entorno: Windows, PowerShell, Node.js 24.16.0, npm 11.13.0. Aplicación sin dependencias de producción; pruebas de navegador con Playwright y Chromium headless instalados mediante el lockfile. Plano PDF renderizado con PyMuPDF y revisado visualmente.

## Resultados reales

| Comando o verificación | Resultado |
|---|---|
| `npm install` | 3 paquetes de desarrollo instalados; auditoría: 0 vulnerabilidades al ejecutar |
| `npm test` | 9 pruebas aprobadas, 0 fallos, 0 omitidas |
| `npx playwright install chromium` | Chromium, headless shell y auxiliares instalados correctamente |
| `$env:PORT=4193; npx playwright test --output=test-results-campus-final` (ejecución final) | 7 pruebas aprobadas, 0 fallos, 21,1 s de duración total de la suite |
| `node --check` en todos los JS de `src/` y `scripts/` | Sintaxis correcta |
| Revisión visual de `docs/desktop.png` y `docs/mobile.png` | Sin superposiciones de controles o texto ni desbordamiento de página; el plano móvil tiene desplazamiento horizontal intencional |

La duración indicada corresponde a ejecución de pruebas, no a un benchmark de algoritmos. Las capturas de Playwright se generan con viewport de escritorio de 1280 × 720 y móvil de 390 × 844, con captura de página completa. Son capturas reales de la aplicación, no diseños de referencia.

## Cobertura lógica

1. Montículo: extracción ordenada, prioridades repetidas, vacío e inserciones intercaladas.
2. Grafo: rechaza duplicación de nodos, pesos negativos, extremos inexistentes y consultas de nodos desconocidos.
3. Flujo de rutas: base 215 m, cierre T05 con desvío a 500 m (+285), cierres simultáneos T05/T18 con alternativa de 710 m, aislamiento al cerrar T04, reapertura, restablecimiento y origen igual al destino.
4. Cierre bidireccional y distancia cero de un nodo aislado a sí mismo.
5. Campus de 75 nodos: 5.625 pares en cada uno de cinco escenarios fijos (sin cierres, T05, T05/T18, T04 y todos los tramos cerrados). **28.125** comparaciones Dijkstra/Floyd–Warshall, además de validar cada ruta reconstruida por continuidad, sentido, peso y tramos habilitados.
6. **2.304** comparaciones por pares de Dijkstra, Floyd y fuerza bruta: 32 grafos reproducibles de seis nodos, cada uno con y sin cierres, 36 pares por escenario. Incluye pesos cero, desconexiones, empates y arcos dirigidos. El verificador enumera caminos simples sin poda por distancia y solo se usa en pruebas.
7. MergeSort/QuickSort: igualdad de resultados, entradas vacías, repetidas, orden inverso y conservación de la entrada original.
8. Prefijos: primera posición coincidente, mayúsculas, tildes, trim, vacío y ausencia de coincidencias.

## Cobertura de navegador

1. Buscador de origen y destino, selección de sugerencias, normalización de `SECCIÓN QUÍ` y `BIBLIÓTECA CEN`, mensaje sin coincidencias y eliminación del recorrido anterior, flechas/Enter/Escape.
2. Ruta normal, desvío, cierres múltiples, aislamiento y eliminación del SVG actual, reapertura y restablecimiento de casillas.
3. Selección de ambos extremos en el mapa, origen igual al destino, cierre de tramo con teclado y aislamiento también después de intercambiar extremos.
4. Verificación de los 5.625 pares en el escenario actual y actualización del mensaje tras cambiar cierres; comparación de los 49 elementos del catálogo ordenado.
5. Zoom, carga de recursos sin respuestas HTTP de error ni excepciones JavaScript, capturas de escritorio/móvil y ausencia de desbordamiento horizontal del documento.
6. Clic real del ratón para cerrar/reabrir T05 y flujo completo de búsqueda, aislamiento y restablecimiento con viewport móvil.

## Incidencias investigadas y resueltas

- El primer intento de navegador se inició antes de que terminara la descarga del ejecutable headless; no pudo iniciar Chromium. Se esperó la instalación completa y se repitió la suite, que pasó.
- Al añadir la prueba de clic sobre T05, Playwright consideró invisible el `path` SVG horizontal porque su caja geométrica tiene altura cero, aunque su trazo tiene un área de interacción de 22 unidades. Se corrigió la prueba para pulsar con ratón real el punto medio del tramo transformado a coordenadas de pantalla. No se usó `force`, eventos sintéticos ni se desactivaron verificaciones. La prueba pasó y confirmó el cierre/reapertura visibles.
- Durante la lectura del PDF faltaba PyMuPDF; se instaló para renderizarlo. La consola Windows no podía imprimir ciertos glifos del PDF con cp1252; se repitió la extracción con UTF-8 y se inspeccionó el render completo.

## Límites y pendientes

No quedan pendientes funcionales del enunciado. Las pruebas de navegador se ejecutaron en Chromium; no se afirma verificación en Firefox/Safari ni dispositivos físicos. La vista móvil se probó mediante viewport reducido.

La red y todos los pesos son ficticios, sobre ubicaciones identificadas en el plano del usuario. Validar senderos transitables, medir distancias y confirmar accesibilidad requiere trabajo de campo si el proyecto evoluciona a una herramienta de navegación real. La propuesta adicional y la rúbrica separada no fueron suministradas; las decisiones reversibles están en el README y el JSON.

## Verificación de la ampliación a todo el plano

La red ampliada contiene 49 destinos, 26 cruces y 88 senderos. La novena prueba de lógica exige todos los pabellones por letra, los 17 espacios numerados y siete puertas; verifica que todos los destinos sean alcanzables y que existan desvíos en rutas entre zonas opuestas. La séptima prueba de navegador selecciona Urubamba / Artes Escénicas desde el buscador y CETAM / Puerta N° 8 desde el mapa, y verifica los 5.625 pares. Las capturas de escritorio y móvil se regeneraron con esta versión y se revisaron. La Huaca se representa como referencia exterior y la zona deportiva como acceso.

En este entorno, el primer intento de repetición encontró EPERM al limpiar test-results y la comprobación HTTP del servidor quedó bloqueada por el entorno restringido; además, 4173 estaba ocupado. La ejecución final se realizó con autorización del sistema fuera de ese entorno, usando un directorio de resultados nuevo y el puerto 4193, sin detener el servidor existente en 4173. Las siete pruebas pasaron. La configuración de Playwright ahora respeta PORT tanto para el servidor como para la URL.

## Restauración del 6 de diciembre de 2026

Se restauró la versión completa guardada del campus y se repitieron las pruebas sobre los archivos recuperados:

- `npm test`: 9 pruebas aprobadas, 0 fallos y 0 omitidas.
- `$env:PORT=4210; npx playwright test --output=test-results-restauracion-2026-12-06`: 7 pruebas aprobadas, 0 fallos; duración de suite 25,7 segundos.
- Se regeneraron e inspeccionaron las capturas `desktop.png` y `mobile.png`.

Las pruebas incluyen buscador, selección en mapa, rutas normales, desvíos, cierres múltiples, aislamiento, reapertura, restablecimiento, todos los pares con Floyd–Warshall y Dijkstra, y verificación por fuerza bruta en grafos pequeños. El resultado confirma funcionamiento sobre los datos de demostración; las distancias siguen siendo ficticias. El servidor de pruebas utilizó un puerto alternativo y se cerró al terminar.

## Cierres sin ruta de referencia (6 de diciembre de 2026)

Se eliminó el recorrido de referencia y su leyenda, y el resumen presenta únicamente la distancia actual. El cálculo interactivo ejecuta Dijkstra una vez con los cierres actuales. La prueba de clic real comprueba que T05 queda cerrado, se obtiene el recorrido alternativo y no existe un trazado base en el SVG.

- `npm test`: 9 aprobadas, 0 fallos.
- `$env:PORT=4212; npx playwright test --output=test-results-cierres-sin-referencia`: 7 aprobadas, 0 fallos; 29,0 segundos de duración total.
- Capturas regeneradas; revisada la presentación de la única ruta disponible.

## Evidencias de rendimiento, volumen y aceptación (6 de diciembre de 2026)

Se añadieron mediciones reales a la aplicación y al repositorio, consultables desde la sección Evidencias y documentadas en `docs/EVIDENCIAS.md`.

- `npm run benchmark`: 22 combinaciones algoritmo/tamaño verificadas, con cinco muestras medidas por combinación; 2 tamaños de Floyd–Warshall omitidos de forma explícita. Entradas de 100, 500, 1.000 y 5.000 nodos, semilla 20261206. Tiempo con performance.now(); memoria heap y RSS del proceso, sin afirmar memoria exclusiva ni pico.
- `npm run evidence:cases`: CP-01 a CP-05 aprobados, con esperado y obtenido reales en JSON y texto.
- `npm test`: 13 pruebas aprobadas, incluidas cuatro de volumen.
- `npm run test:stress`: 4 aprobadas; salida conservada en `docs/evidence/stress-results.txt`.
- `npm ci`: dependencias reinstaladas y auditoría sin vulnerabilidades en esta ejecución. `npx playwright install chromium`: ejecutado correctamente.
- `$env:PORT=4218; npm run test:browser -- --output=test-results-evidencias-final`: 13 pruebas aprobadas, 0 fallos, 27,7 segundos. Cinco casos CP con capturas y una prueba de acceso a la sección de evidencias, además de los siete flujos originales.
- `npm run evidence:report`: genera las tablas documentadas desde los resultados. Comprueba la existencia de los cinco registros de navegador y las capturas.
- `npm run evidence:capture`: actualiza capturas finales con el reporte completo, comprueba cinco enlaces CP y ausencia de desbordamiento del documento móvil.

Se corrigió la anchura de las tablas tras inspeccionar la captura móvil: las columnas se desplazan dentro del contenedor y los casos omitidos ya no crean filas excesivamente altas. Después se repitió la suite y se regeneraron las capturas. Las muestras del benchmark, las omisiones y los límites de medición se conservaron sin reemplazarlos por estimaciones.

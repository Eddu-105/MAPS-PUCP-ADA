# Evidencias reproducibles de Maps PUCP

Esta sección documenta las evidencias solicitadas: rendimiento, incremento del volumen, esperado frente a obtenido y funcionamiento real en navegador. La lista proporcionada no sustituye una rúbrica adicional no suministrada.

## Reproducción

```powershell
npm ci
npx playwright install chromium
npm run evidence:generate
npm test
npm run test:browser
npm run evidence:report
npm run evidence:capture
```

Si 4173 está ocupado, definir `$env:PORT=4214` antes de la prueba de navegador. Si el directorio de resultados está bloqueado, usar `npm run test:browser -- --output=test-results-evidencias-nuevo`.

La aplicación muestra estos archivos guardados en **Evidencias**, después del laboratorio. No ejecuta benchmarks pesados desde el navegador. Después de regenerar, recargar la página.

## Benchmark real

Registro: 6/12/2026, 9:12:09 p. m. (Lima). Node v24.16.0; win32 x64; CPU Intel(R) Core(TM) Ultra 9 275HX; 24 procesadores lógicos.

Semilla: 20261206. Un calentamiento no medido y 5 repeticiones medidas por fila. Cada combinación de algoritmo/tamaño corre en un proceso Node aislado con GC explícito antes de cada muestra. El tiempo se mide con performance.now(); se publica la mediana y se conservan las cinco muestras originales.

Generación de entradas, preparación del grafo y verificaciones fuera del cronómetro. Construcción del grafo se mide como operación separada. Mismos datos y semilla por tamaño; resultados contrastados con distancias analíticas y orden esperado.

**Unidad de tiempo: milisegundos por lote.** Dijkstra ejecuta 10 rutas por lote; búsqueda por prefijo, 100 consultas; los demás, una operación. No deben compararse directamente tiempos de lotes con cargas distintas. La preparación y validación de resultados están fuera del cronómetro.

**Memoria:** Medianas de heapUsed y RSS totales del proceso inmediatamente después de la operación. No son memoria exclusiva del algoritmo ni memoria pico. heapDelta es la diferencia antes/después, puede incluir GC. La variación de heap de cada muestra también se conserva en JSON/CSV, puede ser negativa si interviene GC. La tabla usa MiB (1.048.576 bytes), los archivos originales usan bytes.

| Algoritmo | Nodos / elementos | Tramos | Operaciones/lote | Mediana ms/lote | Heap usado MiB | RSS MiB | Observación |
|---|---:|---:|---:|---:|---:|---:|---|
| Construcción del grafo | 100 | 300 | 1 | 0.154 | 4.34 | 46.35 | Resultado verificado |
| Dijkstra | 100 | 300 | 10 | 1.611 | 4.84 | 47.51 | Resultado verificado |
| Floyd–Warshall | 100 | 300 | 1 | 3.551 | 5.19 | 49.89 | Resultado verificado |
| MergeSort | 100 | 300 | 1 | 0.033 | 4.28 | 46.55 | Resultado verificado |
| QuickSort | 100 | 300 | 1 | 0.061 | 4.30 | 46.68 | Resultado verificado |
| Búsqueda por prefijo | 100 | 300 | 100 | 0.088 | 4.25 | 46.18 | Resultado verificado |
| Construcción del grafo | 500 | 1500 | 1 | 0.674 | 5.42 | 48.29 | Resultado verificado |
| Dijkstra | 500 | 1500 | 10 | 3.584 | 5.64 | 51.48 | Resultado verificado |
| Floyd–Warshall | 500 | 1500 | 1 | 158.495 | 12.19 | 64.97 | Resultado verificado |
| MergeSort | 500 | 1500 | 1 | 0.229 | 5.10 | 48.33 | Resultado verificado |
| QuickSort | 500 | 1500 | 1 | 0.271 | 5.50 | 48.75 | Resultado verificado |
| Búsqueda por prefijo | 500 | 1500 | 100 | 0.080 | 4.80 | 48.59 | Resultado verificado |
| Construcción del grafo | 1000 | 3000 | 1 | 1.333 | 6.75 | 51.90 | Resultado verificado |
| Dijkstra | 1000 | 3000 | 10 | 6.709 | 7.09 | 53.91 | Resultado verificado |
| Floyd–Warshall | 1000 | 3000 | — | — | — | — | Límite declarado: Floyd–Warshall se mide hasta 500 nodos por su costo O(V³). |
| MergeSort | 1000 | 3000 | 1 | 0.446 | 6.15 | 50.63 | Resultado verificado |
| QuickSort | 1000 | 3000 | 1 | 0.290 | 6.78 | 51.41 | Resultado verificado |
| Búsqueda por prefijo | 1000 | 3000 | 100 | 0.065 | 5.48 | 49.58 | Resultado verificado |
| Construcción del grafo | 5000 | 15000 | 1 | 3.418 | 17.14 | 69.28 | Resultado verificado |
| Dijkstra | 5000 | 15000 | 10 | 25.913 | 21.90 | 77.05 | Resultado verificado |
| Floyd–Warshall | 5000 | 15000 | — | — | — | — | Límite declarado: Floyd–Warshall se mide hasta 500 nodos por su costo O(V³). |
| MergeSort | 5000 | 15000 | 1 | 2.149 | 15.12 | 67.18 | Resultado verificado |
| QuickSort | 5000 | 15000 | 1 | 1.593 | 14.88 | 69.79 | Resultado verificado |
| Búsqueda por prefijo | 5000 | 15000 | 100 | 0.120 | 11.02 | 63.13 | Resultado verificado |

Fuentes: [muestras JSON](../data/evidence/benchmark.json), [CSV](../data/evidence/benchmark.csv). Los ordenamientos reciben n elementos del catálogo sintético; las operaciones de grafo reciben V=n y E=3n tramos bidireccionales (2E arcos en adyacencia).

## Caso extremo por volumen

Se generan grafos reproducibles de 100, 500, 1.000 y 5.000 nodos, con 300, 1.500, 3.000 y 15.000 tramos. Una cadena de peso uno garantiza conexión y una distancia mínima analítica |a-b|. Las aristas adicionales tienen peso mayor que la diferencia entre índices, por lo que no pueden mejorar ese mínimo. Esto permite verificar el resultado sin usar otro algoritmo como oráculo en el caso grande.

`npm run test:stress` prueba tres rutas por tamaño, continuidad, suma de pesos y extremos; además cierra todos los tramos para verificar desconexión y origen igual al destino. El benchmark verifica diez rutas por tamaño y todos los resultados de ordenamiento/prefijos contra una referencia independiente fuera del cronómetro.

Floyd–Warshall se ejecuta para 100 y 500 nodos; se omiten explícitamente 1.000 y 5.000 por su costo cúbico. Esos dos renglones no son mediciones ni pruebas aprobadas: no tienen tiempos ni memoria inventados. La fuerza bruta permanece limitada a grafos pequeños de la suite de lógica.

[Salida real de las pruebas de volumen](evidence/stress-results.txt).

Estos grafos son dispersos y tienen una estructura específica. Los resultados no representan el peor caso de todos los algoritmos, otras máquinas, redes densas o tiempos de respuesta del DOM. No se extrapolan los tiempos omitidos.

## CP-01 a CP-05: esperado frente a obtenido

Ejecución de lógica: 6/12/2026, 9:13:32 p. m. (Lima). Origen Estudios Generales Ciencias · E; destino Biblioteca Central, salvo identidad final de CP-05.

| Caso | Escenario | Esperado | Obtenido | Estado | Captura |
|---|---|---|---|---|---|
| CP-01 | Ruta normal | `{"distance":215,"pathValid":true}` | `{"distance":215,"pathValid":true}` | passed | [PNG](evidence/CP-01.png) |
| CP-02 | Desvío por cierre T05 | `{"distance":500,"pathValid":true}` | `{"distance":500,"pathValid":true}` | passed | [PNG](evidence/CP-02.png) |
| CP-03 | Cierres simultáneos T05 y T18 | `{"distance":710,"pathValid":true}` | `{"distance":710,"pathValid":true}` | passed | [PNG](evidence/CP-03.png) |
| CP-04 | Destino aislado | `{"distance":"Sin conexión","nodes":0,"edges":0}` | `{"distance":"Sin conexión","nodes":0,"edges":0}` | passed | [PNG](evidence/CP-04.png) |
| CP-05 | Reapertura, restablecimiento e identidad | `{"reopenedDistance":215,"resetDistance":215,"samePointDistance":0,"closedAfterReset":0}` | `{"reopenedDistance":215,"resetDistance":215,"samePointDistance":0,"closedAfterReset":0}` | passed | [PNG](evidence/CP-05.png) |

Cada camino finito se valida por continuidad, sentido, pesos y ausencia de tramos cerrados. El caso aislado exige distancia interna infinita y recorrido vacío; el JSON representa esa condición mediante el texto “Sin conexión”. CP-05 comprueba reapertura, restablecimiento y distancia cero; su captura corresponde al estado final de identidad y el registro conserva los tres resultados.

[Salida real de casos](evidence/cases-results.txt) · [JSON de casos](../data/evidence/acceptance.json).

## Navegador regenerado

Registro: 6/12/2026, 9:19:58 p. m. (Lima). Resultado: passed; 13/13 pruebas aprobadas; 0 fallos. Duración total de suite: 27.7 s; no es un benchmark algorítmico.

Se reinstalaron dependencias con npm ci y se ejecutó npx playwright install chromium antes de regenerar las capturas. Chromium ejecuta las siete pruebas de interacción originales, cinco casos CP con capturas y una prueba de acceso a la sección de evidencias.

| Caso | Esperado en navegador | Obtenido en navegador | Estado |
|---|---|---|---|
| CP-01 | `"215 m"` | `"215 m"` | passed |
| CP-02 | `"500 m"` | `"500 m"` | passed |
| CP-03 | `"710 m"` | `"710 m"` | passed |
| CP-04 | `{"message":"Destino desconectado","path":""}` | `{"message":"Destino desconectado","path":""}` | passed |
| CP-05 | `{"reopened":"215 m","reset":"215 m","identity":"0 m","closed":0}` | `{"reopened":"215 m","reset":"215 m","identity":"0 m","closed":0}` | passed |

[Salida del navegador](evidence/browser-results.txt) · [JSON completo](../data/evidence/browser.json) · [Escritorio](desktop.png) · [Móvil](mobile.png).

[Vista de evidencias en escritorio](evidence/overview-desktop.png) · [Vista móvil](evidence/overview-mobile.png).

Las capturas evidencian estados realmente alcanzados; no sustituyen las aserciones automáticas. El flujo móvil se comprueba por viewport, no en un teléfono físico. No se afirma verificación en Safari o Firefox.

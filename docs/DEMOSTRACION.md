# Demostración de Maps PUCP

## Idea del proyecto

Maps PUCP representa un sector del campus como un grafo ponderado. Las ubicaciones y los cruces son vértices; los senderos son aristas. Dijkstra utiliza sus pesos para encontrar una ruta mínima.

## Guion

1. Mostrar el mapa: contiene 14 destinos, 13 cruces y 30 senderos. El plano aporta nombres y disposición visual; los enlaces y las distancias son ficticios de demostración.
2. Seleccionar Estudios Generales Ciencias · E y Biblioteca Central: la distancia mínima es 215 m ficticios.
3. Escribir `SECCIÓN QUÍ` y elegir Sección Química · Q. Explicar que el buscador normaliza tildes y mayúsculas y ordena el catálogo una sola vez con MergeSort y busca el prefijo mediante búsqueda binaria.
4. Pulsar ◎ para seleccionar un origen en el mapa y elegir después un destino. Mostrar el recorrido y los cruces intermedios.
5. Intercambiar los extremos y elegir el mismo punto como origen y destino: 0 m.
6. Mostrar `src/algorithms/paths/dijkstra.js` y `min-heap.js`: extracción de menor prioridad, relajación de aristas y reconstrucción por predecesores.

## Preparación

Ejecutar `npm start` desde la carpeta del proyecto y abrir http://127.0.0.1:4173. Si el servidor ya está abierto, recargar la página. La aplicación no necesita conexión a servicios externos.

## Desarrollo posterior

Los cierres y reaperturas de senderos se implementarán al final, junto con la comparación de escenarios y sus pruebas. Las verificaciones con Floyd–Warshall y fuerza bruta permanecen como objetivos del enunciado final. MergeSort y búsqueda binaria ya están integrados en el buscador.

Para explicar el buscador, mostrar `src/algorithms/search/sorts.js`: MergeSort divide y fusiona. En `catalog.js` se ejecuta una sola vez sobre los nombres normalizados. En `prefix.js`, lowerBound localiza el inicio y luego se recorren las coincidencias consecutivas.

# tp-13-salas-consultas-web-mongodb

## Instalacion
- Se crea el repositorio en gitHub, se clona el respositorio y se lo ubica en la carpeta

## Crear y configurar el archivo .env basado en .env.example
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://USUARIO:CLAVE@HOST/reservas_salas_u13?retryWrites=true&w=majority

## comprobación y Ejecución
Verificar formato y linter: npm run check

Comprobar conexión: node --env-file=.env scripts/comprobar-conexion.js

Iniciar servidor: node --env-file=.env src/index.js

## Criterios Admitidos y Busqueda vs. Filtro
- Búsqueda por texto (q): opcional, hasta 60 caracteres. Busca un fragmento literal dentro de estudiante sin distinguir mayúsculas ni minúsculas, pero sin ignorar tildes y escapando caracteres especiales (+, [, .*, etc.) para tratarlos como texto literal. Vacío ("") no restringe

- Filtro por sala (sala): opcional, hasta 80 caracteres. Aplica igualdad exacta luego de trim() sobre sala. Vacío ("") no restringe

- Diferencia entre búsqueda (q) y filtro (sala): q busca una subcadena literal parcial dentro del nombre del estudiante mientras que sala exige coincidencia exacta del nombre de la sala

- Orden (orden): opcional, por defecto "estudiante". Admite "estudiante", "personas-asc" o "personas-desc", siempre con desempate por _id

- Paginación (pagina y limite): pagina es un entero entre 1 y 1000 (por defecto 1); limite es un entero entre 1 y 20 (por defecto 2)

- Validación de entrada: se rechazan con 400 parámetros repetidos, tipos no textuales, claves desconocidas u operadores MongoDB desde la URL

## Contratos de Rutas
° GET /reservas (Web HTML): interpreta los criterios, consulta el servicio compartido y renderiza el formulario (q, sala, orden, limite, botón Buscar y enlace Limpiar), el total de coincidencias, las tarjetas de resultado.datos con acciones y los controles de paginación (Anterior / Siguiente generados con URLSearchParams) conservando los criterios

° GET /api/reservas/consulta (API JSON): comparte los mismos criterios y servicio; responde 200 OK con el objeto { datos, pagina, limite, total, paginas }. Una consulta sin coincidencias o una página válida fuera de rango responde 200 OK con datos: []

° Rutas heredadas y CRUD: se conservan GET /api/reservas, GET /api/reservas/:id y las operaciones de alta, edición completa, cambio parcial de estado y eliminación con confirmación

## Como repetir las pruebas
1. Si la base reservas_salas_u13 está vacía, crear desde /reservas/nueva las 6 reservas de práctica (Ana Alba, Ana Berta, Ana Clara, Ana Diana, Bruno Ejemplo y Carla (A+B)), con fecha 2026-11-18, turno Mañana, estado pendiente y sus cantidades de personas indicadas

2. En Postman, crear la colección TP 13 - Reservas con GET http://localhost:3000/api/reservas/consulta, y comparar en el navegador con GET http://localhost:3000/reservas

## EVIDENCIAS

Pruebas realizadas sobre `reservas_salas_u13` (6 reservas base) comparando Web (`/reservas`) y API (`GET /api/reservas/consulta`):

* Consulta combinada, orden y paginación:

  * Web: `GET /reservas?q=ana&sala=Sala+Norte&orden=personas-asc&limite=2&pagina=1` -> `200`, `total: 3`, `paginas: 2`, tarjetas de `Ana Alba` (1 persona) y `Ana Berta` (2 personas) con enlaces `/reservas/:id` coincidentes con la API.

  * API: `GET /api/reservas/consulta?q=ana&sala=Sala%20Norte&orden=personas-asc&limite=2&pagina=1` -> `200`, `datos` con IDs `[ID_ANA_ALBA]` y `[ID_ANA_BERTA]`, `pagina: 1`, `limite: 2`, `total: 3`, `paginas: 2`.

  * Página 2 (`pagina=2`): conserva criterios en **Siguiente**, devuelve `Ana Clara` (3 personas, ID `[ID_ANA_CLARA]`) y mantiene `total: 3`, `paginas: 2`. Cambiar búsqueda desde página 2 vuelve a `pagina=1`; **Limpiar** quita criterios y deja `limite=2` (`total: 6`).


* Búsqueda literal con signos (`q=A+B`, `q=[`, `q=.`): `q=A+B` sin sala devuelve solo `Carla (A+B)` (`total: 1`); `q=[` y `q=.` devuelven `200` con `datos: []` y `total: 0`.


* Sin coincidencias y fuera de rango: `q=ZZZ` o `sala=Inexistente` responden `200` con `datos: []`, `total: 0` y `paginas: 0`. Con `q=ana&sala=Sala Norte&limite=2&pagina=3` responde `200` con `datos: []`, `total: 3`, `paginas: 2` y en la web permite volver a la página 1 conservando criterios.


* Errores `400` y recuperación: `pagina=0`, `pagina=1.5`, `limite=21`, `orden=inventado`, `q` repetido o `sort` desconocido devuelven `400` tanto en API como en Web; al corregir o quitar el parámetro inválido, la consulta vuelve a responder `200`.


* CRUD y reinicio: `GET /api/reservas` y `GET /api/reservas/:id` operativos; se probó crear, editar, cambiar estado y borrar una reserva extra (luego `404`), conservando las 6 reservas base tras reiniciar el servidor.
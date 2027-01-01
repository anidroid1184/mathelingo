# Mathelingo

App web para aprender matemáticas desde cero, en español, moviendo piezas en 3D.

**Ábrela aquí:** https://anidroid1184.github.io/mathelingo/

Desde el navegador del celular se puede instalar como app, y funciona sin internet después de la primera visita.

![Portada de Mathelingo](docs/portada.jpg)

## Por qué existe

Muchas personas se pierden en álgebra o en cálculo porque algo de antes nunca quedó claro: las fracciones, los signos, qué quiere decir una x. Mathelingo empieza en contar y no da nada por sabido. Cada idea se ve primero con una pieza que puedes mover, y después con números. El camino llega hasta las matemáticas de una carrera de ingeniería.

## Qué trae hoy

El capítulo 1, Números y operaciones, completo: 12 lecciones y un examen.

| | Lección | Lo que mueves |
|---|---|---|
| 1 | Contar y agrupar | Unidades, decenas y centenas que se juntan solas |
| 2 | Sumar | Uno, la mascota, salta en la recta numérica |
| 3 | Restar | Una decena que se desarma |
| 4 | Multiplicar | Rectángulos de cubos que se giran y se cortan |
| 5 | Dividir | Bolas que se reparten en cajas |
| 6 | Números negativos | Saltos debajo del cero y fichas que se anulan |
| 7 | Fracciones | Tortas que se cortan y se comparan |
| 8 | Cuentas con fracciones | Cortes que les sirven a dos fracciones |
| 9 | Decimales y porcentajes | Una placa de cien cuadritos |
| 10 | Potencias y raíces | Cuadrados y cubos de verdad |
| 11 | Qué va primero | Tocar la operación que se resuelve primero |
| 12 | La caja misteriosa | Una balanza para resolver las primeras ecuaciones |

- **Cada respuesta se califica y se explica.** Los ejercicios de escribir dan una pista antes del segundo intento, y lo que fallas vuelve al final de la lección con otros números.
- **Examen para adelantar.** Si ya sabes el capítulo, apruebas con 10 de 12.
- **Práctica sin fin.** Los ejercicios se inventan en el momento: por tema, reto del día, relámpago de 60 segundos y lo que más te cuesta.
- **Biblioteca** con reglas, glosario y libros gratuitos, y **perfil** con nivel, racha y dominio de cada tema.

| La ruta | Fracciones |
|---|---|
| ![Ruta de lecciones](docs/ruta.jpg) | ![Lección de fracciones](docs/fracciones.jpg) |
| **Números negativos** | **Potencias** |
| ![Recta numérica](docs/recta.jpg) | ![Cubo de cubos](docs/potencias.jpg) |
| **La primera ecuación** | **Práctica** |
| ![Balanza con una caja x](docs/balanza.jpg) | ![Práctica](docs/practica.jpg) |
| **Biblioteca** | **Perfil** |
| ![Biblioteca](docs/biblioteca.jpg) | ![Perfil](docs/perfil.jpg) |

## El mapa completo

1. Números y operaciones (disponible)
2. Álgebra
3. Geometría
4. Estadística y probabilidad
5. Funciones y trigonometría
6. Cálculo diferencial
7. Cálculo integral
8. Cálculo avanzado
9. Álgebra lineal
10. Cálculo multivariado
11. Ecuaciones diferenciales
12. Matemáticas para ingeniería

![Mapa de capítulos](docs/mapa.jpg)

## Cómo clonarlo y usarlo

No hay que compilar ni instalar dependencias. Solo necesitas un servidor de archivos, porque el navegador no carga módulos desde `file://`.

```bash
git clone https://github.com/anidroid1184/mathelingo.git
cd mathelingo
python3 -m http.server 8000
```

Abre http://localhost:8000.

Para correr las pruebas necesitas Node 22 o más nuevo:

```bash
node --test
```

Las pruebas resuelven miles de ejercicios inventados por otro camino para confirmar las respuestas, y comprueban que cada meta 3D se puede cumplir.

## Cómo está organizado

| Archivo | Qué hace |
|---|---|
| `js/curso.js` | Lecciones, mapa, reglas, glosario y fuentes |
| `js/generador.js` | Ejercicios que se inventan, con pista y explicación |
| `js/orden.js` | Qué operación se puede resolver primero |
| `js/manipulables.js` | Las escenas 3D, una por idea |
| `js/piezas.js` | Cubos, mascota e iconos |
| `js/escena.js` | Cámara, luces y la ruta en 3D |
| `js/app.js` | Navegación, pasos de cada lección y avance |
| `js/paginas.js` | Práctica, biblioteca y perfil |

Para agregar una lección, suma un objeto a `LECCIONES` en `js/curso.js`. Si cambias archivos, sube el número de la memoria sin conexión en `sw.js`.

## Planes a futuro

- El capítulo 2, Álgebra, y luego el resto del mapa.
- Más dinámicas en 3D: gráficas de funciones, sólidos y superficies.
- Seguir mejorando el diseño y los sonidos.
- Un servicio web con registro para guardar el avance y seguirlo desde cualquier equipo. Hoy el avance vive en el navegador.
- Revisión del contenido por docentes de matemáticas.

## Créditos

3D con [three.js](https://threejs.org) (licencia MIT). Tipografías Baloo 2 y Nunito (licencia OFL). Las licencias están en `lib/` y `fonts/`.

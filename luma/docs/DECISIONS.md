# Fase 0 · alcance y decisiones

Base: main contenía solo docs/master_prompt.md. Objetivo: autonomía en inglés estadounidense, no puntos. Presupuesto y telemetría cero. La interfaz es íntegramente en inglés (§1); ayuda española opcional de §5 queda para más adelante. A1 califica el material, no al alumno. No hay prueba obligatoria.

## Producto y navegación
Home → sugerencia reanudable → contexto y elección → completar de memoria → respuesta razonada y guardado → resumen → repaso diferido. Learn: cualquier lección sin bloqueo. Explore: expresiones en contexto. Talk: respuesta oral antes de revelar un modelo, sin grabación. Me: perfil, actividad y guardados. Perfil editable y omisible. Prioridad: completar este circuito, cerrar y recuperar sin red. No añadir pestañas vacías.

Referentes conceptuales (no auditoría de versiones): Anki/Quizlet para recuperación, sin separar las frases de la situación; Duolingo/Babbel/Busuu para rutas cortas sin confundir racha con competencia. LingQ/Readlang/Kindle/Beelinguapp para lectura con ayudas que no interrumpan; Language Reactor/Cake/FluentU/YouGlish/Memrise para contexto audiovisual sin depender de catálogos ajenos. Pimsleur/Speak/ELSA para producción, sin asumir que transcripción mide pronunciación. Grammarly para revisión explicada, no reescritura silenciosa.

## Fundamento
[CEFR Companion Volume](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-companion-volume): tareas observables, no certificación. [Karpicke y Roediger 2008](https://pubmed.ncbi.nlm.nih.gov/18276894/): recuperar vocabulario repetidamente favoreció recuerdo diferido en ese estudio. No prueba transferencia oral. Hipótesis a probar: contexto breve, andamiaje decreciente, variación de escenario y autoevaluación reducen fricción. Las demoras iniciales son heurísticas, no FSRS. No inferir dominio por exposición. Evaluar después con tareas nuevas.

## Arquitectura y riesgos
JDK 17, [AGP 8.7.3 / Gradle 8.9 / API 35](https://developer.android.com/build/releases/agp-8-7-0-release-notes), [plugin Compose alineado con Kotlin](https://developer.android.com/jetpack/androidx/releases/compose-kotlin) 2.0.21. Un módulo, Compose Material 3, ViewModel → StateFlow, SQLite privado v1 con instantánea transaccional, sin red ni copia automática. AndroidX/Kotlin bajo Apache 2.0; SDK bajo términos Android, no redistribuir herramientas. SQLite del sistema evita procesador adicional para una sola fila; migrar de forma no destructiva a Room al normalizar eventos, DataStore si preferencias independientes. Back y destinos simples antes de grafo complejo. Catálogo JSON versionado separado, claves estables. Riesgos: reordenar pasos en sesiones abiertas, cambios de reloj, pérdida al desinstalar, autoevaluación sesgada. Exportación antes de ampliar historial. No instalar servicios externos.

Diseño: blanco, tinta azul noche, índigo para acciones, lavanda para contexto, verde para acierto. Composición editorial, ilustración local, tarjetas redondeadas, paso único, texto escalable, errores con palabras y controles táctiles. Verificar TalkBack y pantallas pequeñas en hardware.

## Orden de trabajo
P0: ruta offline, repaso manual, persistencia y pruebas. P1: pruebas instrumentadas y migraciones, exportación, accesibilidad, errores y planificación por evidencia. P2: verificar implementación y licencia FSRS con corpus de referencia antes de sustituir intervalos. Después lectura, escucha, escritura, voz, inmersión y ampliación curricular conforme §§37–40. Sin IA en este bloque.

## Fase 1 · Transferencia escrita

Prioridad educativa: tras reconocer una frase, producir una respuesta en otro contexto antes de ver el modelo. Dos situaciones por tema en `app/src/main/assets/writing.json`, indexadas por los mismos ids de lección, sin cambiar `course.json` ni los índices de los ejercicios. Las dos interfaces consumen el mismo archivo; en Android se une al catálogo en memoria, nunca a `learner`.

Se compara contra alternativas explícitas, normalizando mayúsculas, espacios, comas, apóstrofo tipográfico, puntuación final y la introducción “Excuse me”. No es un corrector libre. Si no coincide, se ofrece un ejemplo y una explicación, no una sentencia de incorrección. Solo cuenta como independiente el primer intento sin pista. Una pista o ver el modelo excluye esa categoría en ese ejercicio. El resumen pertenece a la ronda; no estima dominio ni modifica resultados, días o fechas de repaso v1. Sin historial nuevo hasta implementar recuperación local. Sin servicios, permisos ni telemetría adicionales.

## Fase 1 · Repaso en contexto sobre e2eea3f

Se ofrece una situación distinta antes de revelar la frase. Hipótesis: pedir una ruta hacia otro destino o cambiar la distancia ayuda a practicar el patrón, no solo a reproducir el ejemplo. Se reutilizan la comparación y las pistas de Writing, sin confundir una coincidencia de texto con dominio. Una sola situación por expresión; se repetirá en visitas sucesivas. La valoración sigue siendo manual, incluso si el texto no está en las alternativas. La práctica no fuerza una nota ni registra intentos; solo la elección explícita de Again/Hard/Good/Easy modifica la agenda. `recall.json` está indexado por id de paso, se une en memoria y no forma parte de la instantánea de progreso. Sin servicios, permisos ni migraciones nuevos.

## Fase 1 · Lectura con evidencia y portabilidad local

El [MCER, capítulo 3, Reading for orientation](https://rm.coe.int/chapter-3-communicative-language-activities-and-strategies/1680a084b4) describe el reconocimiento de palabras y frases básicas en avisos cotidianos. Se proponen tres avisos originales relacionados con City life y dos decisiones por aviso. Justificar la elección señalando una línea es una hipótesis de diseño para practicar búsqueda de información, no una escala validada. La ronda distingue una respuesta acertada sin evidencia de una pareja correcta. Separa pistas y reintentos del primer intento independiente. No añade historial; no es una prueba de producción, transferencia diferida ni dominio. Contenido pendiente de revisión editorial humana.

La instantánea Android (`lumo.android.v1`) y el perfil web (`lumo.web.v1`) tienen semánticas distintas; por ejemplo, Android guarda un borrador activo y web tiene una meta semanal. Se restringe la restauración al mismo cliente y al catálogo conocido. No hay migración del almacenamiento, servidor ni permiso nuevo. Android usa [Storage Access Framework](https://developer.android.com/training/data-storage/shared/documents-files), JSON compacto generado por la app y una única sustitución atómica en SQLite tras las escrituras en cola. Web comprueba que el almacenamiento no haya cambiado desde la vista previa y actualiza la interfaz después de escribir la clave v1. La validación es estructural, no autentica el archivo. El usuario debe conservar su propia copia anterior para revertir una sustitución confirmada.

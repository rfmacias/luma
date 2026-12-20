# Estado · 0.1.0 debug

Fase 0 realizada para el primer corte; Fase 1 iniciada, no cerrada. El repositorio de partida contenía únicamente la especificación. Se prepararon JDK y SDK temporales para construir el proyecto. No se presupone que existan en otra sesión.

- `app/src/main/java/dev/lumo/`: `MainActivity.kt` (Compose, cinco destinos, perfil opcional, aprendizaje y repaso); `Learning.kt` (normalización y tiempos); `Store.kt` (AndroidViewModel, flujo de estado y SQLite).
- `assets/course.json` v1: tres situaciones independientes, nueve ejercicios con contexto y explicación, nueve expresiones, modelos de diálogo y tres tareas orales sin evaluación. Material original pendiente de revisión editorial humana.
- `learner` v1: fila 1, JSON con nombre, estado por lección, entradas y feedback, finalizaciones, días locales, resultados agregados y próximas fechas UTC en milisegundos por id de expresión. Se puede reanudar desde Home; no guarda la pantalla exacta del repaso. Un botón quita una expresión guardada. Borrar datos del sistema borra todo. No se sincroniza con otros clientes.
- Repaso manual de guardadas: Again ahora, Hard 10 min, Good 24 h, Easy 72 h. No es FSRS ni diagnóstico. Sin audio en el APK. No hay backend, publicidad ni permisos de red en el cliente Android.

## Evidencia histórica del primer corte

`./gradlew assembleDebug testDebugUnitTest lintDebug` correcto en JDK 17. Lint sin incidencias. 10 pruebas sin fallos ni omisiones: seis de motor, tres de integración (arranque de actividad, validación del catálogo y cierre/reapertura real del helper SQLite en Robolectric) y una de recorrido Compose (perfil, lección, pausa, reanudación, guardado, repaso, recomendación y estadísticas). Robolectric 4.14.1 (MIT, solo prueba). `apksigner verify` correcto. SHA-256 de esta compilación: `1cdbdcdc2d5303cc8875d35e12db2e0250a700d99cfc3fff1a5066af5765908f` (la firma de depuración cambia según entorno).

ADB sin dispositivos y sin /dev/kvm. No afirmar validación física, cierre forzado del proceso en Android, comportamiento del teclado real, TalkBack, autonomía o rendimiento. La vista web de acompañamiento está fuera de este proyecto nativo; usa el mismo catálogo pero tiene almacenamiento independiente en navegador. No confundir sus controles de voz local o meta semanal con funciones Android.

## Fase 1 · Corte de transferencia escrita sobre a03c77b

El checkout original no contenía los recursos gráficos referenciados, el JAR de Gradle ni los archivos de descarga web. Se incorporaron ilustraciones locales nuevas en ambos clientes y el wrapper oficial 8.9 comprobado contra la suma publicada. No se modificaron los identificadores, ejercicios ni respuestas del catálogo base (SHA-256 `f126dc0384dadbe9bc76b734a2fef6dbfa315127c68376f34b027dea8b27fc0e`), ni se migró el perfil.

`writing.json`: seis situaciones originales con pistas, explicación y variantes. `Writing.kt`, `MainActivity.kt` y `Store.kt`: acceso desde Learn y el resumen Android. `src/app/Writing.tsx`, `Dashboard.tsx` y `globals.css`: acceso desde Home y el resumen web. Ver README para aceptación. Sin persistencia de rondas ni evaluación libre. No hay revisión humana del contenido ni validación física de Android.

- Chromium sin interfaz: `tests/journey.mjs` pasó en la web (anchos 1440, 390, 320; perfil, reanudación, tema correcto al terminar, repaso y persistencia); `tests/writing.mjs` pasó (seis situaciones, alternativas, pista, reintento, resumen y borrador intacto a 320 px). ESLint en `src` y `tests`, `next typegen`, `tsc --noEmit` y `next build` correctos.
- Entorno temporal JDK 17, SDK 35, Build Tools 34. APK debug verificado con `apksigner verify`, no firmado para distribución de producción. Si la firma no coincide, no desinstalar para actualizar: no existe exportación todavía.
- `./gradlew assembleDebug testDebugUnitTest lintDebug`: correcto. La primera ejecución compartida provocó `AppNotIdleException` en Compose y la segunda encontró un tiempo de espera en la bienvenida. Se separaron las dos clases de recorrido y se configuró `forkEvery = 1` para aislar el estado de Robolectric. Resultado final: 11 pruebas sin fallos, errores ni omisiones (6 de motor, 3 de integración y 2 de Compose: perfil/repaso y escritura con pista, reintento y resumen). Lint: `No issues found.` No hay emulador ni dispositivo verificado.
- `public/lumo-debug.apk` SHA-256 `8352211a609c0c640d75993e107d88f4a80c2c256305884ebd6ab7fff19280c4`; `public/lumo-source.zip` incluye el proyecto Android, documentación, pruebas y wrapper, sin claves ni configuración local. Acceso web desde Me. Las firmas de depuración dependen del entorno.

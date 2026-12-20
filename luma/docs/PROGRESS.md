# Estado · 0.1.0 debug

Fase 0 realizada para el primer corte; Fase 1 iniciada, no cerrada. El repositorio de partida contenía únicamente la especificación. Se prepararon JDK y SDK temporales para construir el proyecto. No se presupone que existan en otra sesión.

- `app/src/main/java/dev/lumo/`: `MainActivity.kt` (Compose, cinco destinos, perfil opcional, aprendizaje y repaso); `Learning.kt` (normalización y tiempos); `Store.kt` (AndroidViewModel, flujo de estado y SQLite).
- `assets/course.json` v1: tres situaciones independientes, nueve ejercicios con contexto y explicación, nueve expresiones, modelos de diálogo y tres tareas orales sin evaluación. Material original pendiente de revisión editorial humana.
- `learner` v1: fila 1, JSON con nombre, estado por lección, entradas y feedback, finalizaciones, días locales, resultados agregados y próximas fechas UTC en milisegundos por id de expresión. Se puede reanudar desde Home; no guarda la pantalla exacta del repaso. Un botón quita una expresión guardada. Borrar datos del sistema borra todo. No se sincroniza con otros clientes.
- Repaso manual de guardadas: Again ahora, Hard 10 min, Good 24 h, Easy 72 h. No es FSRS ni diagnóstico. Sin audio en el APK. No hay backend, publicidad ni permisos de red en el cliente Android.

## Evidencia

`./gradlew assembleDebug testDebugUnitTest lintDebug` correcto en JDK 17. Lint sin incidencias. 10 pruebas sin fallos ni omisiones: seis de motor, tres de integración (arranque de actividad, validación del catálogo y cierre/reapertura real del helper SQLite en Robolectric) y una de recorrido Compose (perfil, lección, pausa, reanudación, guardado, repaso, recomendación y estadísticas). Robolectric 4.14.1 (MIT, solo prueba). `apksigner verify` correcto. SHA-256 de esta compilación: `1cdbdcdc2d5303cc8875d35e12db2e0250a700d99cfc3fff1a5066af5765908f` (la firma de depuración cambia según entorno).

ADB sin dispositivos y sin /dev/kvm. No afirmar validación física, cierre forzado del proceso en Android, comportamiento del teclado real, TalkBack, autonomía o rendimiento. La vista web de acompañamiento está fuera de este proyecto nativo; usa el mismo catálogo pero tiene almacenamiento independiente en navegador. No confundir sus controles de voz local o meta semanal con funciones Android.

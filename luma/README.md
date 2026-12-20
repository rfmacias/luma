# Lumo · English Immersion

Aplicación Android nativa de uso personal. Primera ruta: **City life** (material orientativo A1). Aprender a pedir indicaciones, pedir café y ubicarse en un autobús. La interfaz y los ejemplos están en inglés estadounidense. Sin cuenta, telemetría, micrófono, secretos, servidores ni permisos de Internet. No depende del visor web.

## Ejecutar

Abrir la raíz de este repositorio en Android Studio con JDK 17, Android SDK Platform 35, Platform Tools y Build Tools 34.0.0 instalados. Configurar ANDROID_HOME o sdk.dir en local.properties local. Gradle necesita red la primera vez para obtener dependencias y el entorno de Robolectric. Una vez instalada, la aplicación usa recursos locales.

- Linux/macOS: `./gradlew assembleDebug testDebugUnitTest lintDebug` (Windows: `gradlew.bat`).
- APK de desarrollo: `app/build/outputs/apk/debug/app-debug.apk`. Android 8.0+ (API 26). No es un lanzamiento de producción.
- Dispositivo de pruebas autorizado: `adb devices` y `adb install -r app/build/outputs/apk/debug/app-debug.apk`. Las actualizaciones requieren la misma firma. No desinstalar para resolver conflictos si hay datos importantes; aún no hay exportación.
- Informes: `app/build/reports/tests/testDebugUnitTest/index.html` y `app/build/reports/lint-results-debug.html`.

## Aceptación manual

1. Activar modo avión. Abrir Lumo, escribir un nombre o elegir Skip. Home debe funcionar sin registro.
2. Start lesson → elegir una pregunta sobre la ruta → Check answer. Comprobar feedback incluso en error. Save expression → Continue.
3. Salir y cerrar. Reabrir → Resume lesson debe continuar en el segundo ejercicio. Terminar los tres, incluido el hueco escrito. La finalización no implica dominio.
4. Review expressions → intentar decir la frase antes de Reveal expression. Good aplaza un día y Again permite repetir ahora. No se califica la voz.
5. Cerrar, abrir de nuevo. Verificar en Me el perfil, expresiones, contadores y lección completada. Home debe sugerir la siguiente. Revisar también Learn, Explore y Talk, rotación, escala de fuente y TalkBack.

Documentos: [especificación](docs/master_prompt.md), [decisiones](docs/DECISIONS.md), [avance](docs/PROGRESS.md) y [siguiente bloque](docs/NEXT_STEPS.md).

## Práctica escrita

En Android: Learn → Practice writing bajo una situación, o Finish lesson → Practice writing. En el acompañante web: Home → Writing, o el resumen de la lección. En Getting around town, pide indicaciones a la biblioteca (“How can I get to the library?”); luego usa Show a hint para indicar un giro (“Turn right at the bank.”). Comprueba un resultado independiente y otro con ayuda. Vuelve a probar con una frase no prevista y revisa la explicación. El resumen no se guarda y el perfil no cambia.

Pruebas web independientes: desde la raíz superior, con la web iniciada, ejecutar `node tests/journey.mjs` y `node tests/writing.mjs`, indicando `BASE_URL` (por defecto `http://localhost:3100`) y `CHROME_PATH` (por defecto `/usr/bin/chromium`). No sustituyen los tres objetivos Gradle ni pruebas en dispositivo.

## Repaso en contexto · Fase 1

Guarda “How do I get to …?” en la primera lección. En Android abre Home → Review expressions; en web Home → Flashcards. Antes de Reveal expression, elige **Try a new situation**. Pide indicaciones al museo: “How can I get to the museum?” Prueba también una respuesta no prevista, la pista y el reintento. **Rate my recall** muestra la expresión y las valoraciones; solo al seleccionar una se registra el repaso. Salir antes no programa nada. Con Good, volver de inmediato debe indicar “Practicing early”. El botón Reveal expression sigue disponible para el repaso oral original.

`node tests/recall.mjs` desde la raíz web, con las mismas variables de las otras pruebas. Usa perfiles de navegador temporales y adelanta el reloj del navegador para verificar el vencimiento. No altera el reloj del dispositivo. El proyecto Android se abre desde `luma/`.

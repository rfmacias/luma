# Lumo · English Immersion

Aplicación Android nativa de uso personal. Primera ruta: **City life** (material orientativo A1). Aprender a pedir indicaciones, pedir café y ubicarse en un autobús. La interfaz y los ejemplos están en inglés estadounidense. Sin cuenta, telemetría, micrófono, secretos, servidores ni permisos de Internet. No depende del visor web.

## Ejecutar

Abrir la raíz de este repositorio en Android Studio con JDK 17, Android SDK Platform 35, Platform Tools y Build Tools 34.0.0 instalados. Configurar ANDROID_HOME o sdk.dir en local.properties local. Gradle necesita red la primera vez para obtener dependencias y el entorno de Robolectric. Una vez instalada, la aplicación usa recursos locales.

- Linux/macOS: `./gradlew assembleDebug testDebugUnitTest lintDebug` (Windows: `gradlew.bat`).
- APK de desarrollo: `app/build/outputs/apk/debug/app-debug.apk`. Android 8.0+ (API 26). No es un lanzamiento de producción.
- Dispositivo de pruebas autorizado: `adb devices` y `adb install -r app/build/outputs/apk/debug/app-debug.apk`. Las actualizaciones requieren la misma firma. No desinstalar para resolver conflictos si hay datos importantes. Una versión anterior sin exportación no puede crear copias con esta función.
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

## Lectura de avisos · Fase 1

Home → Quick practice → **Reading** en web o **Reading · City signs** en Android. En el muelle, elige “Visitor center…” y “Left”: el aviso de respuesta correcta con evidencia equivocada debe permitir reintentar. Elige “Ferry tickets…” y “Left”. Comprueba la explicación, prueba una pista en otra pregunta y completa los tres avisos. Se cuentan las parejas correctas al primer intento sin pista, solo durante la ronda. Salir descarta la ronda, no la lección. No se evalúa producción ni se asigna nivel.

## Copia local de progreso v1

En **Me**, guarda primero los cambios de nombre. Usa **Export backup** y conserva el JSON sin editar en una ubicación privada, preferiblemente local. No está cifrado. Android usa el selector del sistema; un proveedor externo elegido por el usuario podría sincronizar el archivo. Las copias de Android y del navegador **no son intercambiables**. Incluyen el perfil guardado, los borradores de las lecciones, los días, los resultados acumulados, los guardados y sus fechas; no incluyen la pantalla abierta ni rondas temporales de lectura, escucha, repaso o escritura. Máximo 512 KiB.

Para probar sin arriesgar datos, usa perfiles de prueba. Deja una lección a medias, guarda una expresión y valórala. Exporta, cambia el nombre y abre **Import backup**. Prueba cancelar, seleccionar un archivo truncado y volver a importar el original. Solo **Replace profile** sustituye el progreso completo. No hay combinación ni deshacer: exporta el perfil actual antes de confirmar. Cierra y vuelve a abrir; revisa nombre, fecha de repaso y borrador. No desinstales una versión anterior con datos para solucionar un conflicto de firma.

Web: `node tests/reading.mjs` y `node tests/backup.mjs` con las mismas variables que `journey.mjs`. Usa `npm ci` desde la raíz web para instalar las versiones bloqueadas. Las descargas de Me requieren publicar `public/lumo-debug.apk` y `public/lumo-source.zip` junto a los recursos web.

## Comprensión auditiva · Fase 1

Home → **Listening** (Android: **Listening · City life**). En el primer ejercicio elige “Left” y comprueba que **Check answer** requiere reproducir el clip completo o abrir **Show transcript**. Reproduce, comprueba, lee la pista, pulsa **Try again** y elige “Right”. La explicación distingue el giro del lado de la calle. Prueba **Slow audio · 0.8×** en el segundo. Completa los demás con sonido normal y sin abrir el texto. Si aciertas esos cuatro al primer intento, el resumen indicará 4 de 6. Vuelve a Home: el borrador de la lección debe seguir disponible. Cerrar descarta la ronda. Web conserva **Listen to lesson dialogues** en el primer ejercicio, con la voz local opcional de antes.

Android incluye los seis MP3; probar en modo avión, con pausa de actividad, giro de pantalla y volumen multimedia a cero. La web sirve los MP3 desde el mismo sitio; no se garantiza funcionamiento web sin red. Para probar la web: `node tests/listening.mjs` con las mismas variables que `journey.mjs`. Comprueba la reproducción en el navegador, no la calidad acústica ni el sonido físico.

Desde la raíz web, después de los tres objetivos Gradle, ejecutar `ANDROID_HOME=/ruta/al/sdk bash package-android.sh` con Build Tools 34.0.0, zip y unzip. Comprueba firma y paridad de recursos y genera ambas descargas de Me. Mantener las copias web y Android del audio y los gráficos juntas. Incluir en la entrega el JAR oficial de Gradle 8.9 y conservar el permiso de ejecución de `luma/gradlew`. El APK debug no garantiza compatibilidad con firmas previas.

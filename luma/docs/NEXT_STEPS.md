# Próximo corte de Fase 1

1. Repetir el caso del README en Android 8 y 15: modo avión, cierre forzado tras guardar, rotación al escribir, cambio de fecha y tamaño de fuente 200 %. Verificar que no se pierdan los últimos cambios ni se repitan eventos. Probar lector de pantalla y teclado. Registrar dispositivo y resultados.
2. Separar composables de MainActivity, encapsular claves de progreso y asegurar escrituras pendientes ante cierre. Extraer preferencias y preparar migración no destructiva a entidades Room con pruebas de importación del JSON v1. Priorizar exportación local y recuperación antes de crear más historial.
3. Comprobar transferencia con respuestas escritas nuevas, distinguir aciertos con ayuda de producción y registrar intentos por objetivo. Revisar naturalidad con docente. Mejorar agenda de repasos y preferencias. No implementar FSRS sin evaluar implementación mantenida y licencia. Posponer IA, feeds y evaluación fonética.

### Ajuste tras la primera ronda de escritura

Del punto 3 ya hay seis situaciones de producción y distinción por ronda (independiente / con ayuda o reintento). Falta la revisión editorial de variantes, especialmente respuestas válidas no previstas, y probar transferencia diferida. No registrar intentos históricos antes de exportación/recuperación. Mantener como prioridad las pruebas en dispositivo y la protección del progreso de los puntos 1 y 2. Verificar también rotación con una pista abierta y reintento tras mostrar el modelo.

### Tras el repaso en contexto

Hay nueve situaciones vinculadas a tarjetas y una prueba web de vencimiento simulado, no evidencia de retención tras un día real. La Fase 1 sigue abierta. Prioridad técnica: exportación y restauración locales con validación previa, confirmación y recuperación ante fallo, manteniendo las claves v1. Antes de instalar con otra firma no borrar la versión existente. Repetir el punto 1 en hardware, incluyendo rotación con borrador de repaso, salida sin puntuar y una sola valoración al reanudar. Probar las variantes con docente y situaciones no vistas tras una demora real antes de ampliar el registro de resultados. Revisar las alertas de dependencias de desarrollo en un cambio aislado.

### Tras lectura y copias sobre c9a885e

- Ya hay exportación/importación por cliente, sin sincronización. Prioridad: probar el selector de documentos con almacenamiento local en Android 8 y 15, cancelación, rotación, falta de espacio, interrupción de escritura y recuperación real en otra instalación de prueba. No borrar la instalación de uso. Probar cierre forzado tras una edición normal; sigue siendo asíncrona.
- Repetir aceptación de lectura con TalkBack, fuente al 200 % y rotación tras elegir solo la línea. Revisar con docente las seis tareas y comparar con avisos no vistos después de una demora real. No convertir el resumen de lectura en puntuación de nivel.
- Proteger la distribución: asegurar que recursos, wrapper y artefactos de descarga estén disponibles al desplegar desde un clon limpio. Mantener firma privada estable fuera del repositorio. Seguir con migración probada y revisión aislada de dependencias antes de ampliar historial.

### Tras escucha sobre 14e44cf

1. Probar en Android 8 y 15 la reproducción normal, lenta e interrumpida, cambio de aplicación, giro y regreso con respuesta seleccionada; confirmar que no quedan dos audios ni se suman dos respuestas. Verificar con TalkBack y fuente al 200 %. Mantener las pruebas pendientes de copias, cierre forzado y recuperación indicadas arriba.
2. Revisar con docente y oyentes la claridad y correspondencia de cada grabación, especialmente fifteen/fifty, y la naturalidad de pistas y distractores. Probar variaciones no vistas, otra voz y una demora real antes de sacar conclusiones de transferencia. No deducir dominio de un clic o un fin de reproducción.
3. Antes de ampliar historial, proteger las escrituras pendientes y ensayar migración desde v1 con copias de prueba. Revisar las alertas de desarrollo sin actualizaciones forzadas. Comprobar `bash package-android.sh` y las descargas en cada entrega desde clon limpio, con firma estable gestionada fuera del repositorio.

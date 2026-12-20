# Próximo corte de Fase 1

1. Repetir el caso del README en Android 8 y 15: modo avión, cierre forzado tras guardar, rotación al escribir, cambio de fecha y tamaño de fuente 200 %. Verificar que no se pierdan los últimos cambios ni se repitan eventos. Probar lector de pantalla y teclado. Registrar dispositivo y resultados.
2. Separar composables de MainActivity, encapsular claves de progreso y asegurar escrituras pendientes ante cierre. Extraer preferencias y preparar migración no destructiva a entidades Room con pruebas de importación del JSON v1. Priorizar exportación local y recuperación antes de crear más historial.
3. Comprobar transferencia con respuestas escritas nuevas, distinguir aciertos con ayuda de producción y registrar intentos por objetivo. Revisar naturalidad con docente. Mejorar agenda de repasos y preferencias. No implementar FSRS sin evaluar implementación mantenida y licencia. Posponer IA, feeds y evaluación fonética.

### Ajuste tras la primera ronda de escritura

Del punto 3 ya hay seis situaciones de producción y distinción por ronda (independiente / con ayuda o reintento). Falta la revisión editorial de variantes, especialmente respuestas válidas no previstas, y probar transferencia diferida. No registrar intentos históricos antes de exportación/recuperación. Mantener como prioridad las pruebas en dispositivo y la protección del progreso de los puntos 1 y 2. Verificar también rotación con una pista abierta y reintento tras mostrar el modelo.

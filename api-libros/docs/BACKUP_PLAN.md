# Plan de Respaldos (Backups) — API Libros

## 1. Información a respaldar

| Elemento | Descripción | Prioridad |
|---|---|---|
| Base de datos PostgreSQL | Tabla `libros` y su estructura (esquema completo) | Crítica |
| Variables de entorno | Configuración de producción (guardada fuera del repositorio, en el gestor de secretos de la plataforma) | Alta |
| Código fuente | Repositorio Git (ya versionado y respaldado en GitHub) | Alta |

El código fuente **no requiere un backup adicional** porque GitHub actúa como repositorio distribuido (cada clon local es en sí mismo una copia completa del historial). El foco del plan de backups es la **base de datos**, que es el único dato que cambia fuera del control de versiones.

## 2. Frecuencia de los respaldos

| Tipo de respaldo | Frecuencia | Herramienta |
|---|---|---|
| Backup automático completo (snapshot) | Diario (1 vez al día, de madrugada) | Backups automáticos de la plataforma cloud (Render / Railway) o `pg_dump` programado |
| Backup manual antes de cambios riesgosos | Antes de cada migración de esquema o despliegue mayor | `pg_dump` manual |
| Retención | Se conservan los últimos 7 backups diarios y 4 backups semanales | Rotación automática |

## 3. Lugar de almacenamiento

- **Principal:** almacenamiento gestionado por la plataforma cloud (por ejemplo, los backups automáticos de discos/bases de datos de Render o Railway), separado físicamente de la instancia activa de la base de datos.
- **Secundario (recomendado):** copia adicional en almacenamiento externo (por ejemplo, un bucket de Google Drive o Amazon S3), generada mediante `pg_dump` y subida con un script/cron independiente del proveedor de hosting, para evitar depender de un único proveedor.

Comando de referencia para generar un respaldo manual:

```bash
# Genera un respaldo comprimido de la base de datos completa
pg_dump "$DATABASE_URL" -F c -f backup_$(date +%Y%m%d_%H%M).dump
```

## 4. Procedimiento de recuperación ante fallos

1. **Detectar el incidente:** el endpoint `/health` responde con `status: "degraded"` o código `503`, o el monitoreo externo (ver sección de monitoreo del README) genera una alerta.
2. **Confirmar el alcance del daño:** revisar logs de la plataforma cloud y determinar si el problema es de conexión, corrupción de datos o pérdida de información.
3. **Detener escritura de tráfico si es necesario:** pausar temporalmente el servicio o ponerlo en modo mantenimiento para evitar que se sigan escribiendo datos inconsistentes.
4. **Restaurar el respaldo más reciente:**
   ```bash
   pg_restore -d "$DATABASE_URL" --clean --if-exists backup_YYYYMMDD_HHMM.dump
   ```
5. **Validar la restauración:** ejecutar `SELECT COUNT(*) FROM libros;` y comparar con el conteo esperado antes del incidente; probar los endpoints `GET /api/libros` y `GET /health`.
6. **Reanudar el servicio** y monitorear durante las siguientes horas para confirmar estabilidad.
7. **Documentar el incidente:** fecha, causa raíz, respaldo utilizado y tiempo total de recuperación, para mejorar el plan.

## 5. Responsable y revisión del plan

- Responsable del respaldo y la recuperación: administrador del proyecto (docente/desarrollador a cargo).
- Este plan debe revisarse cada vez que cambie el proveedor cloud o la estructura de la base de datos.

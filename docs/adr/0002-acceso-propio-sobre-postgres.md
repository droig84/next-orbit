# Acceso propio sobre PostgreSQL

**Estado:** propuesta, 28 de diciembre de 2026.

En esta edición el sistema no envía correos y todas las personas parten con una clave inicial común, más corta que lo que recomiendan los servicios de identidad. Por eso el portal maneja claves y sesiones en su propia base:

- La clave inicial es una variable de entorno y no se guarda por persona. Una cuenta sin clave propia solo puede crearla.
- Las claves propias se guardan con scrypt. De cada sesión se guarda solo un hash, y la cookie no es legible desde el navegador.
- El límite de intentos es por correo. Por IP bloquearía a una sala completa conectada a la misma red.
- El servidor consulta PostgreSQL directamente. Las tablas tienen RLS sin políticas, lo que las cierra a la API pública de Supabase.

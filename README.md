# NEXT ORBIT

Portal de participación por ediciones: cada persona completa actividades, enciende los módulos de su estación y aparece en el ranking.

Es una sola aplicación Next.js con TypeScript y PostgreSQL. Las decisiones están en [docs/adr](docs/adr).

## Partir en local

Requiere Node 22 y PostgreSQL 16 o posterior, con las bases `next_orbit` y `next_orbit_test`.

```sh
npm install
cp .env.example .env.local   # ajustar la conexión y la clave inicial
npm run db:migrar
npm run db:demo              # edición y personas ficticias, solo en una base vacía
npm run dev
```

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run db:migrar` | Aplica las migraciones pendientes de `db/migraciones` |
| `npm run edicion:crear -- "Nombre" 14` | Crea una edición con esa cantidad de módulos y la deja como la activa |
| `npm run equipo:cuenta -- persona@empresa.com "Nombre"` | Crea una cuenta del panel, o le genera una clave nueva si ya existe. La clave se muestra una sola vez |
| `npm run participantes:importar -- datos/base.csv` | Agrega o actualiza personas en la edición activa. Columnas: correo, nombre, pais, telefono |
| `npm run participantes:restablecer -- persona@empresa.com` | Devuelve una cuenta a la clave inicial, sin perder su avance |
| `npm test`, `npm run lint`, `npm run typecheck` | Verificaciones. Las pruebas borran la base `TEST_DATABASE_URL` |

## Entorno en línea

Corre en Vercel, con la base en Supabase, ambos en São Paulo. Cada cambio en `main` aplica las migraciones pendientes y se publica; las demás ramas no se publican.

1. **Supabase:** crear el proyecto en São Paulo y apagar **Integrations > Data API**, que el portal no usa. En **Connect**, copiar la cadena de **Transaction pooler** (puerto 6543).
2. **Vercel:** importar el repositorio y definir, solo para Production, `DATABASE_URL` con esa cadena y `CLAVE_INICIAL`. Un cambio en estas variables rige desde la siguiente publicación.
3. **Datos:** guardar las mismas variables en `.env.pruebas`, que git ignora, y correr los comandos con ese archivo:

```sh
npx tsx --env-file=.env.pruebas scripts/demo.ts
npx tsx --env-file=.env.pruebas scripts/cuenta-equipo.ts persona@empresa.com "Nombre"
```

El entorno de pruebas lleva solo datos ficticios.

## Reglas implementadas

- Solo ingresan personas de la base. La primera vez usan la clave inicial (`CLAVE_INICIAL`) y deben crear una propia antes de ver el portal.
- Crear la clave completa la actividad de acceso: enciende el módulo 1 y suma 1.000 puntos, una sola vez.
- Un módulo se enciende al completar todas sus actividades publicadas. No hay orden entre módulos. El mapa se dibuja para la cantidad de módulos de la edición, y sus paneles solares se encienden al completarlos todos.
- El ranking muestra a quienes ya crearon su clave. En un empate va primero quien ingresó antes.
- La clave propia tiene al menos 8 caracteres, con una letra y un número. Se cambia desde el perfil, con la actual, y eso cierra las demás sesiones.
- El portal está en español, portugués e inglés. Parte en el idioma del navegador y recuerda el que la persona elija. Los textos están en `lib/textos`. El panel existe solo en español.
- Tras 10 intentos fallidos con un correo, ese correo espera 15 minutos.
- El panel del equipo está en `/equipo`, con cuentas propias y sesiones de 12 horas. Permite ver quién ingresó, agregar personas a mano, restablecer claves y exportar la lista.

## Datos

El repositorio nunca debe contener datos de participantes, claves ni conexiones. Los CSV, los Excel, los `.env` y la carpeta `datos/` están excluidos de git.

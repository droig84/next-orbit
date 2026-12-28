import { LARGO_MINIMO_CLAVE } from "../reglas-clave";

export const es = {
  marca: "NEXT ORBIT",
  idioma: "Idioma",
  menu: { estacion: "Estación", ranking: "Ranking", perfil: "Mi perfil" },
  ingresar: {
    titulo: "Prepárate para el despegue",
    correo: "Correo corporativo",
    clave: "Contraseña",
    boton: "Ingresar",
    enviando: "Ingresando…",
    ayuda:
      "¿Primera vez aquí? Usa la clave inicial que te entregó el equipo. Si olvidaste tu contraseña, pídele al equipo que la restablezca.",
    errores: {
      credenciales: "El correo o la contraseña no coinciden. Revísalos e intenta otra vez.",
      demasiados_intentos: "Hubo demasiados intentos con este correo. Espera 15 minutos o pide ayuda al equipo.",
    },
  },
  clave: {
    nueva: "Contraseña nueva",
    repetida: "Repite la contraseña nueva",
    requisito: `Al menos ${LARGO_MINIMO_CLAVE} caracteres, con una letra y un número.`,
    enviando: "Guardando…",
    errores: {
      distintas: "Las contraseñas no coinciden.",
      corta: `La contraseña debe tener al menos ${LARGO_MINIMO_CLAVE} caracteres.`,
      larga: "La contraseña es demasiado larga.",
      simple: "La contraseña debe tener al menos una letra y un número.",
      es_inicial: "Elige una contraseña distinta de la clave inicial.",
      es_correo: "Elige una contraseña distinta de tu correo.",
      ya_creada: "Esta cuenta ya tiene contraseña. Sal e ingresa con ella, o pide al equipo que la restablezca.",
      es_la_misma: "Elige una contraseña distinta de la actual.",
      actual_incorrecta: "La contraseña actual no es correcta.",
      demasiados_intentos: "Hubo demasiados intentos. Espera 15 minutos o pide ayuda al equipo.",
    },
  },
  crearClave: {
    titulo: "Crea tu contraseña",
    intro: "Es tu primera misión: al guardarla enciendes el módulo 1 de tu estación.",
    boton: "Guardar y encender el módulo 1",
  },
  perfil: {
    datos: "Tus datos vienen de la base del programa. Si algo está mal, avísale a tu coordinación local.",
    idioma: "Idioma de la plataforma",
    idiomaNota: "El cambio se aplica al instante en todo el portal.",
    clave: "Cambiar contraseña",
    actual: "Contraseña actual",
    boton: "Guardar contraseña",
    guardada: "Contraseña actualizada. Cerramos tus otras sesiones; úsala la próxima vez que entres.",
    olvido: "¿No recuerdas la actual? Cierra sesión y pide al equipo que la restablezca a la clave inicial.",
    salir: "Cerrar sesión",
  },
  estacion: {
    saludo: (nombre: string) => `Hola, ${nombre}`,
    bienvenida: "¡Módulo 1 encendido! Tu estación ya está en órbita.",
    titulo: "Tu estación",
    leyenda: "Colores del mapa",
    descripcion: (n: number, total: number) => `Mapa de la estación con ${n} de ${total} módulos encendidos`,
    encendidos: (n: number, total: number) => `${n} de ${total} módulos encendidos`,
    modulo: (posicion: number) => `Módulo ${posicion}`,
    avance: (hechas: number, total: number) => `${hechas} de ${total}`,
    puntos: "Puntos",
    puesto: "Puesto",
    estados: {
      encendido: "Encendido",
      en_progreso: "En progreso",
      pendiente: "Pendiente",
      proximamente: "Próximamente",
    },
  },
  ranking: {
    titulo: "Ranking",
    intro: "Si hay empate, va primero quien ingresó antes.",
    puesto: "Puesto",
    nombre: "Nombre",
    pais: "País",
    puntos: "Puntos",
    tu: "Tú",
  },
};

export type Textos = typeof es;

import { LARGO_MINIMO_CLAVE } from "./acceso";

/** Textos de la interfaz en un solo lugar, para sumar portugués e inglés sin tocar las pantallas. */
export const textos = {
  marca: "NEXT ORBIT",
  menu: { estacion: "Estación", ranking: "Ranking", salir: "Salir" },
  ingresar: {
    titulo: "Prepárate para el despegue",
    correo: "Correo corporativo",
    clave: "Contraseña",
    boton: "Ingresar",
    enviando: "Ingresando…",
    ayuda: "¿Primera vez aquí? Usa la clave inicial que te entregó el equipo. Si olvidaste tu contraseña, pídele al equipo que la restablezca.",
    errores: {
      credenciales: "El correo o la contraseña no coinciden. Revísalos e intenta otra vez.",
      demasiados_intentos: "Hubo demasiados intentos con este correo. Espera 15 minutos o pide ayuda al equipo.",
    },
  },
  crearClave: {
    titulo: "Crea tu contraseña",
    intro: "Es tu primera misión: al guardarla enciendes el módulo 1 de tu estación.",
    clave: "Nueva contraseña",
    repetida: "Repite la contraseña",
    requisito: `Al menos ${LARGO_MINIMO_CLAVE} caracteres.`,
    boton: "Guardar y encender el módulo 1",
    enviando: "Guardando…",
    errores: {
      distintas: "Las contraseñas no coinciden.",
      corta: `La contraseña debe tener al menos ${LARGO_MINIMO_CLAVE} caracteres.`,
      larga: "La contraseña es demasiado larga.",
      es_inicial: "Elige una contraseña distinta de la clave inicial.",
      es_correo: "Elige una contraseña distinta de tu correo.",
      ya_creada: "Esta cuenta ya tiene contraseña. Sal e ingresa con ella, o pide al equipo que la restablezca.",
    },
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
  equipo: {
    panel: "Panel del equipo",
    ingresar: { titulo: "Panel del equipo", correo: "Correo", clave: "Contraseña" },
    titulo: "¿Quién ya subió a bordo?",
    intro: "Entrar y crear la contraseña enciende el módulo 1.",
    sinEdicion: "Todavía no hay una edición activa.",
    agregar: "Agregar participante",
    exportar: "Exportar a Excel",
    resumen: {
      ingresaron: "Ingresaron y encendieron el módulo 1",
      pendientes: "Aún no ingresan",
      restablecidas: "Claves restablecidas",
      aBordo: "Tripulación a bordo",
    },
    alta: {
      titulo: "Agregar participante a mano",
      intro:
        "Para quien no venía en la base. Entra con su correo y la clave inicial, y luego crea su contraseña como todos. El sistema no le escribe: envíale tú las instrucciones.",
      nombre: "Nombre y apellido",
      correo: "Correo corporativo (será su usuario)",
      telefono: "Teléfono (opcional)",
      pais: "País",
      boton: "Agregar con la clave inicial",
      enviando: "Agregando…",
      errores: {
        faltan_datos: "Escribe el nombre y el correo corporativo.",
        correo_invalido: "Ese correo no parece válido. Revisa que tenga @ y dominio.",
        ya_esta: "Ese correo ya está en la lista. Búscalo abajo.",
      },
    },
    restablecer: {
      boton: "Restablecer clave",
      etiqueta: (nombre: string) => `Restablecer la clave de ${nombre}`,
      pregunta: (nombre: string) => `¿Restablecer la clave de ${nombre}?`,
      detalle:
        "Su contraseña actual deja de servir: vuelve a entrar con la clave inicial y crea una nueva. Conserva sus puntos. El sistema no envía correos: avísale tú.",
      confirmar: "Sí, restablecer",
    },
    cancelar: "Cancelar",
    avisos: {
      agregada: (nombre: string) => `Agregamos a ${nombre} con la clave inicial. Envíale las instrucciones.`,
      restablecida: (nombre: string) => `Clave de ${nombre} restablecida. Avísale para que entre y cree una nueva.`,
    },
    lista: {
      titulo: "Participantes",
      buscar: "Nombre o correo",
      pais: "País",
      estado: "Estado",
      todos: "Todos",
      filtrar: "Buscar",
      persona: "Persona",
      primerIngreso: "Primer ingreso",
      puntos: "Puntos",
      accion: "Acción",
      altaManual: "Alta manual",
      vacia: "Nadie coincide con esa búsqueda. Prueba con otro nombre o quita el filtro.",
      mostrando: (n: number, total: number) => `Mostrando ${n} de ${total}`,
      estados: { ingreso: "Ingresó", pendiente: "Pendiente", restablecida: "Clave restablecida" },
      sinAccion: { pendiente: "Aún con la clave inicial", restablecida: "Creará clave nueva al entrar" },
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

export function formatearPuntos(puntos: number): string {
  return Math.round(puntos).toLocaleString("es-CL");
}

const fecha = new Intl.DateTimeFormat("es-CL", {
  timeZone: "America/Santiago",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Fecha y hora de Chile continental, la referencia del equipo. */
export function formatearFecha(instante: Date): string {
  return fecha.format(instante);
}

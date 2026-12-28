import { es } from "./es";

/** Textos del panel, que es una herramienta interna y existe solo en español. */
export const textosEquipo = {
  marca: es.marca,
  salir: es.perfil.salir,
  panel: "Panel del equipo",
  ingresar: {
    titulo: "Panel del equipo",
    correo: "Correo",
    clave: es.ingresar.clave,
    mostrar: es.ingresar.mostrar,
    ocultar: es.ingresar.ocultar,
    boton: es.ingresar.boton,
    enviando: es.ingresar.enviando,
    errores: es.ingresar.errores,
  },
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
};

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

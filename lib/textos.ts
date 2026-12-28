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

export function formatearPuntos(puntos: number): string {
  return Math.round(puntos).toLocaleString("es-CL");
}

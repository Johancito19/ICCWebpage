const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export const HORAS_ANTES_DE_ELIMINAR_EVENTO = 72;

const DESFASE_HONDURAS = "-06:00";

function partesIso(fechaIso: string): [number, number, number] | null {
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaIso.trim());
  if (!coincidencia) return null;
  return [Number(coincidencia[1]), Number(coincidencia[2]), Number(coincidencia[3])];
}

export function fechaLarga(fechaIso: string): string {
  const partes = partesIso(fechaIso);
  if (!partes) return fechaIso;
  const [anio, mes, dia] = partes;
  const diaSemana = new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay();
  return `${DIAS[diaSemana]}, ${dia} de ${MESES[mes - 1]} de ${anio}`;
}

export function horaLegible(hora: string): string {
  const coincidencia = /^(\d{1,2}):(\d{2})/.exec(hora.trim());
  if (!coincidencia) return hora;
  const horas = Number(coincidencia[1]);
  const sufijo = horas < 12 ? "a. m." : "p. m.";
  return `${horas % 12 || 12}:${coincidencia[2]} ${sufijo}`;
}

export function momentoEvento(fechaIso: string, hora: string): Date | null {
  if (!partesIso(fechaIso)) return null;
  const horaValida = /^\d{2}:\d{2}/.test(hora) ? hora.slice(0, 5) : "23:59";
  return new Date(`${fechaIso}T${horaValida}:00${DESFASE_HONDURAS}`);
}

export function momentoEliminacionEvento(fechaIso: string, hora: string): Date | null {
  const inicio = momentoEvento(fechaIso, hora);
  if (!inicio) return null;
  return new Date(inicio.getTime() + HORAS_ANTES_DE_ELIMINAR_EVENTO * 60 * 60 * 1000);
}

export function esEnlace(texto: string): boolean {
  return /^https?:\/\/\S+$/i.test(texto.trim());
}

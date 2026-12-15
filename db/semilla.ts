/**
 * DATOS INICIALES de la base de datos (semilla).
 *
 * Son los textos y datos de la fase 1. `scripts/db-preparar.ts` los copia a la
 * base de datos en cada compilación, solo lo que todavía no existe: nunca
 * sobrescribe lo que el equipo haya cambiado en el panel. Desde la fase 2, el
 * contenido se cambia en el panel, no aquí (§0, regla 8).
 *
 * - `null` = dato que falta: no se muestra en la web (§0, regla 4).
 * - `*palabra*` = palabra destacada en Terracota.
 * - Inglés: BORRADOR traducido desde el español, pendiente de revisión (§8).
 */
import type { Ajustes, Evento, Plantilla, Texto } from '../content/tipos';
import type { MapaContenidos } from '../content/bloques';

export type EventoSemilla = Omit<Evento, 'id'>;

// ─── eventos ──────────────────────────────────────────────────────────────
// 🟡 Duraciones y pasos: modelos de evento B1, PROPUESTA sin aprobar.
// Días y horas sin decidir (null): la web muestra «Día y hora por anunciar».

const INCLUYE: Texto = {
  es: 'dos consumiciones y picoteo',
  en: 'two drinks and snacks',
};

export const semillaEventos: EventoSemilla[] = [
  {
    slug: 'idiomas',
    orden: 1,
    estado: 'activo',
    nombre: { es: 'Meeting point · Intercambio de idiomas', en: 'Meeting point · Language exchange' },
    nota: { es: 'idiomas', en: 'languages' },
    paraQuien: null,
    entradilla: {
      es: 'Mesas por idioma para practicar español, inglés y otros idiomas con gente de aquí y de fuera. Da igual tu nivel.',
      en: 'Tables by language to practise Spanish, English and other languages with locals and people from abroad. Any level is welcome.',
    },
    pasos: [
      {
        es: 'Llegas, coges tu pegatina con el idioma que hablas y el que quieres practicar',
        en: 'When you arrive, pick up a sticker with the language you speak and the one you want to practise',
      },
      { es: 'Te sentamos en una mesa con gente de otros idiomas', en: 'We seat you at a table with speakers of other languages' },
      { es: 'Dos rondas de 25 minutos, mitad en cada idioma', en: 'Two 25-minute rounds, half in each language' },
      { es: 'Al final, conversación libre con algo para picar', en: 'To finish, open conversation with something to snack on' },
    ],
    diaSemana: null,
    hora: null,
    duracionMinutos: 120,
    precioEuros: 8,
    incluye: INCLUYE,
    aforoPorDefecto: 40,
    plazasWebPorDefecto: null,
    foto: null, // provisional: /fotos/rincon.jpg cuando esté subida
    fotoAlt: { es: 'Rincón con sillones en InmoCafé', en: 'Corner with armchairs at InmoCafé' },
  },
  {
    slug: 'networking',
    orden: 2,
    estado: 'activo',
    nombre: { es: 'Café de networking', en: 'Networking coffee' },
    nota: { es: 'networking', en: 'networking' },
    paraQuien: null,
    entradilla: {
      es: 'Para autónomos, emprendedores y gente que teletrabaja. Te presentas en un minuto y conoces a quien puede ayudarte o necesitarte.',
      en: 'For freelancers, entrepreneurs and remote workers. Introduce yourself in one minute and meet people who can help you or need you.',
    },
    pasos: [
      {
        es: 'Llegas y te ponemos una etiqueta con tu nombre y a qué te dedicas',
        en: 'When you arrive, we give you a name tag saying what you do',
      },
      { es: 'Ronda de presentaciones: un minuto cada uno', en: 'Round of introductions: one minute each' },
      { es: 'Conversación libre con algo para picar', en: 'Open conversation with something to snack on' },
      {
        es: 'Cada mes cambia un poco el formato: charla corta o «Necesito / Ofrezco»',
        en: 'The format changes a little each month: a short talk or “I need / I offer”',
      },
    ],
    diaSemana: null,
    hora: null,
    duracionMinutos: 90,
    precioEuros: 8,
    incluye: INCLUYE,
    aforoPorDefecto: 40,
    plazasWebPorDefecto: null,
    foto: null, // provisional: /fotos/rincon.jpg cuando esté subida
    fotoAlt: { es: 'Rincón con sillones en InmoCafé', en: 'Corner with armchairs at InmoCafé' },
  },
  {
    slug: 'club-de-lectura',
    orden: 3,
    estado: 'activo',
    nombre: { es: 'Club de lectura InmoCafé', en: 'InmoCafé book club' },
    nota: { es: 'club de lectura', en: 'book club' },
    paraQuien: null,
    entradilla: {
      es: 'Un libro al mes, comentado por partes cada semana. Te puedes unir aunque el mes ya haya empezado.',
      en: 'One book a month, discussed part by part every week. You can join even if the month has already started.',
    },
    pasos: [
      { es: 'Cada semana se comenta una parte del libro del mes', en: 'Each week we discuss one part of the book of the month' },
      { es: 'Ronda rápida: qué te ha parecido', en: 'Quick round: what did you think?' },
      { es: 'Conversación guiada con algo para picar', en: 'Guided conversation with something to snack on' },
      { es: 'La última semana se vota el libro siguiente', en: 'In the last week we vote for the next book' },
    ],
    diaSemana: null,
    hora: null,
    duracionMinutos: 90,
    precioEuros: 8,
    incluye: INCLUYE,
    aforoPorDefecto: 40,
    plazasWebPorDefecto: null,
    foto: null, // provisional: /fotos/rincon.jpg cuando esté subida
    fotoAlt: { es: 'Rincón con sillones en InmoCafé', en: 'Corner with armchairs at InmoCafé' },
  },
];


// ─── ajustes ──────────────────────────────────────────────────────────────
export const semillaAjustes: Ajustes = {
  direccion: { calle: 'C/ Pablo Iglesias, 15', codigoPostal: '03004', ciudad: 'Alicante' },
  enlaceMapa: 'https://www.google.com/maps/dir/?api=1&destination=C%2F+Pablo+Iglesias+15%2C+03004+Alicante',
  mapaIncrustado: 'https://www.google.com/maps?q=C%2F+Pablo+Iglesias+15%2C+03004+Alicante&output=embed',
  horario: {
    lunes: [{ abre: '9:00', cierra: '14:00' }, { abre: '16:00', cierra: '20:00' }],
    martes: [{ abre: '9:00', cierra: '14:00' }, { abre: '16:00', cierra: '20:00' }],
    miercoles: [{ abre: '9:00', cierra: '14:00' }, { abre: '16:00', cierra: '20:00' }],
    jueves: [{ abre: '9:00', cierra: '14:00' }, { abre: '16:00', cierra: '20:00' }],
    viernes: [{ abre: '9:00', cierra: '14:00' }, { abre: '16:00', cierra: '20:00' }],
    sabado: [{ abre: '9:00', cierra: '14:00' }],
    domingo: [],
  },
  cierresEspeciales: [],
  contacto: {
    telefono: '633 92 50 95',
    whatsapp: '633 92 50 95',
    correo: 'info@inmocafealicante.com',
    instagram: 'inmo.cafealicante',
    tiktok: 'inmocafealicante',
  },
  carta: null,
  // ⚪ D7: categorías y duración propuestas en la maqueta, sin confirmar.
  tablon: {
    categorias: [
      { es: 'Muebles y hogar', en: 'Furniture and home' },
      { es: 'Electrónica', en: 'Electronics' },
      { es: 'Ropa y complementos', en: 'Clothes and accessories' },
      { es: 'Libros', en: 'Books' },
      { es: 'Clases y servicios', en: 'Lessons and services' },
      { es: 'Otros', en: 'Other' },
    ],
    duracionDias: 30,
  },
};

// ─── contenidos (clave «página.bloque», ver content/bloques.ts) ───────────
export const semillaContenidos: MapaContenidos = {
  "comun.pie": {"es":"InmoCafé, el espacio de SpainShopper","en":"InmoCafé, a SpainShopper space"},
  "comun.descripcion": {"es":"Una cafetería dentro de una inmobiliaria en el centro de Alicante: café, desayunos, sitio para trabajar y eventos cada semana.","en":"A café inside an estate agency in central Alicante: coffee, breakfast, a place to work and events every week."},
  "inicio.etiqueta": {"es":"En el centro de Alicante","en":"In the centre of Alicante"},
  "inicio.titulo": {"es":"Una cafetería dentro de una *inmobiliaria*","en":"A café inside an *estate agency*"},
  "inicio.texto": {"es":"Entra, pide un café y quédate el rato que quieras: a tomar algo, a trabajar con el portátil o a uno de los eventos de cada semana. Nadie te vende nada por entrar.","en":"Come in, order a coffee and stay as long as you like: for a drink, to work on your laptop or for one of our weekly events. Nobody will try to sell you anything."},
  "inicio.notaFoto": {"es":"tu espacio, tu café","en":"tu espacio, tu café"},
  "inicio.foto": {"src":"/fotos/portada.jpg","foco":"50% 50%"},
  "inicio.fotoAlt": {"es":"La sala de InmoCafé, con mesas, sillas de bambú y la barra al fondo","en":"The InmoCafé room, with tables, bamboo chairs and the counter at the back"},
  "inicio.conceptoEtiqueta": {"es":"Así funciona","en":"How it works"},
  "inicio.conceptoTitulo": {"es":"Inmo *+* café","en":"Inmo *+* café"},
  "inicio.inmoNota": {"es":"inmo","en":"inmo"},
  "inicio.inmoTitulo": {"es":"El local de una inmobiliaria","en":"An estate agency’s premises"},
  "inicio.inmoTexto": {"es":"La cafetería está dentro de una inmobiliaria del centro.","en":"The café is inside an estate agency in the city centre."},
  "inicio.cafeNota": {"es":"café","en":"café"},
  "inicio.cafeTitulo": {"es":"Una cafetería de verdad","en":"A real café"},
  "inicio.cafeTexto": {"es":"Cafés, desayunos, tostadas, batidos y crepes. Mesas, wifi y enchufes.","en":"Coffee, breakfast, toast, milkshakes and crêpes. Tables, wifi and sockets."},
  "inicio.resultadoTitulo": {"es":"Tu espacio para tomar algo, trabajar y conocer gente","en":"Your place to have a drink, work and meet people"},
  "inicio.eventosEtiqueta": {"es":"Próximos eventos","en":"Upcoming events"},
  "inicio.eventosTitulo": {"es":"Próximos eventos","en":"Upcoming events"},
  "inicio.tablonEtiqueta": {"es":"Tablón de compraventa","en":"Buy & sell noticeboard"},
  "inicio.tablonTitulo": {"es":"Lo último del tablón","en":"Latest on the noticeboard"},
  "inicio.tablonVacio": {"es":"Todavía no hay anuncios.","en":"There are no ads yet."},
  "inicio.visitaTitulo": {"es":"Ven a vernos","en":"Come and see us"},
  "inicio.acceso1Titulo": {"es":"Tomar algo","en":"Have a drink"},
  "inicio.acceso1Subtitulo": {"es":"La carta","en":"The menu"},
  "inicio.acceso2Titulo": {"es":"Trabajar","en":"Work"},
  "inicio.acceso2Subtitulo": {"es":"El espacio","en":"The space"},
  "inicio.acceso3Titulo": {"es":"Eventos","en":"Events"},
  "inicio.acceso3Subtitulo": {"es":"Cada semana","en":"Every week"},
  "inicio.acceso4Titulo": {"es":"Tablón","en":"Noticeboard"},
  "inicio.acceso4Subtitulo": {"es":"Compra y vende","en":"Buy and sell"},
  "eventos.etiqueta": {"es":"Eventos","en":"Events"},
  "eventos.titulo": {"es":"Cada semana, un plan para conocer gente","en":"Every week, a plan to meet people"},
  "eventos.texto": {"es":"Elige el que te interesa. La entrada incluye dos bebidas y algo para picar.","en":"Choose the one you like. Entry includes two drinks and something to snack on."},
  "eventos.avisameTitulo": {"es":"Avísame de los próximos","en":"Let me know about the next ones"},
  "eventos.avisameTexto": {"es":"Déjanos tu correo y te avisamos de las próximas fechas.","en":"Leave us your email and we'll let you know about the next dates."},
  "espacio.nota": {"es":"pasa y quédate","en":"come in and stay"},
  "espacio.titulo": {"es":"El espacio","en":"The space"},
  "espacio.fotoBarra": {"src":"/fotos/espacio-barra.jpg","foco":"32% 38%"},
  "espacio.fotoBarraAlt": {"es":"Un café con leche sobre la barra de InmoCafé","en":"A white coffee on the InmoCafé counter"},
  "espacio.cafeTitulo": {"es":"El café","en":"The café"},
  "espacio.cafeTexto": null,
  "espacio.mesasTitulo": {"es":"Las mesas","en":"The tables"},
  "espacio.fotoMesa": {"src":"/fotos/espacio-mesa.jpg","foco":"40% 30%"},
  "espacio.fotoMesaAlt": {"es":"Mesa con un portátil y sillas de bambú en InmoCafé","en":"Table with a laptop and bamboo chairs at InmoCafé"},
  "espacio.wifi": {"es":"Sí","en":"Yes"},
  "espacio.enchufes": {"es":"Sí, en la pared","en":"Yes, along the wall"},
  "espacio.mesas": null,
  "espacio.mejorMomento": null,
  "espacio.eventosTitulo": {"es":"Y cada semana, eventos","en":"And events every week"},
  "dondeEstamos.titulo": {"es":"Dónde estamos","en":"Where to find us"},
  "dondeEstamos.fotoFachada": null,
  "dondeEstamos.fotoFachadaAlt": {"es":"Fachada de InmoCafé","en":"InmoCafé from the street"},
  "tablon.nota": {"es":"el tablón","en":"the noticeboard"},
  "tablon.titulo": {"es":"Tablón de compraventa","en":"Buy & sell noticeboard"},
  "tablon.texto": {"es":"Lo que la gente compra, vende u ofrece. También está en el tablón del local. Publicar es gratis.","en":"What people buy, sell or offer. It is also on the noticeboard in the café. Posting is free."},
  "legal.aviso-legal.titulo": {"es":"Aviso legal","en":"Legal notice"},
  "legal.aviso-legal.s0.titulo": {"es":"Titular de la web","en":"Website owner"},
  "legal.aviso-legal.s0.texto": null,
  "legal.aviso-legal.s1.titulo": {"es":"Condiciones de uso","en":"Terms of use"},
  "legal.aviso-legal.s1.texto": null,
  "legal.aviso-legal.s2.titulo": {"es":"Propiedad intelectual","en":"Intellectual property"},
  "legal.aviso-legal.s2.texto": null,
  "legal.aviso-legal.s3.titulo": {"es":"Legislación aplicable","en":"Applicable law"},
  "legal.aviso-legal.s3.texto": null,
  "legal.privacidad.titulo": {"es":"Política de privacidad","en":"Privacy policy"},
  "legal.privacidad.s0.titulo": {"es":"Responsable de los datos","en":"Data controller"},
  "legal.privacidad.s0.texto": null,
  "legal.privacidad.s1.titulo": {"es":"Qué datos recogemos y para qué","en":"What data we collect and why"},
  "legal.privacidad.s1.texto": null,
  "legal.privacidad.s2.titulo": {"es":"Base legal","en":"Legal basis"},
  "legal.privacidad.s2.texto": null,
  "legal.privacidad.s3.titulo": {"es":"Cuánto tiempo los guardamos","en":"How long we keep them"},
  "legal.privacidad.s3.texto": null,
  "legal.privacidad.s4.titulo": {"es":"Con quién los compartimos","en":"Who we share them with"},
  "legal.privacidad.s4.texto": null,
  "legal.privacidad.s5.titulo": {"es":"Tus derechos","en":"Your rights"},
  "legal.privacidad.s5.texto": null,
  "legal.cookies.titulo": {"es":"Política de cookies","en":"Cookie policy"},
  "legal.cookies.s0.titulo": {"es":"Qué cookies usa esta web","en":"Which cookies this website uses"},
  "legal.cookies.s0.texto": null,
  "legal.cookies.s1.titulo": {"es":"Contenido de terceros","en":"Third-party content"},
  "legal.cookies.s1.texto": null,
  "legal.cookies.s2.titulo": {"es":"Cómo gestionarlas","en":"How to manage them"},
  "legal.cookies.s2.texto": null,
  "legal.normas-del-tablon.titulo": {"es":"Normas del tablón","en":"Noticeboard rules"},
  "legal.normas-del-tablon.s0.titulo": {"es":"Qué se puede publicar","en":"What you can post"},
  "legal.normas-del-tablon.s0.texto": null,
  "legal.normas-del-tablon.s1.titulo": {"es":"Qué no se puede publicar","en":"What you cannot post"},
  "legal.normas-del-tablon.s1.texto": null,
  "legal.normas-del-tablon.s2.titulo": {"es":"Revisión y duración de los anuncios","en":"Review and duration of ads"},
  "legal.normas-del-tablon.s2.texto": null,
  "legal.normas-del-tablon.s3.titulo": {"es":"Responsabilidad","en":"Liability"},
  "legal.normas-del-tablon.s3.texto": null,
};

// ─── cambios de texto inicial en bases de datos ya creadas ────────────────
// Si un bloque conserva EXACTAMENTE el texto inicial anterior (nadie lo ha
// cambiado en el panel), se cambia por el nuevo. Si alguien lo editó, se respeta.
export const cambiosDeSemilla: { clave: string; antes: Texto; despues: Texto }[] = [
  // Ariadna, 15/12
  {
    clave: 'inicio.eventosEtiqueta',
    antes: { es: 'Esta semana', en: 'This week' },
    despues: { es: 'Próximos eventos', en: 'Upcoming events' },
  },
  {
    clave: 'eventos.titulo',
    antes: { es: 'Cada semana, tres eventos', en: 'Three events every week' },
    despues: { es: 'Cada semana, un plan para conocer gente', en: 'Every week, a plan to meet people' },
  },
  {
    clave: 'eventos.avisameTexto',
    antes: {
      es: 'Déjanos tu correo y te escribimos cuando haya fecha.',
      en: 'Leave us your email and we will write to you when there is a date.',
    },
    despues: {
      es: 'Déjanos tu correo y te avisamos de las próximas fechas.',
      en: "Leave us your email and we'll let you know about the next dates.",
    },
  },
];

// ─── plantillas de correo ─────────────────────────────────────────────────
// BORRADOR redactado por Code; se revisan y cambian en el panel › Ajustes.
// Huecos: {nombre}, {evento}, {fecha}, {hora}, {enlace}, {baja}.
export const semillaPlantillas: Plantilla[] = [
  {
    tipo: 'avisame_confirmar',
    asunto: { es: 'Confirma que quieres saber de {evento}', en: 'Confirm you want to hear about {evento}' },
    texto: {
      es: 'Hola:\n\nHas pedido que te avisemos cuando haya nuevas fechas de «{evento}» en InmoCafé. Para confirmarlo, pulsa este enlace:\n\n{enlace}\n\nSi no has sido tú, ignora este correo y no te escribiremos más.\n\nInmoCafé',
      en: 'Hi,\n\nYou asked us to let you know when there are new dates for “{evento}” at InmoCafé. To confirm, click this link:\n\n{enlace}\n\nIf this wasn’t you, ignore this email and we won’t write again.\n\nInmoCafé',
    },
  },
  {
    tipo: 'inscripcion_confirmada',
    asunto: { es: 'Tienes sitio en {evento}', en: 'Your place at {evento} is booked' },
    texto: {
      es: 'Hola, {nombre}:\n\nTe esperamos en «{evento}» el {fecha} a las {hora}.\n\nSi no puedes venir, anula tu plaza aquí: {enlace}\n\nInmoCafé',
      en: 'Hi {nombre},\n\nSee you at “{evento}” on {fecha} at {hora}.\n\nIf you can’t make it, cancel your place here: {enlace}\n\nInmoCafé',
    },
  },
  {
    tipo: 'recordatorio',
    asunto: { es: 'Mañana: {evento}', en: 'Tomorrow: {evento}' },
    texto: {
      es: 'Hola, {nombre}:\n\nTe recordamos que mañana, {fecha}, a las {hora}, es «{evento}» en InmoCafé.\n\nSi al final no puedes venir, anula tu plaza aquí: {enlace}\n\nInmoCafé',
      en: 'Hi {nombre},\n\nJust a reminder: “{evento}” is tomorrow, {fecha}, at {hora} at InmoCafé.\n\nIf you can’t make it after all, cancel your place here: {enlace}\n\nInmoCafé',
    },
  },
  {
    tipo: 'fecha_nueva',
    asunto: { es: 'Nueva fecha: {evento}, {fecha}', en: 'New date: {evento}, {fecha}' },
    texto: {
      es: 'Hola:\n\nYa hay fecha para «{evento}»: el {fecha} a las {hora}. Guarda tu sitio aquí:\n\n{enlace}\n\nSi no quieres recibir más avisos, date de baja aquí: {baja}\n\nInmoCafé',
      en: 'Hi,\n\nThere’s a date for “{evento}”: {fecha} at {hora}. Save your place here:\n\n{enlace}\n\nIf you don’t want any more updates, unsubscribe here: {baja}\n\nInmoCafé',
    },
  },
  {
    tipo: 'anuncio_aprobado',
    asunto: { es: 'Tu anuncio ya está en el tablón', en: 'Your ad is on the noticeboard' },
    texto: {
      es: 'Hola:\n\nHemos revisado tu anuncio y ya está publicado en el tablón de InmoCafé. Desde este enlace puedes renovarlo o retirarlo:\n\n{enlace}\n\nInmoCafé',
      en: 'Hi,\n\nWe’ve reviewed your ad and it’s now on the InmoCafé noticeboard. You can renew or remove it from this link:\n\n{enlace}\n\nInmoCafé',
    },
  },
  {
    tipo: 'anuncio_rechazado',
    asunto: { es: 'Tu anuncio no se ha publicado', en: 'Your ad has not been published' },
    texto: {
      es: 'Hola:\n\nHemos revisado tu anuncio y no podemos publicarlo en el tablón de InmoCafé.\n\nInmoCafé',
      en: 'Hi,\n\nWe’ve reviewed your ad and we can’t publish it on the InmoCafé noticeboard.\n\nInmoCafé',
    },
  },
];

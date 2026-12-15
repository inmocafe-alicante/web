import Link from 'next/link';
import p from '../../panel.module.css';

export const metadata = { title: 'Ayuda' };

const TAREAS: { titulo: string; pasos: React.ReactNode[] }[] = [
  {
    titulo: 'Añadir una fecha a un evento',
    pasos: [
      <>
        Entra en <Link href="/panel/eventos">Eventos y fechas</Link> y pulsa el evento.
      </>,
      'Abre «Añadir una fecha», elige el día y la hora y revisa el aforo y las plazas que se ofrecen en la web.',
      'Pulsa «Añadir la fecha». Sale enseguida en la web, en la ficha del evento y en la portada.',
      'Para que no se apunte más gente, pulsa «Marcar como completo» (y «Volver a abrir» para deshacerlo). Para quitarla, edítala y cancélala.',
    ],
  },
  {
    titulo: 'Crear un tipo de evento nuevo',
    pasos: [
      <>
        En <Link href="/panel/eventos">Eventos y fechas</Link>, pulsa «Nuevo tipo de evento».
      </>,
      'Rellena al menos el nombre y la entradilla, en español y en inglés. Lo demás, si no lo tienes, déjalo vacío: no se verá.',
      'Si aún no quieres que se vea, ponlo como «Oculto». Cuando esté listo, cámbialo a «Activo».',
    ],
  },
  {
    titulo: 'Cambiar un texto o una foto de la web',
    pasos: [
      <>
        Entra en <Link href="/panel/contenido">Contenido de la web</Link> y elige la página.
      </>,
      'Cambia el texto en los dos idiomas y mira la vista previa de la derecha.',
      'Para una foto, súbela y pulsa sobre ella en lo más importante (si hay que recortarla, se conserva esa zona).',
      'Pulsa «Guardar». El cambio se ve en la web al momento.',
    ],
  },
  {
    titulo: 'Cambiar el horario o avisar de un cierre',
    pasos: [
      <>
        En <Link href="/panel/ajustes">Ajustes</Link>, cambia las horas de cada día y guarda.
      </>,
      'Para un festivo, en «Cierres especiales» elige el día, escribe el motivo y pulsa «Añadir el cierre».',
    ],
  },
  {
    titulo: 'Ver y exportar a los interesados',
    pasos: [
      <>
        En <Link href="/panel/interesados">Interesados</Link>, elige el evento.
      </>,
      'Usa los filtros (por ejemplo, «No han venido nunca») y pulsa «Exportar CSV».',
      'Si alguien pide que le borres, pulsa «Borrar datos» en su fila.',
      'El envío de avisos de fecha nueva desde el panel llega con la herramienta de correo (fase 3).',
    ],
  },
  {
    titulo: 'Dar de alta a alguien del equipo (solo administración)',
    pasos: [
      <>
        En <Link href="/panel/usuarios">Usuarios</Link>, escribe su nombre y correo y elige el papel.
      </>,
      'Copia el enlace que sale y pásaselo por un canal privado: con él crea su contraseña (vale 72 horas).',
      'Si alguien olvida la contraseña, pulsa «Enlace de contraseña» en su fila y pásale el nuevo enlace.',
    ],
  },
  {
    titulo: 'Saber qué falta por rellenar',
    pasos: [
      <>
        <Link href="/panel">Datos pendientes</Link> lista todo lo que falta. Lo que falta no se ve en la web; al rellenarlo, aparece solo.
      </>,
    ],
  },
];

export default function Ayuda() {
  return (
    <>
      <h1>Ayuda</h1>
      <p className={p.intro}>Los pasos de las tareas de cada día. Aprobar anuncios (fase 4) y subir fotos de los eventos (fase 5) se añadirán aquí cuando lleguen.</p>
      <div className={p.lista}>
        {TAREAS.map((t) => (
          <section key={t.titulo} className={p.tarjeta}>
            <h2 style={{ marginTop: 0, fontSize: 24 }}>{t.titulo}</h2>
            <ol style={{ margin: '8px 0 0', paddingLeft: 22, display: 'grid', gap: 6, color: 'var(--texto-2)' }}>
              {t.pasos.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}

import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { put } from '@vercel/blob';

/**
 * Archivos subidos desde el panel (fotos y carta), en Vercel Blob
 * (variable BLOB_READ_WRITE_TOKEN, la pone la integración de Blob).
 * En local, con ALMACEN_LOCAL=1, se guardan en public/subidas (fuera de git).
 */
export const TAMANO_MAXIMO = 4 * 1024 * 1024; // límite de Vercel para lo que llega al servidor: 4,5 MB

async function guardar(nombre: string, datos: Buffer, tipo: string): Promise<string> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const r = await put(nombre, datos, { access: 'public', contentType: tipo, addRandomSuffix: true });
    return r.url;
  }
  if (process.env.ALMACEN_LOCAL === '1') {
    const final = `${path.parse(nombre).name}-${randomBytes(4).toString('hex')}${path.extname(nombre)}`;
    const destino = path.join(process.cwd(), 'public', 'subidas', final);
    await fs.mkdir(path.dirname(destino), { recursive: true });
    await fs.writeFile(destino, datos);
    return `/subidas/${final}`;
  }
  throw new Error('No hay almacén de archivos: conecta Vercel Blob al proyecto (BLOB_READ_WRITE_TOKEN).');
}

/**
 * Foto: se gira según la cámara, se reduce a 2400 px como mucho y se guarda en
 * JPEG sin metadatos (sin ubicación ni datos del móvil).
 */
export async function subirFoto(archivo: File, carpeta: string): Promise<string> {
  if (archivo.size === 0) throw new Error('No has elegido ninguna foto.');
  if (archivo.size > TAMANO_MAXIMO) throw new Error('La foto pesa más de 4 MB.');
  const entrada = Buffer.from(await archivo.arrayBuffer());
  let salida: Buffer;
  try {
    salida = await sharp(entrada).rotate().resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
  } catch {
    throw new Error('El archivo no es una foto válida (JPG, PNG, WebP o HEIC).');
  }
  return guardar(`${carpeta}/foto.jpg`, salida, 'image/jpeg');
}

/** Carta: PDF o imagen. */
export async function subirCarta(archivo: File): Promise<{ src: string; tipo: 'pdf' | 'imagen' }> {
  if (archivo.size === 0) throw new Error('No has elegido ningún archivo.');
  if (archivo.size > TAMANO_MAXIMO) throw new Error('La carta pesa más de 4 MB.');
  const datos = Buffer.from(await archivo.arrayBuffer());
  if (datos.subarray(0, 5).toString() === '%PDF-') {
    return { src: await guardar('carta/carta.pdf', datos, 'application/pdf'), tipo: 'pdf' };
  }
  return { src: await subirFoto(archivo, 'carta'), tipo: 'imagen' };
}

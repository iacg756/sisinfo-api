export function generateSku(nombre: string): string {
  const prefix = nombre.replace(/\s+/g, '').substring(0, 3).toUpperCase();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${rand}`;
}
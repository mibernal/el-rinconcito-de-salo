export const CATEGORIAS = {
  mascarillas: 'Mascarillas',
  'cuidado-facial': 'Cuidado facial',
  labios: 'Labios',
  maquillaje: 'Maquillaje',
  accesorios: 'Accesorios',
} as const;

export type Categoria = keyof typeof CATEGORIAS;

/** Frase corta que se muestra en la página de cada categoría */
export const DESCRIPCION_CATEGORIA: Record<Categoria, string> = {
  mascarillas: 'Mascarillas de tela para hidratar, refrescar y consentir tu piel en minutos.',
  'cuidado-facial': 'Lo básico para una rutina sencilla: limpiar, hidratar y cuidar tu cara.',
  labios: 'Bálsamos y brillos para unos labios suaves y con un toque de color.',
  maquillaje: 'Sombras, rubor y brochas para looks naturales y divertidos.',
  accesorios: 'Diademas, ganchitos y detalles para tu rutina y tu outfit.',
};

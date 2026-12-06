-- Fotos reales y precios aproximados (diciembre 2026).
-- Ejecutar una vez en Supabase → SQL Editor. Se puede repetir sin problema.
begin;
update public.productos set precio = 8000, precio_antes = null, imagen = 'mascarilla-rosas.webp' where id = 'mascarilla-rosas';
update public.productos set precio = 8000, precio_antes = null, imagen = 'mascarilla-te-verde.webp' where id = 'mascarilla-te-verde';
update public.productos set precio = 8000, precio_antes = null, imagen = 'mascarilla-lavanda.webp' where id = 'mascarilla-lavanda';
update public.productos set precio = 21000, precio_antes = 24000, imagen = 'kit-mascarillas.webp' where id = 'kit-mascarillas';
update public.productos set precio = 20000, precio_antes = null, imagen = 'crema-hidratante.webp' where id = 'crema-hidratante';
update public.productos set precio = 35000, precio_antes = null, imagen = 'serum-facial.webp' where id = 'serum-facial';
update public.productos set precio = 28000, precio_antes = null, imagen = 'gel-limpiador.webp' where id = 'gel-limpiador';
update public.productos set precio = 12000, precio_antes = null, imagen = 'balsamo-labial.webp' where id = 'balsamo-labial';
update public.productos set precio = 16000, precio_antes = null, imagen = 'brillo-labial.webp' where id = 'brillo-labial';
update public.productos set precio = 18000, precio_antes = null, imagen = 'paleta-sombras.webp' where id = 'paleta-sombras';
update public.productos set precio = 20000, precio_antes = null, imagen = 'rubor.webp' where id = 'rubor';
update public.productos set precio = 25000, precio_antes = null, imagen = 'set-brochas.webp' where id = 'set-brochas';
update public.productos set precio = 12000, precio_antes = null, imagen = 'diadema-spa.webp' where id = 'diadema-spa';
update public.productos set precio = 10000, precio_antes = null, imagen = 'ganchitos.webp' where id = 'ganchitos';
commit;

select id, precio, precio_antes, imagen from public.productos order by orden;

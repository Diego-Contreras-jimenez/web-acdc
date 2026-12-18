-- ============================================================================
-- OPCIONAL: Cargar una única entrada de ejemplo por sección en Supabase.
-- Ejecutar solo si quieres ver las plantillas iniciales antes de subir datos reales.
-- ============================================================================

do $$
declare
  v_diego uuid;
  v_guille uuid;
  v_emilio uuid;
  v_res_sev uuid;
  v_res_cad uuid;
begin
  select id into v_diego from public.miembros where username = 'Diego';
  select id into v_guille from public.miembros where username = 'Guille';
  select id into v_emilio from public.miembros where username = 'Emilio';

  insert into public.resenas (
    ambito, slug, nombre_restaurante, barrio_zona, direccion, fecha_visita,
    precio_orientativo, resumen, texto_resena, es_favorito,
    para_comer_alli, para_llevar, elaboracion, es_ejemplo, etiquetas, creado_por
  ) values (
    'sev', 'resena-de-ejemplo-sevilla', 'Reseña de ejemplo (Sevilla)',
    'Barrio de ejemplo', 'Calle de ejemplo, 1 · Sevilla', current_date,
    '3,50 € la tapa',
    'Plantilla de ejemplo para mostrar la estructura de una reseña en Sevilla.',
    'Esta es una reseña de ejemplo para Sevilla. Al iniciar sesión como socio puedes editarla o eliminarla.',
    true, true, true, 'caseros', true, array['Ejemplo'], v_diego
  )
  on conflict (ambito, slug) do nothing
  returning id into v_res_sev;

  if v_res_sev is not null then
    insert into public.puntuaciones_resena (resena_id, miembro_id, nota, comentario_breve)
    values
      (v_res_sev, v_diego, 8.5, 'Comentario de ejemplo.'),
      (v_res_sev, v_guille, 9.0, 'Comentario de ejemplo.'),
      (v_res_sev, v_emilio, 8.2, 'Comentario de ejemplo.');
  end if;

  insert into public.resenas (
    ambito, slug, nombre_restaurante, barrio_zona, direccion, fecha_visita,
    precio_orientativo, resumen, texto_resena, es_favorito,
    para_comer_alli, para_llevar, elaboracion, es_ejemplo, etiquetas, creado_por
  ) values (
    'cad', 'resena-de-ejemplo-cadiz', 'Reseña de ejemplo (Cádiz)',
    'Barrio de ejemplo', 'Calle de ejemplo, 1 · Cádiz', current_date,
    '4,00 € el cartucho',
    'Plantilla de ejemplo para mostrar la estructura de una reseña en Cádiz.',
    'Esta es una reseña de ejemplo para Cádiz. Al iniciar sesión como socio puedes editarla o eliminarla.',
    true, false, true, 'externos', true, array['Ejemplo'], v_diego
  )
  on conflict (ambito, slug) do nothing
  returning id into v_res_cad;

  if v_res_cad is not null then
    insert into public.puntuaciones_resena (resena_id, miembro_id, nota, comentario_breve)
    values
      (v_res_cad, v_diego, 9.1, 'Comentario de ejemplo.'),
      (v_res_cad, v_guille, 8.7, 'Comentario de ejemplo.'),
      (v_res_cad, v_emilio, 8.9, 'Comentario de ejemplo.');
  end if;

  insert into public.recetas (
    ambito, slug, titulo, descripcion, tiempo_preparacion, dificultad, raciones,
    ingredientes, pasos, consejo_acdc, es_ejemplo, autor_id
  ) values
    (
      'sev', 'receta-de-ejemplo-sevilla', 'Receta de ejemplo (Sevilla)',
      'Plantilla de ejemplo para el recetario de Sevilla.', '1 h 30 min', 'Media', '4 personas',
      array['Ingrediente de ejemplo 1', 'Ingrediente de ejemplo 2'],
      array['Paso 1 de ejemplo.', 'Paso 2 de ejemplo.'],
      'Consejo de ejemplo.', true, v_diego
    ),
    (
      'cad', 'receta-de-ejemplo-cadiz', 'Receta de ejemplo (Cádiz)',
      'Plantilla de ejemplo para el recetario de Cádiz.', '2 h', 'Media', '4-6 personas',
      array['Ingrediente de ejemplo 1', 'Ingrediente de ejemplo 2'],
      array['Paso 1 de ejemplo.', 'Paso 2 de ejemplo.'],
      'Consejo de ejemplo.', true, v_guille
    )
  on conflict (ambito, slug) do nothing;

  insert into public.actas (
    numero_acta, titulo, fecha_reunion, lugar, asistentes_ids,
    resumen, contenido, es_ejemplo, creado_por
  ) values (
    'Acta de ejemplo N.º 01',
    'Acta de ejemplo — Reunión de la ACDC',
    current_date,
    'Lugar de reunión (ejemplo)',
    array[v_diego, v_guille, v_emilio],
    'Plantilla de ejemplo para el archivo de actas de la asociación.',
    E'ORDEN DEL DÍA (EJEMPLO)\n\n1. Apertura de la sesión.\n2. Acuerdos y próximas catas.',
    true,
    v_diego
  );
end $$;

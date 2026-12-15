-- Reprogramación de almuerzos (CA-10) y registro de la comisión al entregar (CA-16).
begin;

alter table public.credito add column movido_a smallint check (movido_a between 0 and 4);

alter table public.comision alter column id drop default, alter column id type text;
alter table public.comision add column pase_id text references public.pase (id) on delete cascade,
  add column fecha date;
alter table public.comision drop constraint comision_check;
alter table public.comision add constraint comision_origen check (num_nonnulls(pedido_id, pase_id) = 1);

create or replace function public.leer_estado() returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object(
    'config', (select to_jsonb(c) from config_demo c where id = 1),
    'restaurante', (select coalesce(jsonb_agg(to_jsonb(x) order by x.orden), '[]') from restaurante x),
    'plato', (select coalesce(jsonb_agg(to_jsonb(x) order by x.orden), '[]') from plato x),
    'usuario', (select coalesce(jsonb_agg(to_jsonb(x) order by x.id), '[]') from usuario x where rol = 'oficinista'),
    'pedido', (select coalesce(jsonb_agg(to_jsonb(x) order by x.orden desc), '[]') from pedido x),
    'pedido_item', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from pedido_item x),
    'pase', (select coalesce(jsonb_agg(to_jsonb(x) order by x.orden), '[]') from pase x),
    'credito', (select coalesce(jsonb_agg(to_jsonb(x) order by x.fecha), '[]') from credito x),
    'comision', (select coalesce(jsonb_agg(to_jsonb(x) order by x.creado_en, x.id), '[]') from comision x),
    'pago', (select coalesce(jsonb_agg(to_jsonb(x) order by x.orden), '[]') from pago x)
  )
$$;

create or replace function public.guardar_estado(p_version bigint, p jsonb) returns bigint
language plpgsql set search_path = public as $$
begin
  update config_demo set
    version = version + 1,
    dia = (p->'config'->>'dia')::smallint,
    hora = (p->'config'->>'hora')::time,
    secuencia = (p->'config'->>'secuencia')::integer
  where id = 1 and version = p_version;
  if not found then
    raise exception 'conflicto de version';
  end if;

  update restaurante r set
    abierto = n.abierto, hlp = n.hlp, hls = n.hls, cupo_pases_dia = n.cupo_pases_dia,
    plato_defecto_id = n.plato_defecto_id,
    descuento_semanal = n.descuento_semanal, descuento_mensual = n.descuento_mensual
  from jsonb_populate_recordset(null::restaurante, p->'restaurante') n
  where r.id = n.id;

  insert into plato (id, restaurante_id, nombre, descripcion, seccion, precio_bs, porciones_total,
    porciones_disp, agotado, popular, colores)
  select id, restaurante_id, nombre, descripcion, seccion, precio_bs, porciones_total,
    porciones_disp, agotado, popular, colores
  from jsonb_populate_recordset(null::plato, p->'plato')
  on conflict (id) do update set precio_bs = excluded.precio_bs, porciones_total = excluded.porciones_total,
    porciones_disp = excluded.porciones_disp, agotado = excluded.agotado;

  insert into pedido (id, codigo, usuario_id, cliente_nombre, restaurante_id, modalidad, hora, pago,
    subtotal_bs, entrega_bs, total_bs, estado, motivo, idempotency_key, creado_dia, creado_hora)
  select id, codigo, usuario_id, cliente_nombre, restaurante_id, modalidad, hora, pago,
    subtotal_bs, entrega_bs, total_bs, estado, motivo, idempotency_key, creado_dia, creado_hora
  from jsonb_populate_recordset(null::pedido, p->'pedido')
  on conflict (id) do update set estado = excluded.estado, motivo = excluded.motivo;

  insert into pedido_item (pedido_id, plato_id, cantidad, precio_unit_bs)
  select pedido_id, plato_id, cantidad, precio_unit_bs
  from jsonb_populate_recordset(null::pedido_item, p->'pedido_item')
  on conflict do nothing;

  insert into pase (id, usuario_id, restaurante_id, tipo, semana_inicio, precio_pactado_bs, almuerzos,
    estado, cliente_nombre, creado_hora, cuotas)
  select id, usuario_id, restaurante_id, tipo, semana_inicio, precio_pactado_bs, almuerzos,
    estado, cliente_nombre, creado_hora, cuotas
  from jsonb_populate_recordset(null::pase, p->'pase')
  on conflict (id) do update set estado = excluded.estado;

  insert into credito (pase_id, fecha, plato_id, estado, es_defecto, movido_a)
  select pase_id, fecha, plato_id, estado, es_defecto, movido_a
  from jsonb_populate_recordset(null::credito, p->'credito')
  on conflict (pase_id, fecha) do update set plato_id = excluded.plato_id, estado = excluded.estado,
    es_defecto = excluded.es_defecto, movido_a = excluded.movido_a;

  insert into pago (id, usuario_id, pedido_id, pase_id, monto_bs, metodo, estado, idempotency_key, cuota)
  select id, usuario_id, pedido_id, pase_id, monto_bs, metodo, estado, id, cuota
  from jsonb_populate_recordset(null::pago, p->'pago')
  on conflict (id) do update set estado = excluded.estado;

  insert into comision (id, pedido_id, pase_id, fecha, base_bs, pct, monto_bs)
  select id, pedido_id, pase_id, fecha, base_bs, pct, monto_bs
  from jsonb_populate_recordset(null::comision, p->'comision')
  on conflict (id) do nothing;

  return p_version + 1;
end
$$;

commit;

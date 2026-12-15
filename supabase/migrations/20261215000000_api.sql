-- mediodía: ajustes para la API (T05 a T52). Se aplica sobre las tablas base vacías.
begin;

-- Los identificadores los genera el dominio (por ejemplo "ped-11-abc123").
alter table public.pedido_item drop constraint pedido_item_pedido_id_fkey;
alter table public.credito drop constraint credito_pase_id_fkey;
alter table public.pago drop constraint pago_pedido_id_fkey;
alter table public.pago drop constraint pago_pase_id_fkey;
alter table public.comision drop constraint comision_pedido_id_fkey;

alter table public.pedido alter column id drop default, alter column id type text;
alter table public.pedido_item alter column pedido_id type text;
alter table public.pase alter column id drop default, alter column id type text;
alter table public.credito alter column pase_id type text;
alter table public.pago alter column id drop default, alter column id type text,
  alter column pedido_id type text, alter column pase_id type text;
alter table public.comision alter column pedido_id type text;

alter table public.pedido_item add constraint pedido_item_pedido_id_fkey
  foreign key (pedido_id) references public.pedido (id) on delete cascade;
alter table public.credito add constraint credito_pase_id_fkey
  foreign key (pase_id) references public.pase (id) on delete cascade;
alter table public.pago add constraint pago_pedido_id_fkey
  foreign key (pedido_id) references public.pedido (id) on delete cascade;
alter table public.pago add constraint pago_pase_id_fkey
  foreign key (pase_id) references public.pase (id) on delete cascade;
alter table public.comision add constraint comision_pedido_id_fkey
  foreign key (pedido_id) references public.pedido (id) on delete cascade;

-- "orden" conserva el orden en que se muestran las listas.
alter table public.restaurante
  add column orden serial,
  add column hls time not null default '09:00',
  add column descuento_semanal numeric(4,3) not null default 0.10 check (descuento_semanal between 0 and 0.25),
  add column descuento_mensual numeric(4,3) not null default 0.15 check (descuento_mensual between 0 and 0.25),
  add column historial jsonb not null default '[]';
alter table public.plato add column orden serial;
alter table public.pedido add column orden serial, add column creado_dia smallint not null default 0,
  add column creado_hora time not null default '12:00';
alter table public.pase add column orden serial, add column cliente_nombre text not null default '',
  add column creado_hora time not null default '12:00',
  add column cuotas smallint not null default 1 check (cuotas in (1, 4));
alter table public.pago add column orden serial, add column cuota smallint;
alter table public.config_demo add column version bigint not null default 0,
  add column secuencia integer not null default 11;

insert into public.config_demo (id) values (1);
insert into public.usuario (id, nombre, rol, detalle) values
  ('u-ana', 'Ana Quispe', 'oficinista', 'Torre Ketal · Calle Yanacocha'),
  ('u-diego', 'Diego Mamani', 'oficinista', 'Edificio Alianza · Centro'),
  ('u-lucia', 'Lucía Vargas', 'oficinista', 'Calle Mercado'),
  ('u-marco', 'Marco Choque', 'oficinista', 'Calle Comercio'),
  ('u-sofia', 'Sofía Rojas', 'oficinista', 'Calle Ayacucho'),
  ('u-tomas', 'Tomás Flores', 'oficinista', 'Calle Loayza');

-- Foto completa y coherente de los datos (con su número de versión).
create function public.leer_estado() returns jsonb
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
    'pago', (select coalesce(jsonb_agg(to_jsonb(x) order by x.orden), '[]') from pago x)
  )
$$;

-- Guarda un cambio solo si nadie escribió desde que se leyó (p_version).
-- Todo ocurre en una transacción: se guarda completo o no se guarda nada.
create function public.guardar_estado(p_version bigint, p jsonb) returns bigint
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

  insert into credito (pase_id, fecha, plato_id, estado, es_defecto)
  select pase_id, fecha, plato_id, estado, es_defecto
  from jsonb_populate_recordset(null::credito, p->'credito')
  on conflict (pase_id, fecha) do update set plato_id = excluded.plato_id, estado = excluded.estado,
    es_defecto = excluded.es_defecto;

  insert into pago (id, usuario_id, pedido_id, pase_id, monto_bs, metodo, estado, idempotency_key, cuota)
  select id, usuario_id, pedido_id, pase_id, monto_bs, metodo, estado, id, cuota
  from jsonb_populate_recordset(null::pago, p->'pago')
  on conflict (id) do update set estado = excluded.estado;

  return p_version + 1;
end
$$;

-- Un pase suspendido no impide contratar otro la misma semana.
alter table public.pase drop constraint pase_usuario_id_restaurante_id_semana_inicio_key;
create unique index pase_activo_unico on public.pase (usuario_id, restaurante_id, semana_inicio)
  where estado = 'activo';

-- Solo el servidor (clave secreta) puede usar estas funciones.
revoke all on function public.leer_estado() from public, anon, authenticated;
revoke all on function public.guardar_estado(bigint, jsonb) from public, anon, authenticated;
grant execute on function public.leer_estado() to service_role;
grant execute on function public.guardar_estado(bigint, jsonb) to service_role;
grant usage, select on all sequences in schema public to service_role;

commit;

-- mediodía: tablas base (T02). Solo estructura, sin datos.
begin;

create table public.restaurante (
  id text primary key,
  nombre text not null,
  categoria text not null check (categoria in ('casera','tipica','vegetariana','parrilla','pollo','saludable')),
  etiquetas text[] not null default '{}',
  zona text not null,
  direccion text not null,
  descripcion text not null default '',
  rating numeric(2,1),
  resenas integer not null default 0,
  tiempo_min integer not null default 15,
  tiempo_max integer not null default 30,
  distancia_km numeric(4,1),
  costo_entrega_bs numeric(10,2) not null default 0 check (costo_entrega_bs >= 0),
  acepta_recoger boolean not null default true,
  acepta_entrega boolean not null default false,
  abierto boolean not null default true,
  hlp time not null default '10:30',
  cupo_pases_dia integer not null default 15 check (cupo_pases_dia >= 0),
  plato_defecto_id text,
  color_1 text,
  color_2 text
);

create table public.plato (
  id text primary key,
  restaurante_id text not null references public.restaurante (id) on delete cascade,
  nombre text not null,
  descripcion text not null default '',
  seccion text not null check (seccion in ('Almuerzos completos','Segundos','Sopas','Bebidas')),
  precio_bs numeric(10,2) not null check (precio_bs > 0),
  porciones_total integer not null check (porciones_total >= 0),
  porciones_disp integer not null check (porciones_disp >= 0),
  agotado boolean not null default false,
  popular boolean not null default false,
  colores text[] not null default '{}',
  check (porciones_disp <= porciones_total)
);

alter table public.restaurante
  add constraint restaurante_plato_defecto_fk foreign key (plato_defecto_id) references public.plato (id) on delete set null;

create table public.usuario (
  id text primary key default gen_random_uuid()::text,
  auth_id uuid unique references auth.users (id) on delete set null,
  nombre text not null,
  rol text not null check (rol in ('oficinista','restaurante','admin')),
  restaurante_id text references public.restaurante (id) on delete cascade,
  detalle text not null default '',
  check (rol <> 'restaurante' or restaurante_id is not null)
);

create table public.pedido (
  id uuid primary key default gen_random_uuid(),
  codigo text not null,
  usuario_id text references public.usuario (id) on delete set null,
  cliente_nombre text not null,
  restaurante_id text not null references public.restaurante (id),
  modalidad text not null check (modalidad in ('recoger','entrega')),
  hora time not null,
  pago text not null check (pago in ('qr','efectivo')),
  subtotal_bs numeric(10,2) not null check (subtotal_bs >= 0),
  entrega_bs numeric(10,2) not null default 0 check (entrega_bs >= 0),
  total_bs numeric(10,2) not null check (total_bs >= 0),
  estado text not null default 'pendiente'
    check (estado in ('pendiente','confirmado','listo','entregado','rechazado','cancelado','vencido')),
  motivo text,
  idempotency_key text not null unique,
  creado_en timestamptz not null default now(),
  expira_en timestamptz
);

create table public.pedido_item (
  pedido_id uuid not null references public.pedido (id) on delete cascade,
  plato_id text not null references public.plato (id),
  cantidad integer not null check (cantidad between 1 and 10),
  precio_unit_bs numeric(10,2) not null check (precio_unit_bs > 0),
  primary key (pedido_id, plato_id)
);

create table public.pase (
  id uuid primary key default gen_random_uuid(),
  usuario_id text not null references public.usuario (id) on delete cascade,
  restaurante_id text not null references public.restaurante (id),
  tipo text not null check (tipo in ('semanal','mensual')),
  semana_inicio date not null,
  precio_pactado_bs numeric(10,2) not null check (precio_pactado_bs > 0),
  almuerzos integer not null check (almuerzos > 0),
  estado text not null default 'activo' check (estado in ('activo','suspendido','terminado')),
  creado_en timestamptz not null default now(),
  unique (usuario_id, restaurante_id, semana_inicio)
);

create table public.credito (
  id uuid primary key default gen_random_uuid(),
  pase_id uuid not null references public.pase (id) on delete cascade,
  fecha date not null,
  plato_id text references public.plato (id),
  estado text not null default 'reservado'
    check (estado in ('reservado','elegido','saltado','reprogramado','consumido','caducado')),
  es_defecto boolean not null default true,
  unique (pase_id, fecha)
);

create table public.pago (
  id uuid primary key default gen_random_uuid(),
  usuario_id text references public.usuario (id) on delete set null,
  pedido_id uuid references public.pedido (id) on delete cascade,
  pase_id uuid references public.pase (id) on delete cascade,
  monto_bs numeric(10,2) not null check (monto_bs > 0),
  metodo text not null check (metodo in ('qr','transferencia','efectivo')),
  estado text not null default 'pendiente' check (estado in ('pendiente','pagado','fallido')),
  idempotency_key text unique,
  creado_en timestamptz not null default now(),
  check (num_nonnulls(pedido_id, pase_id) = 1)
);

create table public.comision (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid unique references public.pedido (id) on delete cascade,
  credito_id uuid unique references public.credito (id) on delete cascade,
  base_bs numeric(10,2) not null check (base_bs >= 0),
  pct numeric(4,3) not null check (pct >= 0 and pct < 1),
  monto_bs numeric(10,2) not null check (monto_bs >= 0),
  creado_en timestamptz not null default now(),
  check (num_nonnulls(pedido_id, credito_id) = 1)
);

create table public.aviso (
  id uuid primary key default gen_random_uuid(),
  usuario_id text not null references public.usuario (id) on delete cascade,
  tipo text not null,
  mensaje text not null,
  leido boolean not null default false,
  creado_en timestamptz not null default now()
);

create table public.config_demo (
  id integer primary key default 1 check (id = 1),
  dia smallint not null default 0 check (dia between 0 and 4),
  hora time not null default '12:20'
);

create index plato_restaurante_idx on public.plato (restaurante_id);
create index restaurante_plato_defecto_idx on public.restaurante (plato_defecto_id);
create index usuario_restaurante_idx on public.usuario (restaurante_id);
create index pedido_restaurante_idx on public.pedido (restaurante_id, creado_en);
create index pedido_usuario_idx on public.pedido (usuario_id);
create index pedido_item_plato_idx on public.pedido_item (plato_id);
create index pase_restaurante_idx on public.pase (restaurante_id);
create index credito_plato_idx on public.credito (plato_id);
create index pago_usuario_idx on public.pago (usuario_id);
create index pago_pedido_idx on public.pago (pedido_id);
create index pago_pase_idx on public.pago (pase_id);
create index aviso_usuario_idx on public.aviso (usuario_id);

-- Seguridad: todas las tablas cerradas. Solo la carta es de lectura pública;
-- el resto se maneja desde el servidor con la clave secreta.
alter table public.restaurante enable row level security;
alter table public.plato enable row level security;
alter table public.usuario enable row level security;
alter table public.pedido enable row level security;
alter table public.pedido_item enable row level security;
alter table public.pase enable row level security;
alter table public.credito enable row level security;
alter table public.pago enable row level security;
alter table public.comision enable row level security;
alter table public.aviso enable row level security;
alter table public.config_demo enable row level security;

create policy "carta publica: restaurantes" on public.restaurante for select to anon, authenticated using (true);
create policy "carta publica: platos" on public.plato for select to anon, authenticated using (true);

grant usage on schema public to anon, authenticated, service_role;
grant select on public.restaurante, public.plato to anon, authenticated;
grant all on all tables in schema public to service_role;

commit;

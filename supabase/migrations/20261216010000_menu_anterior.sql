-- T12. Una sola copia por restaurante, antes de editar los platos del nuevo día.
alter table public.restaurante add column menu_anterior jsonb;

create function public.conservar_menu_anterior() returns trigger
language plpgsql set search_path = public as $$
begin
  update public.restaurante r set menu_anterior =
    case when new.dia = old.dia + 1 then jsonb_build_object(
      'dia', old.dia,
      'platos', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', p.id, 'precioBs', p.precio_bs, 'porcionesTotal', p.porciones_total
        ) order by p.orden)
        from public.plato p where p.restaurante_id = r.id
      ), '[]'::jsonb)
    ) end;
  -- Al volver a un día ya visitado, respetar sus pedidos aceptados.
  with cantidades as (
    select p.id, coalesce(sum(i.cantidad) filter (
      where v.creado_dia = new.dia and v.estado in ('confirmado','listo','entregado')
    ), 0)::integer as vendidas
    from public.plato p
    left join public.pedido_item i on i.plato_id = p.id
    left join public.pedido v on v.id = i.pedido_id
    group by p.id
  )
  update public.plato p set
    porciones_total = greatest(p.porciones_total, c.vendidas),
    porciones_disp = greatest(p.porciones_total - c.vendidas, 0),
    agotado = p.porciones_total <= c.vendidas
  from cantidades c where c.id = p.id;
  return new;
end;
$$;

create trigger conservar_menu_anterior
before update of dia on public.config_demo
for each row when (old.dia is distinct from new.dia)
execute function public.conservar_menu_anterior();

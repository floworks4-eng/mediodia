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
  return new;
end;
$$;

create trigger conservar_menu_anterior
before update of dia on public.config_demo
for each row when (old.dia is distinct from new.dia)
execute function public.conservar_menu_anterior();

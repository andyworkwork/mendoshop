-- Cierra dos agujeros de permisos:
--   1. Cualquier usuario podía agregarse como miembro de una tienda ajena.
--   2. Un dueño podía cambiar su propio plan, vencimiento, destacado, estado o link.
--
-- IMPORTANTE: publicar primero el código que crea las tiendas con service_role
-- (src/app/actions/register.ts). Si se aplica antes, los registros nuevos fallan.
begin;

-- Altas de tiendas y miembros: solo desde el servidor (service_role).
drop policy if exists shops_insert_auth on public.shops;
drop policy if exists shops_admin_insert on public.shops;
drop policy if exists shop_members_insert on public.shop_members;

revoke insert, update, delete, truncate on public.shops from public, anon, authenticated;
revoke insert, update, delete, truncate on public.shop_members from public, anon, authenticated;

-- El dueño solo edita los datos de su vitrina (los mismos campos que updateShopSettings).
-- Una columna nueva editable por el dueño hay que sumarla acá.
grant update (
  name,
  description,
  whatsapp_e164,
  category_label,
  seo_title,
  seo_description,
  theme,
  instagram_url,
  tiktok_url,
  website_url,
  social_whatsapp_visible,
  banner_path,
  banner_focus_x,
  banner_focus_y,
  banner_show_shop_name,
  featured_product_ids,
  category_view_icon
) on public.shops to authenticated;

-- Historial de planes: el dueño solo marca el aviso como visto.
revoke insert, update, delete, truncate on public.shop_plan_grants from public, anon, authenticated;
grant update (seen_at) on public.shop_plan_grants to authenticated;

commit;

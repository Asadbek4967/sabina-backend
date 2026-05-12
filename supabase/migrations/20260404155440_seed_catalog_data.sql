insert into public.categories (name, slug) values
('Face Care', 'face-care'),
('Makeup', 'makeup'),
('Hair Care', 'hair-care');

insert into public.products (
    title, slug, brand, price, stock, category_id
)
select 
    'Cleanser', 'cleanser', 'Innisfree', 12000, 10, c.id
from public.categories c where c.slug = 'face-care';

insert into public.products (
    title, slug, brand, price, stock, category_id
)
select 
    'Lipstick', 'lipstick', 'Etude', 15000, 20, c.id
from public.categories c where c.slug = 'makeup';
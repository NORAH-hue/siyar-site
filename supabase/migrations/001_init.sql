-- شغّل هذا الملف كاملاً في Supabase > SQL Editor
create table if not exists trips(id uuid primary key default gen_random_uuid(), title_ar text, title_en text, city text, description_ar text, price text, image_url text, created_at timestamptz default now());
create table if not exists partners(id uuid primary key default gen_random_uuid(), name text, type text, description text, created_at timestamptz default now());
create table if not exists news(id uuid primary key default gen_random_uuid(), title text, body text, published boolean default true, created_at timestamptz default now());
create table if not exists reviews(id uuid primary key default gen_random_uuid(), name text, rating int check (rating between 1 and 5), comment text, approved boolean default false, created_at timestamptz default now());
create table if not exists bookings(id uuid primary key default gen_random_uuid(), request_no text, name text, phone text, email text, nationality text, destination text, travel_date date, travelers int, trip_type text, budget text, interpreter boolean default false, interpreter_lang text, notes text, status text default 'new', created_at timestamptz default now());
create table if not exists messages(id uuid primary key default gen_random_uuid(), name text, email text, message text, is_read boolean default false, created_at timestamptz default now());
create table if not exists user_roles(user_id uuid references auth.users(id) on delete cascade, role text, primary key(user_id, role));

create or replace function is_staff() returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from user_roles where user_id=auth.uid() and role in ('admin','staff')) $$;

do $$ declare t text; begin
  foreach t in array array['trips','partners','news','reviews','bookings','messages','user_roles'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "staff all" on %I', t);
    execute format('create policy "staff all" on %I for all using (is_staff()) with check (is_staff())', t);
  end loop;
end $$;

drop policy if exists "public read trips" on trips;       create policy "public read trips" on trips for select using (true);
drop policy if exists "public read partners" on partners; create policy "public read partners" on partners for select using (true);
drop policy if exists "public read news" on news;         create policy "public read news" on news for select using (published);
drop policy if exists "public read reviews" on reviews;   create policy "public read reviews" on reviews for select using (approved);
drop policy if exists "public add review" on reviews;     create policy "public add review" on reviews for insert with check (approved = false);
drop policy if exists "public add booking" on bookings;   create policy "public add booking" on bookings for insert with check (status = 'new');
drop policy if exists "public add message" on messages;   create policy "public add message" on messages for insert with check (is_read = false);
drop policy if exists "own role" on user_roles;           create policy "own role" on user_roles for select using (user_id = auth.uid());

-- بيانات تجريبية
insert into trips(title_ar,title_en,city,description_ar,price,image_url) values
('الرياض: قلب المملكة','Riyadh','الرياض','معالم العاصمة والمتاحف والأسواق التراثية.','يبدأ من 900 ر.س','/images/cities/riyadh.jpg'),
('العلا: متحف مفتوح','AlUla','العلا','الحِجر وجبل الفيل ورحلات الصحراء.','يبدأ من 1800 ر.س','/images/cities/alula.jpg'),
('جدة: عروس البحر','Jeddah','جدة','البلد التاريخية والكورنيش والغوص.','يبدأ من 1100 ر.س','/images/cities/jeddah.jpg'),
('أبها: سحاب وجبال','Abha','أبها','السودة والقرى التراثية وتلفريك أبها.','يبدأ من 1300 ر.س','/images/cities/abha.jpg'),
('نيوم: المستقبل','NEOM','نيوم','سواحل البحر الأحمر وتجارب المغامرات.','يبدأ من 2500 ر.س','/images/cities/neom.jpg'),
('الشرقية: الخليج والتراث','Eastern Province','الدمام والخبر','كورنيش الخبر وواحة الأحساء.','يبدأ من 800 ر.س','/images/cities/eastern.jpg');
insert into partners(name,type,description) values
('شريك نقل (مثال)','نقل','حافلات وسيارات حديثة.'),('شريك إقامة (مثال)','إقامة','فنادق ومنتجعات في أنحاء المملكة.'),
('شريك فعاليات (مثال)','فعاليات','تنظيم المناسبات والجولات.'),('شريك خدمات طبية (مثال)','طبي','طاقم طبي ودعم صحي.');
insert into news(title,body) values
('إطلاق موقع سيار','يسعدنا إطلاق الموقع الجديد لطلب الرحلات.'),('عروض موسم الشتاء','برامج خاصة إلى العلا وأبها.'),('خدمة المترجم السياحي','مترجم فوري للسياح بعدة لغات.');
insert into reviews(name,rating,comment,approved) values
('سائح',5,'تنظيم ممتاز وتجربة مريحة.',true),('عائلة',5,'رحلة العلا كانت رائعة.',true),('مجموعة',4,'خدمة محترفة.',true);

-- لإنشاء حساب مدير: أنشئ مستخدماً من Authentication > Users ثم شغّل (بدّل الإيميل):
-- insert into user_roles(user_id,role) select id,'admin' from auth.users where email='YOUR_EMAIL';

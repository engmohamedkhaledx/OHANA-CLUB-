-- Seed content. No passwords or service-role credentials are stored here.
insert into public.board_members (id,full_name,position,department,bio,display_order,active) values
('11111111-1111-4111-8111-111111111111','Mohamed Khaled','President',null,'Leading OHANA with a focus on community, execution and long-term impact.',1,true),
('11111111-1111-4111-8111-111111111112','Shahd Mohamed','Vice President',null,'Supporting club strategy, coordination and execution across departments.',2,true),
('11111111-1111-4111-8111-111111111113','Ahmed Sayed','Director HR','HR',null,10,true),
('11111111-1111-4111-8111-111111111114','Reem Tamer','Vice Director HR','HR',null,11,true),
('11111111-1111-4111-8111-111111111115','Nourhan Ahmed','Director Marketing','Marketing',null,20,true),
('11111111-1111-4111-8111-111111111116','Mostafa Sayed','Vice Director Marketing','Marketing',null,21,true),
('11111111-1111-4111-8111-111111111117','Shahd Ahmed','Director Project Management','Project Management',null,30,true),
('11111111-1111-4111-8111-111111111118','Marina Mamdouh','Vice Director Project Management','Project Management',null,31,true),
('11111111-1111-4111-8111-111111111119','Darine Youssef','Director Presentation','Presentation',null,40,true),
('11111111-1111-4111-8111-111111111120','Huda Taymour','Vice Director Presentation','Presentation',null,41,true),
('11111111-1111-4111-8111-111111111121','Khaled Karam','Director Operations','Operations',null,50,true),
('11111111-1111-4111-8111-111111111122','Ahmed Shahin','Vice Director Operations','Operations',null,51,true),
('11111111-1111-4111-8111-111111111123','Mohamed Ali','Director Public Relations','Public Relations',null,60,true),
('11111111-1111-4111-8111-111111111124','Youssef Youhna','Vice Director Public Relations','Public Relations',null,61,true),
('11111111-1111-4111-8111-111111111125','Marwa Waeel','Director Script Writing','Script Writing',null,70,true),
('11111111-1111-4111-8111-111111111126','Jana Magdy','Director Visuals Production','Visuals Production',null,80,true)
on conflict (id) do nothing;

insert into public.departments (id,name,description,responsibilities) values
('22222222-2222-4222-8222-222222222201','HR','Build the people culture, recruitment process and member experience.','{"Recruitment","Onboarding","Team culture","Internal development"}'),
('22222222-2222-4222-8222-222222222202','Marketing','Shape OHANA''s voice, campaigns and public presence.','{"Campaigns","Content strategy","Social media","Brand communication"}'),
('22222222-2222-4222-8222-222222222203','Project Management','Turn ideas into organized, measurable projects.','{"Planning","Timelines","Task management","Quality control"}'),
('22222222-2222-4222-8222-222222222204','Presentation','Create strong presentation experiences and stage delivery.','{"Presentation design","Public speaking","Event presentation","Storytelling"}'),
('22222222-2222-4222-8222-222222222205','Operations','Keep the operational side of events and projects running smoothly.','{"Logistics","On-ground operations","Coordination","Execution support"}'),
('22222222-2222-4222-8222-222222222206','Public Relations','Build relationships and coordinate external communication.','{"Partnerships","Outreach","Guest relations","Communications"}'),
('22222222-2222-4222-8222-222222222207','Script Writing','Develop concepts, scripts and narrative structures.','{"Concept development","Script writing","Story structure","Creative copy"}'),
('22222222-2222-4222-8222-222222222208','Visuals Production','Translate OHANA ideas into compelling visual content.','{"Photography","Video","Design","Visual storytelling"}')
on conflict (id) do nothing;

update public.departments set director_id='11111111-1111-4111-8111-111111111113',vice_director_id='11111111-1111-4111-8111-111111111114' where name='HR';
update public.departments set director_id='11111111-1111-4111-8111-111111111115',vice_director_id='11111111-1111-4111-8111-111111111116' where name='Marketing';
update public.departments set director_id='11111111-1111-4111-8111-111111111117',vice_director_id='11111111-1111-4111-8111-111111111118' where name='Project Management';
update public.departments set director_id='11111111-1111-4111-8111-111111111119',vice_director_id='11111111-1111-4111-8111-111111111120' where name='Presentation';
update public.departments set director_id='11111111-1111-4111-8111-111111111121',vice_director_id='11111111-1111-4111-8111-111111111122' where name='Operations';
update public.departments set director_id='11111111-1111-4111-8111-111111111123',vice_director_id='11111111-1111-4111-8111-111111111124' where name='Public Relations';
update public.departments set director_id='11111111-1111-4111-8111-111111111125' where name='Script Writing';
update public.departments set director_id='11111111-1111-4111-8111-111111111126' where name='Visuals Production';

insert into public.achievements (title,description,season,date,published) values ('Best Student Activity in Organization','A season milestone recognizing the quality, organization and impact of OHANA''s student activity work.','2025/2026','2026-06-01',true) on conflict do nothing;

insert into public.season_recap_sections (title,description,display_order) values
('The Beginning','A season starts with a shared direction: build a stronger family and raise the standard of student activities.',1),
('Team Building','New people, new roles and new responsibilities came together around a common identity.',2),
('Events','Social, cultural, academic, technical and entertainment experiences kept the campus moving.',3),
('Workshops','Practical learning and knowledge-sharing turned participation into capability.',4),
('Collaborations','Partnerships expanded our reach and introduced new perspectives.',5),
('Achievements','The season closed with recognition for the quality and impact of the work.',6),
('Member Recognition','The people behind every task, meeting and deadline remained the heart of OHANA.',7),
('Season Closing','A final reflection on what worked, what we learned and what we can build next.',8),
('New Season','The next chapter begins with the same family spirit and a higher ambition.',9);

insert into public.site_settings(key,value) values
('club_name','OHANA Club'),('email','ohana.club@example.com'),('location','University campus, Cairo, Egypt'),('instagram',''),('facebook',''),('description','A university student activity club focused on community, leadership, creativity and impact.')
on conflict (key) do nothing;

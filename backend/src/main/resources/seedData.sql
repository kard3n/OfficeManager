INSERT INTO public.users (id, "exp", iat, picture, preferred_username, profile, username, drinks_coffee)
VALUES (30864246, '2025-11-25T18:12:23Z', '2025-11-25T18:10:23Z',
        'https://secure.gravatar.com/avatar/8f8dab1908cb4d22fe6137070603dc49af2a1a58e6e544af7a85590143f15762?s=80&d=identicon',
        'Jürgen', 'https://gitlab.com/MaPe00', 'Jürgen Anatu', 'true'),
       (30864247, '2025-11-25T18:12:23Z', '2025-11-25T18:10:23Z',
        'https://secure.gravatar.com/avatar/8f8dab1908cb4d22fe6137070603dc49af2a1a58e6e544af7a85590143f15762?s=80&d=identicon',
        'Ute', 'https://gitlab.com/MaPe00', 'Ute Ishtar', 'true'),
       (30864248, '2025-11-25T18:12:23Z', '2025-11-25T18:10:23Z',
        'https://secure.gravatar.com/avatar/8f8dab1908cb4d22fe6137070603dc49af2a1a58e6e544af7a85590143f15762?s=80&d=identicon',
        'Joachim', 'https://gitlab.com/MaPe00', 'Joachim Müller', 'true'),
       (30864249, '2025-11-25T18:12:23Z', '2025-11-25T18:10:23Z',
        'https://secure.gravatar.com/avatar/8f8dab1908cb4d22fe6137070603dc49af2a1a58e6e544af7a85590143f15762?s=80&d=identicon',
        'Jannet', 'https://gitlab.com/MaPe00', 'Jannet Schmidt', 'false'),
       (30864250, '2025-11-25T18:12:23Z', '2025-11-25T18:10:23Z',
        'https://secure.gravatar.com/avatar/8f8dab1908cb4d22fe6137070603dc49af2a1a58e6e544af7a85590143f15762?s=80&d=identicon',
        'Janik', 'https://gitlab.com/MaPe00', 'Janik Weber', 'false');

INSERT INTO public.report_categories (id, name, icon)
VALUES (1, 'Kaffeevorräte', 'coffee'),
       (2, 'Reinigungsmittel', 'droplets'),
       (3, 'Büromaterial', 'boxes'),
       (4, 'Defekt melden', 'wrench'),
       (5, 'Sonstiges', 'package');

INSERT INTO public.report_items (id, name, category_id)
VALUES (1, 'Kaffeebohnen leer', 1),
       (2, 'Normale Milch leer', 1),
       (3, 'Hafermilch leer', 1),
       (4, 'Zucker leer', 1),
       (5, 'Kakao leer', 1),
       (6, 'Tee leer', 1),
       (7, 'Sonstiges', 1),
       (8, 'Spülmaschinenpads leer', 2),
       (9, 'Toilettenpapier leer', 2),
       (10, 'Spülmittel leer', 2),
       (11, 'Papierhandtücher leer', 2),
       (12, 'Seife leer', 2),
       (13, 'Schwämme fehlen', 2),
       (14, 'Tücher fehlen', 2),
       (15, 'Müllbeutel leer', 2),
       (16, 'Sonstiges', 2),
       (17, 'Druckerpapier leer', 3),
       (18, 'Klebstifte fehlen', 3),
       (19, 'Stifte fehlen', 3),
       (20, 'Notizbücher leer', 3),
       (21, 'Toner leer', 3),
       (22, 'Sonstiges', 3),
       (23, 'Kaffeemaschine defekt', 4),
       (24, 'Drucker defekt', 4),
       (25, 'Beleuchtung defekt', 4),
       (26, 'Heizung/Kühlung defekt', 4),
       (27, 'Sanitär defekt', 4),
       (28, 'Sonstiges', 4),
       (29, 'Allgemeine Anfrage', 5),
       (30, 'Verbesserungsvorschlag', 5);

-- INSERT INTO public.parking_reservations (id, "date", user_id)
-- VALUES (1, CURRENT_DATE, 30864246),
--        (2, CURRENT_DATE, 30864247),
--        (3, CURRENT_DATE, 30864248),
--        (4, CURRENT_DATE, 30864249);
--
-- INSERT INTO public.parking_reservations (id, "date", user_id)
-- VALUES (5, CURRENT_DATE + 1, 30864246),
--        (6, CURRENT_DATE + 1, 30864247),
--        (7, CURRENT_DATE + 1, 30864248),
--        (8, CURRENT_DATE + 1, 30864249),
--        (9, CURRENT_DATE + 1, 30864250);

INSERT INTO public.plants (id, last_watered, "location", "name", watering_interval_days, primary_caretaker_id,
                           fertilization_interval_days, last_fertilized)
VALUES (1, '2025-12-16', 'Dartraum', 'Gudrun', 7, 30864246, 30, '2025-12-16'),
       (2, '2025-12-16', 'Stuttgart', 'Helga', 7, 30864246, 30, '2025-12-16'),
       (3, '2025-12-16', 'Stuttgart', 'Robert', 7, 30864246, 30, '2025-12-16'),
       (4, '2025-12-16', 'Berlin', 'Carmen', 7, 30864246, 30, '2025-12-16'),
       (5, '2025-12-16', 'Tallinn', 'Monstera', 7, 30864246, 30, '2025-12-16'),
       (6, '2025-12-16', 'Stockholm', 'Yucca', 10, 30864247, 30, '2025-12-16'),
       (7, '2025-12-16', 'Passau', 'Ficus', 7, 30864248, 30, '2025-12-16'),
       (8, '2025-12-16', 'Madrid', 'Philodendron', 7, 30864250, 30, '2025-12-16');


INSERT INTO public.restaurants (id, name, category, menu_url, icon)
VALUES (1, 'Bella Napoli', 'Italienisch', '', 'pizza'),
       (2, 'Sushi Center', 'Asiatisch', 'https://example.com/menu/sushi-center', 'sushi'),
       (3, 'Burger Haus', 'Amerikanisch', 'https://example.com/menu/burger-haus', 'burger'),
       (4, 'Salad Bar', 'Vegetarisch', 'https://example.com/menu/salad-bar', 'salad');

INSERT INTO public.cleaning_tasks ("date", cleaner)
VALUES ('2025-12-17', 30864246), 
       ('2025-12-18', 30864247),
       ('2025-12-19', 30864248), 
       ('2025-12-22', 30864246), 
       ('2025-12-23', 30864247), 
       ('2025-12-24', 30864248), 
       ('2025-12-26', 30864246), 
       ('2025-12-29', 30864247), 
       ('2025-12-30', 30864248), 
       ('2025-12-31', 30864246), 
       ('2026-01-02', 30864247), 
       ('2026-01-05', 30864248), 
       ('2026-01-06', 30864246), 
       ('2026-01-07', 30864247), 
       ('2026-01-08', 30864248);

INSERT INTO public.rooms (id, name, "location", capacity, type)
VALUES (1, 'Stuttgart', 'Stuttgart', 4, 'OFFICE'),
       (2, 'München', 'Stuttgart', 1, 'SINGLE_OFFICE'),
       (3, 'Passau', 'Stuttgart', 4, 'OFFICE'),
       (4, 'Frankfurt', 'Stuttgart', 6, 'CONFERENCE'),
       (5, 'Madrid', 'Stuttgart', 4, 'OFFICE'),
       (6, 'Dartford', 'Stuttgart', 1, 'OTHER'),
       (7, 'Tallinn', 'Stuttgart', 6, 'OFFICE'),
       (8,  'Berlin', 'Stuttgart', 5, 'OFFICE');
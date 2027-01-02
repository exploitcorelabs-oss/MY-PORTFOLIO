-- Ten sample web projects that fill the moving rows until real ones are added.
-- They are concepts, and are labelled as such. Their pictures are drawn in src/components/ConceptArt.tsx.
-- To remove them all: delete from public.projects where status = 'concept' and slug like 'concept-%';
insert into public.projects (title, slug, short_description, full_description, category, status, featured, published, display_order)
values
  ('Safari Lodge Website', 'concept-safari-lodge', 'Sample concept. A lodge website where guests explore rooms and send a booking request.', 'This is a sample concept, not client work. It shows the kind of website this could be.

Room pages, a date and guest search, and a booking request form for a small safari lodge.', 'web-applications', 'concept', true, true, 7),
  ('Coffee Roaster Store', 'concept-coffee-store', 'Sample concept. An online shop for a coffee roaster, from product page to basket.', 'This is a sample concept, not client work. It shows the kind of website this could be.

Product pages with origin and roast details, a basket and a short checkout.', 'web-applications', 'concept', true, true, 8),
  ('Property Search Platform', 'concept-property-search', 'Sample concept. A property site that pairs a map with listings, so location comes first.', 'This is a sample concept, not client work. It shows the kind of website this could be.

A map and a list that stay in step, filters for size and price, and a page for each home.', 'web-applications', 'concept', true, true, 9),
  ('School Portal', 'concept-school-portal', 'Sample concept. A portal where students see their timetable, results and messages in one place.', 'This is a sample concept, not client work. It shows the kind of website this could be.

A weekly timetable, results, library and messages behind one sign-in for students and staff.', 'web-applications', 'concept', true, true, 10),
  ('Restaurant Booking Website', 'concept-restaurant-booking', 'Sample concept. A restaurant website where guests read the menu and reserve a table.', 'This is a sample concept, not client work. It shows the kind of website this could be.

A menu that is easy to read on a phone, and a table booking flow built around available times.', 'web-applications', 'concept', true, true, 11),
  ('Event Ticket Platform', 'concept-event-tickets', 'Sample concept. A ticketing site for concerts, theatre and sport, with seats and digital tickets.', 'This is a sample concept, not client work. It shows the kind of website this could be.

Event listings, seat selection and a digital ticket that can be checked at the door.', 'web-applications', 'concept', true, true, 12),
  ('Fashion Store', 'concept-fashion-store', 'Sample concept. An online clothing store built around large pictures and a simple checkout.', 'This is a sample concept, not client work. It shows the kind of website this could be.

A seasonal collection page, product pages with sizes, and a checkout with few steps.', 'web-applications', 'concept', true, true, 13),
  ('Fitness Studio Website', 'concept-fitness-studio', 'Sample concept. A studio website with a class schedule, bookings and personal goals.', 'This is a sample concept, not client work. It shows the kind of website this could be.

A class timetable, online booking and a simple view of weekly goals for members.', 'web-applications', 'concept', true, true, 14),
  ('Architecture Studio Website', 'concept-architecture-studio', 'Sample concept. A quiet portfolio website that lets an architecture studio''s buildings speak.', 'This is a sample concept, not client work. It shows the kind of website this could be.

Project pages with drawings and photographs, a studio profile and a contact page.', 'web-applications', 'concept', true, true, 15),
  ('Online Course Platform', 'concept-online-courses', 'Sample concept. A learning site with video lessons, progress and a clear next step.', 'This is a sample concept, not client work. It shows the kind of website this could be.

Course pages, a lesson player that remembers progress, and a list of lessons to follow.', 'web-applications', 'concept', true, true, 16)
on conflict (slug) do nothing;

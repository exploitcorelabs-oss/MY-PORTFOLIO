/**
 * Photos for the starter and sample projects, by slug. They illustrate the subject and do not show the project itself.
 * An image uploaded in the dashboard replaces them.
 * From Unsplash, free to use under https://unsplash.com/license. The comment is the photo's id on images.unsplash.com.
 */
const photo = (name: string, alt: string) => ({ url: `/covers/${name}-w1600.webp`, alt });

export const COVER_PHOTOS: Record<string, { url: string; alt: string }> = {
  // photo-1505751172876-fa1923c5c528
  'charles-kulwa-memorial-hospital': photo('charles-kulwa-memorial-hospital', 'A stethoscope lying on a white sheet'),
  // photo-1550751827-4bd374c3f58b
  'college-cyber-arena': photo('college-cyber-arena', 'A circuit board glowing in the dark'),
  // photo-1558494949-ef010cbdcc31
  'ec-ai': photo('ec-ai', 'Server racks with coloured cables and green lights'),
  // photo-1546069901-ba9599a7e63c
  sahani: photo('sahani', 'A colourful bowl of food with eggs and fresh vegetables'),
  // photo-1526374965328-7f61d4dc18c5
  'pentest-swarm': photo('pentest-swarm', 'Columns of green code on a dark screen'),
  // photo-1519389950473-47ba0277781c
  'atc-cyber-alliance': photo('atc-cyber-alliance', 'People working on laptops around a shared table, seen from above'),
  // photo-1523805009345-7448845a9e53
  'concept-safari-lodge': photo('safari-lodge', 'A giraffe beside an acacia tree at sunset'),
  // photo-1509042239860-f550ce710b93
  'concept-coffee-store': photo('coffee-store', 'Cups of coffee with latte art between green plants'),
  // photo-1600585154340-be6161a56a0c
  'concept-property-search': photo('property-search', 'A modern house with lit windows at dusk'),
  // photo-1481627834876-b7833e8f5570
  'concept-school-portal': photo('school-portal', 'Tall library shelves under hanging light bulbs'),
  // photo-1559339352-11d035aa65de
  'concept-restaurant-booking': photo('restaurant-booking', 'Tables set on a restaurant deck above the water'),
  // photo-1514525253161-7a46d19cd819
  'concept-event-tickets': photo('event-tickets', 'A concert crowd under rainbow stage lights'),
  // photo-1490481651871-ab68de25d43d
  'concept-fashion-store': photo('fashion-store', 'Clothes on a hanging wooden rail against a white wall'),
  // photo-1517836357463-d25dfeac3438
  'concept-fitness-studio': photo('fitness-studio', 'Hands gripping a loaded barbell on a gym floor'),
  // photo-1479839672679-a46483c0e7c8
  'concept-architecture-studio': photo('architecture-studio', 'The corner of a white modern building against a pale sky'),
  // photo-1501504905252-473c47e087f8
  'concept-online-courses': photo('online-courses', 'A laptop, an open notebook and a mug on a wooden desk'),
};

/**
 * Photos for the sample concept projects, by slug. An image uploaded in the dashboard replaces them.
 * From Unsplash, free to use under https://unsplash.com/license. The comment is the photo's id on images.unsplash.com.
 */
const photo = (name: string, alt: string) => ({ url: `/concepts/${name}-w1600.webp`, alt });

export const CONCEPT_PHOTOS: Record<string, { url: string; alt: string }> = {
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

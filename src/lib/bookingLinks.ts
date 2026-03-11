// Booking link generators for Indian travel platforms

export interface BookingLinkParams {
  from: string;
  to: string;
  date?: string;
}

// Extract clean city name from location strings like "Karad Bus Stand", "Mumbai Central Station"
const extractCityName = (location: string): string => {
  const suffixes = [
    'bus stand', 'bus station', 'bus stop', 'railway station', 'junction',
    'airport', 'central', 'city center', 'main', 'taxi stand', 'station',
    'non-ac bus stop', 'nearest', 'final destination in'
  ];
  let city = location.trim();
  for (const suffix of suffixes) {
    const regex = new RegExp(`\\s*${suffix}\\s*$`, 'i');
    city = city.replace(regex, '').trim();
  }
  // Also strip leading descriptors
  city = city.replace(/^(nearest|final destination in)\s+/i, '').trim();
  return city || location;
};

// IRCTC for trains
export const getIRCTCLink = (params: BookingLinkParams): string => {
  const from = extractCityName(params.from);
  const to = extractCityName(params.to);
  const dateParam = params.date ? `&date=${params.date.replace(/-/g, '')}` : '';
  return `https://www.irctc.co.in/nget/train-search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}${dateParam}`;
};

// MakeMyTrip for flights
export const getMakeMyTripFlightLink = (params: BookingLinkParams): string => {
  const from = extractCityName(params.from);
  const to = extractCityName(params.to);
  const travelDate = params.date || new Date().toISOString().split('T')[0];
  return `https://www.makemytrip.com/flight/search?itinerary=${encodeURIComponent(from)}-${encodeURIComponent(to)}-${travelDate}&tripType=O&paxType=A-1_C-0_I-0&cabinClass=E`;
};

// RedBus for buses
export const getRedBusLink = (params: BookingLinkParams): string => {
  const from = extractCityName(params.from);
  const to = extractCityName(params.to);
  const travelDate = params.date || new Date().toISOString().split('T')[0];
  const formattedDate = travelDate.replace(/-/g, '');
  return `https://www.redbus.in/bus-tickets/${from.toLowerCase().replace(/\s+/g, '-')}-to-${to.toLowerCase().replace(/\s+/g, '-')}?date=${formattedDate}`;
};

// Ola/Uber for taxi (opens app store or deep link)
export const getOlaLink = (params: BookingLinkParams): string => {
  return `https://book.olacabs.com/`;
};

// Get booking link based on transport mode
export const getBookingLink = (mode: string, from: string, to: string, date?: string): { url: string; platform: string } => {
  const params = { from, to, date };
  
  switch (mode.toLowerCase()) {
    case 'train':
      return { url: getIRCTCLink(params), platform: 'IRCTC' };
    case 'flight':
      return { url: getMakeMyTripFlightLink(params), platform: 'MakeMyTrip' };
    case 'bus':
      return { url: getRedBusLink(params), platform: 'RedBus' };
    case 'taxi':
    case 'auto':
      return { url: getOlaLink(params), platform: 'Ola' };
    default:
      return { url: '#', platform: 'Book' };
  }
};

// Get all unique booking links for a route
export const getRouteBookingLinks = (segments: { mode: string; from: string; to: string }[], date?: string): { mode: string; url: string; platform: string }[] => {
  const bookableSegments = segments.filter(s => 
    ['train', 'flight', 'bus', 'taxi'].includes(s.mode.toLowerCase())
  );
  
  return bookableSegments.map(segment => ({
    mode: segment.mode,
    ...getBookingLink(segment.mode, segment.from, segment.to, date)
  }));
};

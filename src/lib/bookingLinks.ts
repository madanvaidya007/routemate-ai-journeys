// Booking link generators for Indian travel platforms

export interface BookingLinkParams {
  from: string;
  to: string;
  date?: string;
}

const extractCityName = (location: string): string => {
  if (!location || typeof location !== 'string') return '';
  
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
  
  // If we ended up with an empty string but the original wasn't, return original
  return city || location.trim();
};

// ConfirmTkt for trains (Better auto-fill support for city names)
export const getConfirmTktLink = (params: BookingLinkParams): string => {
  const from = extractCityName(params.from);
  const to = extractCityName(params.to);
  // date format: DD-MM-YYYY
  let formattedDate = '';
  if (params.date) {
    const [y, m, d] = params.date.split('-');
    formattedDate = `${d}-${m}-${y}`;
  } else {
    const today = new Date();
    formattedDate = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;
  }
  return `https://www.confirmtkt.com/train-search?fromStationCode=${encodeURIComponent(from)}&toStationCode=${encodeURIComponent(to)}&date=${formattedDate}`;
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

// Uber for taxi (Better web deep links)
export const getUberLink = (params: BookingLinkParams): string => {
  const from = extractCityName(params.from);
  const to = extractCityName(params.to);
  
  if (!from || !to) {
    return `https://m.uber.com/ul/?action=setPickup&pickup=my_location`;
  }
  
  return `https://m.uber.com/ul/?action=setPickup&pickup=my_location&pickup[nickname]=${encodeURIComponent(from)}&dropoff[nickname]=${encodeURIComponent(to)}`;
};

// Ola/Uber for taxi (opens app store or deep link)
export const getOlaLink = (params: BookingLinkParams): string => {
  const from = extractCityName(params.from);
  const to = extractCityName(params.to);
  
  if (!from || !to) {
    return `https://book.olacabs.com/`;
  }
  
  return `https://book.olacabs.com/?pickup_name=${encodeURIComponent(from)}&destination_name=${encodeURIComponent(to)}&utm_source=routemate-ai`;
};

// Get booking link based on transport mode
export const getBookingLink = (mode: string, from: string, to: string, date?: string): { url: string; platform: string } => {
  const params = { from, to, date };
  
  switch (mode.toLowerCase()) {
    case 'train':
      const trainUrl = getConfirmTktLink(params);
      if (!extractCityName(from) || !extractCityName(to)) return { url: '#', platform: 'ConfirmTkt' };
      return { url: trainUrl, platform: 'ConfirmTkt' };
    case 'flight':
      const flightUrl = getMakeMyTripFlightLink(params);
      if (!extractCityName(from) || !extractCityName(to)) return { url: '#', platform: 'MakeMyTrip' };
      return { url: flightUrl, platform: 'MakeMyTrip' };
    case 'bus':
      const busUrl = getRedBusLink(params);
      if (!extractCityName(from) || !extractCityName(to)) return { url: '#', platform: 'RedBus' };
      return { url: busUrl, platform: 'RedBus' };
    case 'taxi':
    case 'auto':
      // Prefer Uber for better auto-fill on web/mobile
      const taxiUrl = getUberLink(params);
      return { url: taxiUrl, platform: 'Uber' };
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
  })).filter(link => link.url !== '#');
};

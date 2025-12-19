// Booking link generators for Indian travel platforms

export interface BookingLinkParams {
  from: string;
  to: string;
  date?: string;
}

// IRCTC for trains
export const getIRCTCLink = (params: BookingLinkParams): string => {
  const { from, to, date } = params;
  const dateParam = date ? `&date=${date.replace(/-/g, '')}` : '';
  return `https://www.irctc.co.in/nget/train-search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}${dateParam}`;
};

// MakeMyTrip for flights
export const getMakeMyTripFlightLink = (params: BookingLinkParams): string => {
  const { from, to, date } = params;
  const travelDate = date || new Date().toISOString().split('T')[0];
  return `https://www.makemytrip.com/flight/search?itinerary=${encodeURIComponent(from)}-${encodeURIComponent(to)}-${travelDate}&tripType=O&paxType=A-1_C-0_I-0&cabinClass=E`;
};

// RedBus for buses
export const getRedBusLink = (params: BookingLinkParams): string => {
  const { from, to, date } = params;
  const travelDate = date || new Date().toISOString().split('T')[0];
  const formattedDate = travelDate.replace(/-/g, '');
  return `https://www.redbus.in/bus-tickets/${from.toLowerCase()}-to-${to.toLowerCase()}?date=${formattedDate}`;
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

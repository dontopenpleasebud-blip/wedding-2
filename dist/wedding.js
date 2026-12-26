// Edit this file and reload. In each text pair, Telugu comes first.
// Photos live in dist/photos. Use paths relative to dist/index.html.
// Use a PNG or WebP cutout with transparency for the couple on the aisle.
const wedding = {
  groom: {
    name: ['కార్తీక్', 'Karthik'],
    parents: ['సుజాత, శ్రీనివాస్ దంపతుల కుమారుడు', 'Son of Sujatha and Srinivas'],
    portrait: 'photos/groom.webp',
    contact: ['శ్రీనివాస్', 'Srinivas'],
    phone: '1234567890'
  },
  bride: {
    name: ['భవ్య', 'Bhavya'],
    parents: ['పద్మ, రవికుమార్ దంపతుల కుమార్తె', 'Daughter of Padma and Ravi Kumar'],
    portrait: 'photos/bride.webp',
    contact: ['రవికుమార్', 'Ravi Kumar'],
    phone: '0987654321'
  },
  couplePhoto: 'photos/couple.webp',
  city: ['హైదరాబాద్', 'Hyderabad'],
  venue: ['తాజ్ ఫలక్‌నుమా ప్యాలెస్', 'Taj Falaknuma Palace'],
  address: ['ఇంజిన్ బౌలి రోడ్, ఫలక్‌నుమా, హైదరాబాద్', 'Engine Bowli Road, Falaknuma, Hyderabad'],
  mapLink: '', // Optional full HTTPS map link. An empty value uses the venue and address.
  demoContacts: true, // Enter real phone numbers with +91 before changing to false.
  defaultLight: 'night', // auto, dawn, day, dusk or night
  defaultLanguage: 'te', // te or en
  music: 'assets/vennela.mp3',

  // The event with id 'wedding' sets the main date, time and calendars.
  // Use local Indian times with +05:30 in the 24-hour format below.
  // For a round photo instead of a cutout, add framed: true to the event.
  events: [
    {
      id: 'haldi', name: ['పసుపు వేడుక','Haldi'],
      room: ['ప్యాలెస్ తోటలో','Palace Garden'],
      start: '2027-02-13T10:00:00+05:30', minutes: 120, photo: 'photos/haldi.webp'
    },
    {
      id: 'sangeet', name: ['సంగీత్','Sangeet'],
      room: ['దర్బార్ హాల్','Durbar Hall'],
      start: '2027-02-13T19:00:00+05:30', minutes: 180, photo: 'photos/sangeet.webp'
    },
    {
      id: 'wedding', name: ['శుభ ముహూర్తం','Wedding ceremony'],
      room: ['కల్యాణ మండపం','Wedding Mandap'],
      start: '2027-02-14T15:00:00+05:30', minutes: 120, photo: 'photos/wedding.webp'
    },
    {
      id: 'reception', name: ['విందు','Reception'],
      room: ['ప్యాలెస్ లాన్స్','Palace Lawns'],
      start: '2027-02-14T19:30:00+05:30', minutes: 180, photo: 'photos/reception.webp'
    }
  ],

  text: {
    opening: ['వివాహ ఆహ్వానము','Wedding invitation'],
    prayer: ['॥ శ్రీ గణేశాయ నమః ॥','Sri Ganeshaya Namaha'],
    invitation: ['వివాహ ఆహ్వానం','Our invitation'],
    blessing: ['పెద్దల ఆశీస్సులతో ఒక్కటవుతున్న','With the blessings of our families,'],
    message: [
      'మా వివాహ మహోత్సవానికి మీరు సకుటుంబ సమేతంగా విచ్చేసి, మమ్మల్ని ఆశీర్వదించవలసిందిగా మనసారా ఆహ్వానిస్తున్నాము.',
      'invite you and your family to join us in Hyderabad as we take seven steps together and begin our married life.'
    ],
    couple: ['వధూవరులు','The couple'],
    timing: ['సుముహూర్తం','Our wedding day'],
    events: ['పెళ్లి వేడుకలు','The celebrations'],
    rsvp: ['మీరు వస్తున్నారా?', 'Will you join us?'],
    rsvpMessage: ['మీ రాకే మాకు ఎంతో ఆనందం.','We would love to celebrate with you.'],
    family: ['సంప్రదించండి','Family contacts'],
    closing: ['తప్పక విచ్చేయండి','See you in Hyderabad'],
    signOff: ['ప్రేమతో,','With love,'],
    mark: 'శుభమస్తు'
  }
}

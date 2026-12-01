// Meniscus's services and the questions the request form asks for each —
// what a pool and spa company needs before it can reply (DESIGN.md, "The
// business"). The services fall into three lanes (src/site/lanes.ts):
// BUILD something new, RENEW a pool you have, CARE for one through the
// seasons. Each lane asks different things, and the engine's per-service
// question lists express exactly that: an installation asks about the plans,
// the garden's access and the planning position; a renovation about the pool
// as it is and what it shows; care about the cover, the water treatment and
// how often.
// Never asked: gate, alarm or key-safe codes, when the house is empty, bank
// details. No water-chemistry or electrical safety claims: a hot tub's supply
// is work for a qualified electrician, and the form says so in general terms.
// `service-business-engine setup` installs these in a new Supabase project;
// after that the owner changes them in the dashboard (Services, Request form)
// and this file is only used for the development preview and the demo.
// Option ids and question keys are permanent: change a label freely, never
// reuse an id for a different meaning.
import { defineServiceNiche } from '@profitstudio/service-business-engine';

const options = (...pairs: Array<[string, string]>) => pairs.map(([id, label]) => ({ id, label }));

export const niche = defineServiceNiche({
  id: 'pool-spa',
  label: 'Pool & Spa Services Company',
  contact: { mode: 'email_or_phone', preferred: ['email', 'phone', 'text'] },
  location: { area: 'required', postcode: 'optional', address: 'hidden' },
  description: 'optional',
  urgentNotice:
    'If pool or hot tub equipment trips the electrics, sparks or smells of burning: keep everyone out of the water, switch it off at the isolator only if that is safe, and call a qualified electrician. If someone is hurt, call 999. This form is not an emergency line.',
  questions: {
    // ---- Build: a new pool, hot tub or swim spa --------------------------------
    stage: {
      kind: 'select',
      label: 'Where are you up to?',
      required: true,
      options: options(
        ['ideas', 'Gathering ideas'],
        ['drawings', 'We have drawings, or an architect or designer'],
        ['building', 'Other building work is planned or under way'],
        ['ready', 'Ready to go once we have a design and a price'],
      ),
    },
    pool_size: {
      kind: 'select',
      label: 'Roughly what size of pool?',
      help: 'A first idea is enough — the design starts from the garden, not from a number.',
      options: options(['plunge', 'A plunge or small pool, up to about 6 m long'], ['family', 'A family pool, about 6 to 10 m'], ['lap', 'A long or lap pool, over 10 m'], ['unsure', 'Not sure yet']),
    },
    construction: {
      kind: 'select',
      label: 'Is there a kind of pool you have in mind?',
      options: options(['concrete', 'Concrete or block, tiled or rendered'], ['liner', 'A liner pool'], ['shell', 'A one-piece shell'], ['advice', 'Not sure — we’d like advice']),
    },
    features: {
      kind: 'multiSelect',
      label: 'What would you like it to have?',
      options: options(
        ['heating', 'Heating'],
        ['cover', 'An automatic cover'],
        ['steps', 'Built-in steps or a bench'],
        ['lighting', 'Underwater lighting'],
        ['swim-jet', 'A swim jet, to swim against'],
        ['building', 'A pool house or plant room building'],
      ),
    },
    garden_access: {
      kind: 'select',
      label: 'How could a small digger reach the garden?',
      help: 'Building a pool usually needs a compact excavator and a way to take the soil away. A rough answer is fine.',
      options: options(['wide', 'A drive or gate wider than about 2.5 m'], ['side', 'A side path about 1 to 2.5 m wide'], ['none', 'Only through the house, or no side access'], ['unsure', 'Not sure']),
    },
    ground: {
      kind: 'select',
      label: 'What is the ground like where it would go?',
      options: options(['level', 'Fairly level lawn or patio'], ['slope', 'A slope'], ['trees', 'Trees or large roots close by'], ['unsure', 'Not sure']),
    },
    indoor_space: {
      kind: 'select',
      label: 'Where would the indoor pool be?',
      required: true,
      help: 'An indoor pool needs its ventilation and dehumidification designed with the building, so we work alongside your architect and building control.',
      options: options(['new', 'A new extension or pool building'], ['existing', 'An existing outbuilding or barn'], ['basement', 'A basement'], ['unsure', 'Not sure yet']),
    },
    planning: {
      kind: 'select',
      label: 'Is the property listed, or in a conservation area, a National Landscape or the Green Belt?',
      help: 'It can change what needs permission. “Not sure” is a fine answer — we look at it with you.',
      options: options(['listed', 'It is a listed building'], ['area', 'A conservation area or a National Landscape (AONB)'], ['green-belt', 'The Green Belt'], ['none', 'None of these'], ['unsure', 'Not sure']),
    },
    spa_type: {
      kind: 'select',
      label: 'Which are you thinking of?',
      required: true,
      options: options(['hot-tub', 'A hot tub'], ['swim-spa', 'A swim spa'], ['undecided', 'Not decided yet']),
    },
    have_unit: {
      kind: 'select',
      label: 'Do you have one already?',
      options: options(['bought', 'Yes — bought or on order'], ['choose', 'We’d like help choosing one'], ['replace', 'We’re replacing an old one']),
    },
    placement: {
      kind: 'select',
      label: 'Where would it go?',
      options: options(['patio', 'On a patio'], ['deck', 'On decking'], ['sunken', 'Set into the ground or the decking'], ['covered', 'Indoors, or under a roof'], ['unsure', 'Not sure yet']),
    },
    base: {
      kind: 'select',
      label: 'Is there a solid, level base for it?',
      help: 'A filled hot tub or swim spa is very heavy; most stand on a level concrete slab or an engineered base.',
      options: options(['slab', 'Yes, a concrete slab'], ['deck', 'Decking — we’re not sure it is strong enough'], ['none', 'No base yet'], ['unsure', 'Not sure']),
    },
    power: {
      kind: 'select',
      label: 'Is there an electrical supply for it?',
      help: 'A hot tub needs its own protected supply, installed and certified by a qualified electrician. We tell you what the electrician will need.',
      options: options(['yes', 'Yes, a dedicated supply is already in place'], ['no', 'No, it will need one'], ['unsure', 'Not sure']),
    },
    delivery_route: {
      kind: 'select',
      label: 'How would it reach the spot?',
      options: options(['clear', 'A clear, level route, wide enough for the unit on its side'], ['tight', 'Steps, a gate or a narrow path on the way'], ['lift', 'It may have to be lifted over'], ['unsure', 'Not sure']),
    },
    swim_by: {
      kind: 'select',
      label: 'When would you like to be in the water?',
      help: 'A hope to plan around — not a booking. A new pool usually takes months from design to water.',
      options: options(['next-summer', 'By next summer'], ['year', 'Within a year or two'], ['soon', 'As soon as we can'], ['open', 'No fixed date']),
    },

    // ---- Renew: the pool you have --------------------------------------------
    pool_setting: {
      kind: 'select',
      label: 'Indoor or outdoor?',
      required: true,
      options: options(['outdoor', 'An outdoor pool'], ['indoor', 'An indoor pool']),
    },
    pool_now: {
      kind: 'select',
      label: 'What kind of pool is it?',
      options: options(['tiled', 'Concrete or block, tiled'], ['rendered', 'Concrete, painted or rendered'], ['liner', 'A liner pool'], ['shell', 'A one-piece shell'], ['unsure', 'Not sure']),
    },
    renovation_work: {
      kind: 'multiSelect',
      label: 'What would you like done?',
      required: true,
      options: options(
        ['liner', 'A new liner'],
        ['tiles', 'Retiling, or new mosaic'],
        ['coping', 'New coping or surround'],
        ['leak', 'Find and repair a leak'],
        ['cover', 'A new cover'],
        ['fittings', 'New steps, lights or fittings'],
        ['advice', 'Not sure yet — we’d like advice'],
      ),
    },
    noticed: {
      kind: 'multiSelect',
      label: 'Anything you have noticed?',
      options: options(
        ['losing', 'It loses water'],
        ['tiles', 'Loose, cracked or missing tiles'],
        ['liner', 'A faded, wrinkled or torn liner'],
        ['surface', 'Rough or stained surfaces'],
        ['coping', 'Cracked or loose coping stones'],
        ['clarity', 'The water is hard to keep clear'],
      ),
    },
    pool_length: {
      kind: 'number',
      label: 'Roughly how long is the pool?',
      help: 'A rough figure is fine; leave it empty if you don’t know.',
      unit: 'length',
      min: 1,
      max: 60,
    },
    pool_age: {
      kind: 'select',
      label: 'Roughly how old is it?',
      options: options(['under-10', 'Under 10 years'], ['10-25', '10 to 25 years'], ['over-25', 'Over 25 years'], ['unsure', 'Not sure']),
    },
    pool_state: {
      kind: 'select',
      label: 'What state is it in now?',
      options: options(['in-use', 'In use'], ['closed', 'Closed for the winter'], ['green', 'Green or cloudy'], ['empty', 'Empty'], ['unused', 'Not used for some years']),
    },
    equipment: {
      kind: 'multiSelect',
      label: 'Which equipment is it about?',
      required: true,
      options: options(
        ['pump', 'The pump'],
        ['filter', 'The filter'],
        ['heating', 'Heating — a heat pump, boiler or heat exchanger'],
        ['controls', 'Automatic dosing or controls'],
        ['uv', 'UV or another secondary treatment'],
        ['cover-motor', 'A cover motor'],
        ['unsure', 'Not sure'],
      ),
    },
    equipment_issue: {
      kind: 'select',
      label: 'Is something wrong with it now?',
      options: options(['stopped', 'It has stopped working'], ['noisy', 'It is noisy or leaking'], ['tripping', 'It trips the electrics, sparks or smells of burning'], ['upgrade', 'It works — we’d like to upgrade it'], ['check', 'We’d like it looked over']),
      urgentOptions: ['tripping'],
    },
    plant_location: {
      kind: 'select',
      label: 'Where is the equipment?',
      options: options(['plant-room', 'A plant room or pool house'], ['cabinet', 'A cabinet or box beside the pool'], ['garage', 'A garage, cellar or outbuilding'], ['unsure', 'Not sure']),
    },
    unit_age: {
      kind: 'select',
      label: 'How old is it, roughly?',
      options: options(['under-5', 'Under 5 years'], ['5-10', '5 to 10 years'], ['over-10', 'Over 10 years'], ['unsure', 'Not sure']),
    },
    work_when: {
      kind: 'select',
      label: 'When would you like the work done?',
      help: 'A preference to plan around — not a booking.',
      options: options(['before-season', 'Before the coming season'], ['winter', 'Over the winter, while the pool is closed'], ['soon', 'As soon as we can'], ['open', 'No fixed date']),
    },

    // ---- Care: through the seasons -------------------------------------------
    care_kind: {
      kind: 'multiSelect',
      label: 'Which care would you like?',
      required: true,
      options: options(
        ['opening', 'Opening the pool in spring'],
        ['closing', 'Closing it for the winter'],
        ['season', 'Regular visits through the season'],
        ['year-round', 'Year-round visits (indoor pools)'],
        ['one-off', 'A one-off clean and check'],
      ),
    },
    visit_frequency: {
      kind: 'select',
      label: 'How often, if you would like regular visits?',
      options: options(['weekly', 'Weekly'], ['fortnightly', 'Fortnightly'], ['monthly', 'Monthly'], ['advise', 'We’d like your advice']),
    },
    cover_now: {
      kind: 'select',
      label: 'Which cover does it have?',
      options: options(['slatted', 'An automatic slatted cover'], ['solar', 'A solar (bubble) cover'], ['winter', 'A winter or safety cover'], ['none', 'No cover'], ['unsure', 'Not sure']),
    },
    treatment: {
      kind: 'select',
      label: 'How is the water treated now, if you know?',
      options: options(['chlorine', 'Chlorine'], ['salt', 'Salt — a chlorinator'], ['uv', 'UV or ozone, with chlorine'], ['other', 'Another system'], ['unsure', 'Not sure']),
    },
    spa_owned: {
      kind: 'select',
      label: 'Is it a hot tub or a swim spa?',
      required: true,
      options: options(['hot-tub', 'A hot tub'], ['swim-spa', 'A swim spa']),
    },
    spa_care: {
      kind: 'multiSelect',
      label: 'What would you like?',
      required: true,
      options: options(
        ['visits', 'Regular water care visits'],
        ['refill', 'Drain, clean and refill'],
        ['filters', 'Filters cleaned or replaced'],
        ['cover', 'A new cover'],
        ['fault', 'A fault looked at'],
        ['winter', 'A winter shutdown or a restart'],
      ),
    },
    spa_problem: {
      kind: 'select',
      label: 'Is anything wrong with it now?',
      options: options(['fine', 'No, it works'], ['heat', 'It won’t heat, or shows an error'], ['leak', 'It leaks'], ['water', 'Cloudy or foamy water'], ['tripping', 'It trips the electrics, sparks or smells of burning']),
      urgentOptions: ['tripping'],
    },
    care_start: {
      kind: 'select',
      label: 'When should we start?',
      help: 'A preference to plan around — not a booking.',
      options: options(['asap', 'As soon as we can'], ['spring', 'For the spring opening'], ['autumn', 'For the autumn closing'], ['next-season', 'Next season']),
    },
  },
  services: [
    {
      slug: 'outdoor-pools',
      name: 'Outdoor pools',
      summary: 'A new pool designed for the garden it sits in — the shape, the surround, the plant and the cover.',
      description:
        'A pool is a piece of garden architecture first. We start with a survey of the garden — the levels, the access, the trees, where the sun falls and how you would use the water — and draw the pool, its surround and its plant room together, so the finished thing looks as if it was always there.\n\nWhether the pool is concrete and tiled, a liner pool or a one-piece shell is a choice we explain plainly, with what each means for the look, the build and the years after. Planning and building regulations are looked at early, in general terms first and with the council where needed.\n\n- Site survey, design and drawings\n- Excavation, structure and the pool shell\n- Coping, surround and steps\n- Filtration, heating and controls in a plant room\n- Automatic and safety covers\n- Lighting, and a first season of care if you wish',
      priceNote: 'Quoted after a survey and a design',
      questions: ['stage', 'pool_size', 'construction', 'features', 'garden_access', 'ground', 'planning', 'swim_by'],
    },
    {
      slug: 'indoor-pools',
      name: 'Indoor pools',
      summary: 'Pools in a new pool building, a barn or a basement, designed with the room around them.',
      description:
        'An indoor pool is as much about the room as the water: warm, humid air has to be handled by ventilation and dehumidification designed for it, or the building suffers. We work alongside your architect, structural engineer and building control from the start, and design the pool, its plant and its controls as one system.\n\n- Pools in new extensions and pool buildings\n- Conversions of barns and outbuildings\n- Basement pools, with the structural engineer\n- Ventilation and dehumidification, specified with the building’s designers\n- Plant rooms, heating and covers',
      priceNote: 'Quoted after a survey and a design',
      questions: ['stage', 'indoor_space', 'pool_size', 'construction', 'features', 'planning', 'swim_by'],
    },
    {
      slug: 'hot-tubs-and-swim-spas',
      name: 'Hot tubs and swim spas',
      summary: 'Sited, set on a proper base, delivered and commissioned — the electrical work by a qualified electrician.',
      description:
        'Most of a good hot tub installation happens before it arrives: the right spot, a level base that will carry its filled weight, a clear route in, and a dedicated, protected electrical supply. The supply is installed and certified by a qualified electrician; we tell them what the tub needs and work around their visit.\n\nSwim spas are longer and much heavier, so the base, the route and sometimes a lift over the house are planned in detail.\n\n- Help choosing a hot tub or swim spa, if you wish\n- Siting, bases and surrounds\n- Delivery, positioning and commissioning\n- Covers and steps\n- A first water balance and a handover of the controls',
      priceNote: 'Quoted after a site visit',
      questions: ['spa_type', 'have_unit', 'placement', 'base', 'power', 'delivery_route', 'swim_by'],
    },
    {
      slug: 'pool-renovation',
      name: 'Pool renovation',
      summary: 'New liners, tiles, mosaic and coping, leak investigation and new fittings for the pool you already have.',
      description:
        'Pools age at the edges first: tired liners, loose tiles, cracked coping, a slow loss of water. A renovation starts with an inspection — and, where water is being lost, a proper leak investigation — so the quotation repairs the cause, not only what shows.\n\nWe renew liners, retile and re-mosaic, replace coping and surrounds, and update steps, lights and covers, in the materials and colours you choose.\n\n- Inspection and leak investigation\n- Replacement liners\n- Retiling and mosaic\n- Coping, surrounds and steps\n- Lights, fittings and new covers',
      priceNote: 'Quoted after an inspection',
      questions: ['pool_setting', 'pool_now', 'renovation_work', 'noticed', 'pool_length', 'pool_age', 'pool_state', 'work_when'],
    },
    {
      slug: 'plant-room-and-equipment',
      name: 'Plant room and equipment',
      summary: 'Pumps, filters, heating, dosing and controls — repaired, replaced or brought up to date.',
      description:
        'The plant room is the part of a pool nobody sees and everybody depends on. We look at the whole circulation — pump, filter, heating, treatment and controls — before recommending anything, and explain what each change would do in plain terms. Electrical work on pool equipment is carried out by a qualified electrician.\n\n- Pumps, including variable-speed pumps\n- Sand and glass filters\n- Heat pumps, boilers and heat exchangers\n- Automatic dosing and controls\n- UV and secondary treatment\n- Cover motors',
      priceNote: 'Quoted after a visit',
      questions: ['pool_setting', 'equipment', 'equipment_issue', 'plant_location', 'unit_age', 'work_when'],
    },
    {
      slug: 'pool-care',
      name: 'Pool care',
      summary: 'Spring opening, regular visits through the season and closing for the winter.',
      description:
        'Most outdoor pools in this country are opened in spring and closed for the winter, with regular visits in between; indoor pools are looked after all year. A visit is the routine done properly: the water tested and balanced, the filter cleaned or backwashed, the pool brushed and vacuumed, the skimmers emptied, the cover and the plant looked over — and a note of anything that needs attention.\n\nWater treatment follows the products and levels your equipment’s makers recommend; we explain what we add and why.\n\n- Spring opening\n- Weekly, fortnightly or monthly visits\n- Closing and winterising\n- Year-round care for indoor pools\n- One-off cleans and checks',
      priceNote: 'Quoted per visit or per season',
      questions: ['pool_setting', 'care_kind', 'visit_frequency', 'pool_now', 'cover_now', 'treatment', 'pool_length', 'pool_state', 'care_start'],
    },
    {
      slug: 'hot-tub-care',
      name: 'Hot tub and swim spa care',
      summary: 'Water care visits, drain-and-refill, filters, covers and faults looked at.',
      description:
        'A hot tub holds a small amount of very warm water, used often, so it needs little and often: the water tested and balanced, the filters cleaned, the water changed every so often, and the cover kept in good order. We do as much or as little of that as you want, and look at faults — electrical ones with a qualified electrician.\n\n- Regular water care visits\n- Drain, clean and refill\n- Filter cleaning and replacement\n- Replacement covers\n- Faults and error codes\n- Winter shutdown and restart',
      priceNote: 'Quoted per visit or per plan',
      questions: ['spa_owned', 'spa_care', 'spa_problem', 'unit_age', 'visit_frequency', 'care_start'],
    },
  ],
});

export default niche;

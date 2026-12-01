// The words, photos and choices the owner edits in the dashboard
// (/admin/ → Website). Every field has a default, so the website is complete
// before anything is edited — and every default is true of any pool and spa
// company: no business name, no town, no claim (the demo's Meniscus-and-
// Guildford words are in demo.ts). Bounded on purpose: the owner changes
// content, never the layout. Field ids are permanent — rename a label, never
// an id. See CUSTOMIZE.md for what each section controls.
import { defineSiteContent } from '@profitstudio/service-business-engine';
import { ACCENTS, DEFAULT_ACCENT } from './palette';

const lane = (id: 'build' | 'renew' | 'care', name: string, title: string, line: string, asks: string) => [
  { id: `lanes.${id}.title`, type: 'text' as const, label: `${name}: name`, default: title, maxLength: 24, required: true },
  { id: `lanes.${id}.line`, type: 'longText' as const, label: `${name}: line`, default: line, maxLength: 200 },
  {
    id: `lanes.${id}.asks`,
    type: 'longText' as const,
    label: `${name}: what the form asks`,
    default: asks,
    maxLength: 300,
    help: 'One item per line, four at most. Keep it true to the questions this lane’s services ask (dashboard → Services).',
  },
];

export const siteContent = defineSiteContent({
  sections: [
    {
      id: 'brand',
      label: 'Brand',
      description: 'Your logo and the accent colour of buttons and links. The business name, phone and email are in Settings.',
      fields: [
        { id: 'brand.logo', type: 'image', label: 'Logo', default: null, aspect: 'wide, transparent background', help: 'Optional. A wide PNG or WebP on a transparent background, at least 400 px wide. Without one, the business name is set as the wordmark.' },
        { id: 'brand.accent', type: 'color', label: 'Accent colour', default: DEFAULT_ACCENT, options: [...ACCENTS], help: 'Buttons and links. Every choice keeps text readable.' },
        { id: 'brand.descriptor', type: 'text', label: 'What you do, in a few words', default: 'Pools & spas', maxLength: 30, required: true, help: 'Shown beside your name in the header.' },
      ],
    },
    {
      id: 'home',
      label: 'Home page — top',
      fields: [
        { id: 'home.eyebrow', type: 'text', label: 'Line above the headline', default: 'Pools · hot tubs · swim spas', maxLength: 60, help: 'For example what you do and where.' },
        { id: 'home.headline', type: 'text', label: 'Headline', default: 'Pools built, renewed and *kept.*', maxLength: 70, required: true, help: 'Put a word or two between *asterisks* to set them in the water colour, on a drawn waterline.' },
        { id: 'home.intro', type: 'longText', label: 'Introduction', default: 'New outdoor and indoor pools, hot tubs and swim spas; renovations of the pool you already have; and care through the seasons — each started with a few questions, and quoted only after we have seen the site.', maxLength: 300 },
        { id: 'home.heroImage', type: 'image', label: 'Main photo', default: null, aspect: '16:10', help: 'Landscape, at least 2000 px wide: a pool of your own. Without one, the bundled demonstration photograph is shown.' },
        { id: 'home.primaryCta', type: 'text', label: 'Main button', default: 'Request a quote', maxLength: 30, required: true, help: 'Opens the request form.' },
        { id: 'home.secondaryLabel', type: 'text', label: 'Second link', default: 'Choose your lane', maxLength: 30 },
        { id: 'home.secondaryLink', type: 'link', label: 'Second link goes to', default: '#lanes', allow: ['path', 'anchor'] },
      ],
    },
    {
      id: 'lanes',
      label: 'The lanes',
      description: 'The pool seen from above on the home page: three lanes, one for each kind of request. Visitors choose a lane and the request form opens in it. Which service swims in which lane is set in the code (CUSTOMIZE.md, “Lanes”); the words are yours.',
      fields: [
        { id: 'lanes.show', type: 'toggle', label: 'Show the lanes', default: true },
        { id: 'lanes.title', type: 'text', label: 'Title', default: 'Choose your lane', maxLength: 50 },
        { id: 'lanes.intro', type: 'longText', label: 'Introduction', default: 'Building something new, renewing the pool you have and looking after it are three different requests. Each lane asks its own questions — only the ones that matter for it.', maxLength: 300 },
        ...lane('build', 'Lane 1', 'Build', 'A new outdoor or indoor pool, a hot tub or a swim spa — designed for the garden or the building it goes in.', 'Where you are up to\nThe size and kind of pool\nHow a digger would reach the garden\nListed building, conservation area or Green Belt'),
        ...lane('renew', 'Lane 2', 'Renew', 'The pool you already have: a new liner, tiles or coping, a leak found and fixed, the plant room brought up to date.', 'What kind of pool it is\nWhat you would like done\nWhat you have noticed\nWhat state it is in now'),
        ...lane('care', 'Lane 3', 'Care', 'Opening in spring, visits through the season, closing for the winter — and hot tubs looked after little and often.', 'Which care, and how often\nThe cover it has\nHow the water is treated now\nWhen to start'),
      ],
    },
    {
      id: 'homeSections',
      label: 'Home page — sections',
      fields: [
        { id: 'home.notesTitle', type: 'text', label: 'Water, power, permission: title', default: 'Water, power and permission — in plain words.', maxLength: 80 },
        {
          id: 'home.notes',
          type: 'list',
          label: 'Water, power, permission: notes',
          itemLabel: 'Note',
          maxItems: 3,
          fields: [
            { id: 'title', type: 'text', label: 'Title', default: '', maxLength: 50, required: true },
            { id: 'body', type: 'longText', label: 'Text', default: '', maxLength: 360 },
          ],
          default: [
            { title: 'Power', body: 'Pool plant, hot tubs and swim spas need a dedicated, protected electrical supply. That work is designed, installed and certified by a qualified electrician; we tell them what the equipment needs and fit around their visit.' },
            { title: 'Water', body: 'Clear water comes from good circulation, filtration and treatment kept to the levels the equipment’s makers recommend. We explain what we test, what we add and why — and we never guess at a fault we have not seen.' },
            { title: 'Permission', body: 'Many garden pools need no planning permission, but listed buildings, conservation areas, the Green Belt and pool buildings can change that. We look at it early, in general terms first and with the council where it is needed.' },
          ],
        },
        { id: 'home.workTitle', type: 'text', label: 'Projects: title', default: 'Work in the water', maxLength: 60 },
        { id: 'home.workIntro', type: 'longText', label: 'Projects: introduction', default: 'Pools, pool houses and hot tubs, each with what was done.', maxLength: 300 },
        { id: 'process.title', type: 'text', label: 'How a request works: title', default: 'One length, from request to quotation', maxLength: 60 },
        {
          id: 'process.steps',
          type: 'list',
          label: 'How a request works: steps',
          itemLabel: 'Step',
          maxItems: 4,
          fields: [
            { id: 'title', type: 'text', label: 'Step', default: '', maxLength: 60, required: true },
            { id: 'body', type: 'longText', label: 'Explanation', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'You choose a lane', body: 'Build, renew or care — then a few questions that belong to it. It takes a few minutes and commits you to nothing.' },
            { title: 'We reply and come to see it', body: 'A survey of the garden or the building for a new pool; an inspection of the pool you have; a first visit for care.' },
            { title: 'You receive a written quotation', body: 'What will be done, with what, by whom and when — the electrician’s and any builder’s part named — to read in your own time.' },
            { title: 'You decide', body: 'Nothing is booked or ordered until you accept the quotation.' },
          ],
        },
        { id: 'home.closingTitle', type: 'text', label: 'Closing: title', default: 'Tell us about the water.', maxLength: 60 },
        { id: 'home.closingBody', type: 'longText', label: 'Closing: text', default: 'A request is not a booking. It starts the conversation; you decide once you have the quotation.', maxLength: 300 },
      ],
    },
    {
      id: 'about',
      label: 'About page',
      fields: [
        { id: 'about.title', type: 'text', label: 'Title', default: 'We build pools, renew them and look after them.', maxLength: 80, required: true },
        { id: 'about.intro', type: 'longText', label: 'Introduction', default: 'Outdoor and indoor pools, hot tubs and swim spas: designed and built, renovated when they tire, and cared for through the seasons.', maxLength: 400 },
        {
          id: 'about.body',
          type: 'longText',
          label: 'Text',
          maxLength: 2000,
          default:
            'A pool lasts for decades, so we would rather spend time at the start: on the survey, the drawings, the plant room nobody sees and the cover that keeps the heat in. The quotation says what each part is and why it is there.\n\nThe same people who build a pool can renew it and look after it, which is why we do all three. When the work is someone else’s to do — an electrician’s supply, a structural engineer’s calculation, the council’s decision — we say so plainly and work alongside them.',
        },
        { id: 'about.image', type: 'image', label: 'Photo', default: null, aspect: '4:5', help: 'Without one, the bundled demonstration photograph is shown.' },
        {
          id: 'about.principles',
          type: 'list',
          label: 'How we work',
          itemLabel: 'Principle',
          maxItems: 4,
          fields: [
            { id: 'title', type: 'text', label: 'Title', default: '', maxLength: 50, required: true },
            { id: 'body', type: 'longText', label: 'Text', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'Seen before it is priced', body: 'Every quotation follows a survey, an inspection or a visit. A form can start the conversation; it cannot see the garden.' },
            { title: 'Plant room first', body: 'Pump, filter, heating and treatment are designed together and explained, not hidden in a box.' },
            { title: 'Other trades named', body: 'Electrical work by a qualified electrician, structures with an engineer, permissions with the council — written into the quotation.' },
          ],
        },
      ],
    },
    {
      id: 'areas',
      label: 'Service areas page',
      description: 'The list of areas itself is in Settings → Service areas.',
      fields: [
        { id: 'areas.title', type: 'text', label: 'Title', default: 'Where we work', maxLength: 60, required: true },
        { id: 'areas.intro', type: 'longText', label: 'Introduction', default: 'If your town is not listed, ask anyway — we will tell you straight away whether we can help.', maxLength: 400 },
        { id: 'areas.image', type: 'image', label: 'Photo', default: null, aspect: '16:9', help: 'Without one, the bundled demonstration photograph is shown.' },
      ],
    },
    {
      id: 'contact',
      label: 'Contact page',
      description: 'Your phone number, email and address are in Settings → Business details.',
      fields: [
        { id: 'contact.intro', type: 'longText', label: 'Introduction', default: 'The quickest way to a quotation is the request form. For anything else, call or email.', maxLength: 300 },
        { id: 'contact.hours', type: 'text', label: 'When you answer', default: '', maxLength: 80, help: 'Optional, e.g. “Monday to Friday, 8 am to 5 pm”. Leave empty to hide it.' },
      ],
    },
    {
      id: 'faq',
      label: 'Questions and answers',
      fields: [
        { id: 'faq.title', type: 'text', label: 'Title', default: 'Questions', maxLength: 60 },
        {
          id: 'faq.items',
          type: 'list',
          label: 'Questions',
          itemLabel: 'Question',
          maxItems: 8,
          fields: [
            { id: 'question', type: 'text', label: 'Question', default: '', maxLength: 120, required: true },
            { id: 'answer', type: 'longText', label: 'Answer', default: '', maxLength: 600 },
          ],
          default: [
            { question: 'Is sending a request the same as booking?', answer: 'No. The form asks for a quotation. Nothing is booked or ordered until you have read the written quotation and accepted it.' },
            { question: 'Does a garden pool need planning permission?', answer: 'Often not, but it depends on the property and the plans: listed buildings, conservation areas, the Green Belt and pool buildings can all change the answer. We look at it with you early, and with the council where it is needed.' },
            { question: 'Who does the electrical work?', answer: 'A qualified electrician, who installs and certifies the supply for pool equipment, hot tubs and swim spas. We tell them what the equipment needs and plan our work around theirs.' },
            { question: 'When should an outdoor pool be opened and closed?', answer: 'Most outdoor pools here are opened in spring and closed in autumn, but it depends on the pool, its heating and its cover, and on how you use it. Tell us what you would like and we will suggest a plan.' },
            { question: 'Why do you need to visit before quoting?', answer: 'Gardens, pools and plant rooms are all different, and the things that change a price — access, levels, what is under the ground, the state of the equipment — can only be seen on site.' },
          ],
        },
      ],
    },
    {
      id: 'privacy',
      label: 'Privacy page',
      description: 'Check this text against how you actually handle requests before you publish.',
      fields: [
        {
          id: 'privacy.body',
          type: 'longText',
          label: 'Text',
          maxLength: 5000,
          default:
            'When you send a request through this website, we receive what you enter: your name, your email address and/or phone number, the area (and postcode, if you give it), your answers about the pool or spa and any description. We use them only to reply to you and to prepare a quotation.\n\nYour request is stored in this website’s own database, which only the owners of the business can open after signing in. It is never sold or used for advertising.\n\nThis website does not use advertising or tracking cookies, and the request form does not save what you type in your browser.\n\nWe keep requests for as long as we need them to reply, to quote and to keep basic business records, then delete them. To see, correct or delete what we hold about you, contact us using the details on the Contact page.',
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      fields: [
        { id: 'footer.note', type: 'text', label: 'Short line', default: 'Pools and spas, built, renewed and kept.', maxLength: 80 },
        { id: 'footer.legal', type: 'text', label: 'Legal line', default: '', maxLength: 160, help: 'Optional, e.g. your company name and registration number. Leave empty to hide it.' },
        { id: 'footer.instagram', type: 'link', label: 'Instagram address', default: '', allow: ['https'], help: 'Optional: https://www.instagram.com/…' },
        { id: 'footer.ownerLink', type: 'toggle', label: 'Show “Owner sign-in” in the footer', default: true },
      ],
    },
    {
      id: 'seo',
      label: 'Search engines',
      fields: [
        { id: 'seo.description', type: 'longText', label: 'Home page description', default: 'Outdoor and indoor pools, hot tubs and swim spas designed and installed; pool renovation and plant room upgrades; pool and hot tub care through the seasons.', maxLength: 300, help: 'What search results show under your name: one or two plain sentences.' },
      ],
    },
  ],
});

export default siteContent;

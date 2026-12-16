import type { ContactServiceId, Language, ServiceId } from './types';

export const copy = {
  ar: {
    nav: ['الرئيسية', 'عن يونيك', 'خدماتنا', 'أعمالنا'],
    start: 'خلّينا نبدأ',
    eyebrow: 'استوديو إبداعي. أفكار بلا حدود.',
    heroLines: ['علامتك تستحق', 'أن تكون', 'استثنائية.'],
    heroDescription:
      'نحوّل الأفكار إلى هويات وتجارب بصرية تترك أثرًا. نصمّم بشغف، ونبدع لنصنع الفرق.',
    heroCta: 'لنصنع شيئًا فريدًا',
    explore: 'اكتشف عالمنا',
    scroll: 'اسحب واكتشف',
    artLabel: 'رؤية مختلفة. أثر استثنائي.',
    artNote: 'خارج حدود المألوف',
    artTag: 'إبداع في كل بُعد',
    intro: 'التشابه سهل.',
    introAccent: 'نحن نختار الاختلاف.',
    introBody:
      'يونيك علامة إبداعية تؤمن بأن التميّز لا يُصنع بالتقليد. نبني لكل علامة تجارية حضورًا بصريًا يعكس شخصيتها الحقيقية، ونحوّل الأفكار إلى هويات وتجارب تبقى في الذاكرة.',
    about: 'هذه هي يونيك',
    aboutKicker: '01 / من نحن',
    aboutWords: ['شغف يقودنا', 'دقة في التفاصيل', 'فكر خارج القالب'],
    serviceKicker: '02 / ما نصنعه',
    serviceHeading: 'فكرتك تستحق',
    serviceAccent: 'أكثر من تصميم.',
    serviceBody:
      'من أول ملامح الهوية إلى آخر لقطة متحركة، نرسم لعلامتك عالمها الخاص.',
    discoverService: 'احكي لنا فكرتك',
    workKicker: '04 / شعارات تحمل بصمتنا',
    workHeading: 'لكل علامة،',
    workAccent: 'شخصيتها.',
    workBody: 'من المتاجر إلى العيادات، لكل مشروع حكاية بصرية. افتح بروفايل المشروع واكتشف الشعار بكل نسخه.',
    workNote: 'استعرض كل مشروع للتعرّف على الشعار ونسخه المختلفة.',
    all: 'الكل',
    viewProject: 'اكتشف المشروع',
    projectType: 'بروفايل المشروع',
    deliverables: 'تفاصيل التجربة',
    projectCta: 'نصنع لعلامتك عالمها الخاص؟',
    projectClose: 'إغلاق المشروع',
    processKicker: '05 / رحلتنا معك',
    processHeading: 'من أول فكرة،',
    processAccent: 'لآخر تفصيلة.',
    processDescription: 'رحلة إبداعية واضحة، نكون فيها شركاءك في كل خطوة.',
    process: [
      [
        'نسمع ونكتشف',
        'نقترب من علامتك، نفهم قصتها وجمهورها، ونكتشف ما يجعلها مختلفة.',
      ],
      [
        'نفكّر ونبتكر',
        'نرسم الاتجاه الإبداعي ونحوّل رؤيتك إلى أفكار لها شخصية ومعنى.',
      ],
      ['نصمّم ونتقن', 'نصنع كل تفصيلة بعناية، ونطوّرها معك حتى تشبه طموحك.'],
      [
        'نطلق ونترك أثرًا',
        'نسلّمك تجربة بصرية متكاملة، جاهزة لتخرج إلى العالم بثقة.',
      ],
    ],
    faqKicker: 'قبل ما نبدأ',
    faqHeading: 'في بالك سؤال؟',
    faqs: [
      [
        'كيف نبدأ مشروعًا مع يونيك؟',
        'ابدأ بإخبارنا عن فكرتك من خلال نموذج التواصل. نراجع احتياجك، ثم نحدد معك نطاق العمل والمخرجات والخطوات التالية قبل البدء.',
      ],
      [
        'هل يمكن طلب خدمة واحدة؟',
        'بالتأكيد. يمكنك البدء بهوية بصرية، أو تصاميم سوشيال ميديا، أو موشن جرافيك، كما يمكننا بناء تجربة متكاملة تجمع بينها.',
      ],
      [
        'كم تستغرق مدة تنفيذ المشروع؟',
        'تختلف المدة حسب حجم المشروع ومخرجاته. بعد فهم فكرتك، نتفق معك على جدول زمني واضح ومراحل للمراجعة والتسليم.',
      ],
      [
        'هل أحتاج إلى هوية جاهزة للبدء؟',
        'ليس بالضرورة. يمكننا بناء هويتك من الصفر، أو العمل ضمن هويتك الحالية وتطوير تطبيقاتها بما يحافظ على شخصيتها.',
      ],
    ],
    contactKicker: 'الفكرة الجاية تبدأ معك',
    contactHeading: 'جاهز تترك',
    contactAccent: 'بصمتك؟',
    contactBody:
      'عندك فكرة، مشروع جديد، أو علامة تستحق انطلاقة مختلفة؟ احكِ لنا. نحب البدايات الجديدة.',
    name: 'اسمك',
    namePlaceholder: 'نتشرّف بمعرفتك',
    email: 'البريد الإلكتروني',
    emailPlaceholder: 'you@company.com',
    company: 'اسم العلامة / الشركة',
    companyPlaceholder: 'اسم حكايتك القادمة',
    service: 'كيف نقدر نساعدك؟',
    message: 'احكِ لنا عن فكرتك',
    messagePlaceholder: 'عن مشروعك، طموحك، وما الذي تتخيّله…',
    submit: 'كمّل على واتساب',
    consent:
      'هنفتح واتساب برسالة جاهزة ببياناتك. اضغط «إرسال» هناك عشان توصلنا فكرتك.',
    whatsappIntro: 'مرحبًا يونيك، حابب أبدأ معاكم مشروع.',
    whatsappReady: 'رسالتك جاهزة. كمّل الإرسال من واتساب، ولو ما فتحش استخدم الرابط التالي.',
    openWhatsApp: 'افتح واتساب',
    footer: 'نخلق الاختلاف. ونصنع الأثر.',
    rights: 'جميع الحقوق محفوظة.',
    backTop: 'العودة للأعلى',
    openMenu: 'فتح القائمة',
    closeMenu: 'إغلاق القائمة',
    skip: 'انتقل إلى المحتوى',
  },
  en: {
    nav: ['Home', 'The studio', 'What we do', 'Our world'],
    start: 'Let’s talk',
    eyebrow: 'A creative studio. An unlimited imagination.',
    heroLines: ['Your brand.', 'Made', 'extraordinary.'],
    heroDescription:
      'We turn ideas into identities and visual experiences that leave a mark. Driven by passion. Designed to make a difference.',
    heroCta: 'Let’s make it unique',
    explore: 'Explore our world',
    scroll: 'Scroll to discover',
    artLabel: 'A different vision. An extraordinary impact.',
    artNote: 'Beyond the ordinary',
    artTag: 'Creativity in every dimension',
    intro: 'Blending in is easy.',
    introAccent: 'We choose to stand out.',
    introBody:
      'UNIQUE is a creative studio built on the belief that distinction never comes from imitation. We give brands a visual presence true to who they are, turning ideas into identities and experiences that stay with you.',
    about: 'This is UNIQUE',
    aboutKicker: '01 / The studio',
    aboutWords: ['Led by passion', 'Detail obsessed', 'Beyond the expected'],
    serviceKicker: '02 / What we do',
    serviceHeading: 'Your idea deserves',
    serviceAccent: 'more than design.',
    serviceBody:
      'From the first expression of an identity to the final frame in motion, we build your brand’s own world.',
    discoverService: 'Tell us your idea',
    workKicker: '04 / Our mark on brands',
    workHeading: 'Every brand.',
    workAccent: 'Its own character.',
    workBody:
      'From stores to clinics, every project has a visual story. Open a project profile to explore its logo and variations.',
    workNote:
      'Explore each project to see the logo artwork and its variations.',
    all: 'All brands',
    viewProject: 'Explore the project',
    projectType: 'Project profile',
    deliverables: 'Inside the experience',
    projectCta: 'Shall we build your brand’s world?',
    projectClose: 'Close project',
    processKicker: '05 / Our process',
    processHeading: 'From the first spark',
    processAccent: 'to the finest detail.',
    processDescription:
      'A clear creative journey. A true partnership at every step.',
    process: [
      [
        'Listen & discover',
        'We get to know your brand, its story, its audience, and the qualities that make it different.',
      ],
      [
        'Think & imagine',
        'We shape the creative direction and turn your vision into ideas with personality and purpose.',
      ],
      [
        'Design & refine',
        'We craft every detail with care, developing it with you until it matches your ambition.',
      ],
      [
        'Launch & leave a mark',
        'We deliver a complete visual experience, ready to meet the world with confidence.',
      ],
    ],
    faqKicker: 'Before we begin',
    faqHeading: 'A little curious?',
    faqs: [
      [
        'How do we start a project?',
        'Tell us about your idea through the contact form. We review your needs and agree on scope, deliverables, and next steps before starting.',
      ],
      [
        'Can I book a single service?',
        'Absolutely. Start with brand identity, social media design, or motion graphics, or let us create a connected visual experience across all three.',
      ],
      [
        'How long does a project take?',
        'Timelines depend on the scope and deliverables. Once we understand your idea, we agree on a clear schedule with review and delivery milestones.',
      ],
      [
        'Do I need an existing brand identity?',
        'Not at all. We can build your identity from the ground up, or work within your existing guidelines to develop new applications true to your brand.',
      ],
    ],
    contactKicker: 'The next great idea starts with you',
    contactHeading: 'Ready to leave',
    contactAccent: 'your mark?',
    contactBody:
      'An idea, a new venture, or a brand ready for a different beginning? Tell us about it. We love a fresh start.',
    name: 'Your name',
    namePlaceholder: 'Nice to meet you',
    email: 'Email address',
    emailPlaceholder: 'you@company.com',
    company: 'Brand / company',
    companyPlaceholder: 'Your next big story',
    service: 'What can we create for you?',
    message: 'Tell us about your idea',
    messagePlaceholder: 'Your project, your ambition, and what you imagine…',
    submit: 'Continue on WhatsApp',
    consent:
      'WhatsApp opens with your details in a prepared message. Press Send there to share your idea with us.',
    whatsappIntro: 'Hi UNIQUE, I’d like to start a project with you.',
    whatsappReady: 'Your message is ready. Finish sending it in WhatsApp. If it didn’t open, use the link below.',
    openWhatsApp: 'Open WhatsApp',
    footer: 'Creating difference. Leaving a mark.',
    rights: 'All rights reserved.',
    backTop: 'Back to top',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    skip: 'Skip to content',
  },
};

export const services: {
  id: ServiceId;
  en: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  tags: Record<Language, string[]>;
}[] = [
  {
    id: 'branding',
    en: 'BRAND IDENTITY',
    title: { ar: 'هوية لها شخصية.', en: 'Identity with character.' },
    description: {
      ar: 'أكثر من شعار. نبني عالمًا بصريًا متكاملًا يحكي قصتك، ويعبّر عن جوهر علامتك في كل ظهور.',
      en: 'More than a logo. A complete visual world that tells your story and expresses your essence at every touchpoint.',
    },
    tags: {
      ar: ['استراتيجية بصرية', 'شعارات', 'دليل الهوية'],
      en: ['Visual direction', 'Logo design', 'Brand guidelines'],
    },
  },
  {
    id: 'social',
    en: 'SOCIAL MEDIA DESIGN',
    title: { ar: 'حضور يلفت الأنظار.', en: 'A presence that connects.' },
    description: {
      ar: 'تصاميم تتخطّى التمرير. نصنع محتوى بصريًا يمنح علامتك صوتًا مميزًا، ويقرّبها من جمهورها.',
      en: 'Design that stops the scroll. We create a distinct visual voice that brings your brand closer to its audience.',
    },
    tags: {
      ar: ['تصاميم منصات', 'حملات إبداعية', 'قوالب محتوى'],
      en: ['Social design', 'Creative campaigns', 'Content templates'],
    },
  },
  {
    id: 'motion',
    en: 'MOTION GRAPHICS',
    title: { ar: 'أفكار تنبض بالحياة.', en: 'Ideas brought to life.' },
    description: {
      ar: 'نضيف بُعدًا جديدًا لحكايتك. نحرك الأفكار بإيقاع بصري مدروس، لنحوّل رسالتك إلى تجربة تُشاهد وتُتذكر.',
      en: 'A new dimension to your story. Thoughtful movement transforms your message into an experience to watch and remember.',
    },
    tags: {
      ar: ['تحريك شعارات', 'فيديوهات تعريفية', 'موشن سوشيال'],
      en: ['Logo animation', 'Explainer videos', 'Social motion'],
    },
  },
];

export const categoryLabels: Record<ServiceId, Record<Language, string>> = {
  branding: { ar: 'الهوية البصرية', en: 'Brand identity' },
  social: { ar: 'سوشيال ميديا', en: 'Social media' },
  motion: { ar: 'موشن جرافيك', en: 'Motion graphics' },
};

export const contactServiceIds = [
  'branding',
  'social',
  'motion',
  'web-development',
  'app-development',
  'systems-development',
  'accounting',
  'video-editing',
  'company-profile',
  'packaging',
  'print-design',
  'commerce-platforms',
  'content-writing',
] as const satisfies readonly ContactServiceId[];

export const contactServiceLabels: Record<ContactServiceId, Record<Language, string>> = {
  ...categoryLabels,
  'web-development': { ar: 'برمجة المواقع', en: 'Website development' },
  'app-development': { ar: 'برمجة التطبيقات', en: 'App development' },
  'systems-development': { ar: 'برمجة السيستم', en: 'System development' },
  accounting: { ar: 'خدمات المحاسبة', en: 'Accounting services' },
  'video-editing': { ar: 'المونتاج', en: 'Video editing' },
  'company-profile': { ar: 'بروفايل الشركات', en: 'Company profiles' },
  packaging: { ar: 'التعبئة والتغليف', en: 'Packaging design' },
  'print-design': { ar: 'تصميم المطبوعات', en: 'Print design' },
  'commerce-platforms': {
    ar: 'المتاجر والمواقع باستخدام سلة وشوبيفاي وغيرها',
    en: 'Stores & websites with Salla, Shopify & more',
  },
  'content-writing': { ar: 'كتابة المحتوى', en: 'Content writing' },
};

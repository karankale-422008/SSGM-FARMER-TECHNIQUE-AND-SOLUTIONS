export type Language = 'en' | 'mr';

export type CategoryId = 'all' | 'kit' | 'soil' | 'growth' | 'fruit' | 'protection';

export interface Product {
  id: string;
  slug: string;
  image: string;
  category: Exclude<CategoryId, 'all' | 'kit'>;
  inFourInOneKit?: boolean;
  isResidueFree?: boolean;
  packing: string;
  mrp: number;
  name: {
    en: string;
    mr: string;
  };
  subtitle: {
    en: string;
    mr: string;
  };
  applicationType: {
    en: string;
    mr: string;
  };
  dosage: {
    en: string;
    mr: string;
  };
  benefits: {
    en: string[];
    mr: string[];
  };
  specialNotes?: {
    en: string[];
    mr: string[];
  };
  crops: {
    en: string[];
    mr: string[];
  };
}

export const CATEGORIES: { id: CategoryId; label: { en: string; mr: string } }[] = [
  { id: 'all', label: { en: 'All Products (15)', mr: 'सर्व उत्पादने (१५)' } },
  { id: 'kit', label: { en: '4-in-1 Kit', mr: '४ इन १ किट' } },
  { id: 'soil', label: { en: 'Soil & pH Health', mr: 'माती व pH सुधारक' } },
  { id: 'growth', label: { en: 'Root & Growth', mr: 'मुळे व पीक वाढ' } },
  { id: 'fruit', label: { en: 'Fruit Size & Shine', mr: 'फळ फुगवण व चकाकी' } },
  { id: 'protection', label: { en: 'Crop Protection', mr: 'पीक संरक्षण' } },
];

export const PRODUCTS: Product[] = [
  {
    id: 'grow-xcel-df',
    slug: 'grow-xcel-df',
    image: '/products/grow-xcel-df.jpg',
    category: 'growth',
    inFourInOneKit: true,
    packing: '1 Ltr',
    mrp: 1250,
    name: {
      en: 'Grow Xcel DF',
      mr: 'ग्रो एक्सेल DF',
    },
    subtitle: {
      en: 'White Root & Overall Plant Growth Promoter',
      mr: 'पांढऱ्या मुळ्या व सर्वांगीण पीक विकासासाठी',
    },
    applicationType: {
      en: 'Drip / Soil Application',
      mr: 'ड्रिप / जमिनीतून वापर',
    },
    dosage: {
      en: 'Part of SSGM 4-in-1 Kit — apply via drip irrigation as recommended for crop stage.',
      mr: 'SSGM ४ इन १ किटचा भाग — पिकाच्या अवस्थेनुसार ड्रिपद्वारे वापरावे.',
    },
    benefits: {
      en: [
        'Helps significantly increase the number of active white feeder roots in plants.',
        'Makes essential macro and micro nutrients readily available to the plant.',
        'Promotes balanced, vigorous overall plant growth and canopy development.',
      ],
      mr: [
        'ग्रो एक्सेलच्या वापराने वनस्पतीत पांढऱ्या मुळ्यांची संख्या वाढण्यास मदत होते.',
        'वनस्पतीला आवश्यक पोषक द्रव्ये सहज उपलब्ध होतात.',
        'वनस्पतीचा सर्वांगीण विकास होण्यास मदत होते.',
      ],
    },
    crops: {
      en: ['Grapes', 'Pomegranate', 'Vegetables', 'All Horticulture & Field Crops'],
      mr: ['द्राक्षे', 'डाळिंब', 'भाजीपाला', 'सर्व फळबाग व पिके'],
    },
  },
  {
    id: 'geo-magic',
    slug: 'geo-magic',
    image: '/products/geo-magic.jpg',
    category: 'growth',
    inFourInOneKit: true,
    packing: '5 Ltr',
    mrp: 2130,
    name: {
      en: 'Geo Magic',
      mr: 'जिओ मॅजिक',
    },
    subtitle: {
      en: 'Balanced NPK Uptake & New Shoot Activator',
      mr: 'संतुलित NPK मात्रा व नवीन फुटव्यांसाठी',
    },
    applicationType: {
      en: 'Drip / Soil Application',
      mr: 'ड्रिप / जमिनीतून वापर',
    },
    dosage: {
      en: 'Part of SSGM 4-in-1 Kit — 5 L per acre via drip irrigation.',
      mr: 'SSGM ४ इन १ किटचा भाग — एकरी ५ लिटर ड्रिपद्वारे.',
    },
    benefits: {
      en: [
        'Helps the plant receive balanced NPK (Nitrogen, Phosphorus, Potassium) nutrition.',
        'Makes the plant stem and structure strong, healthy, and sturdy.',
        'Stimulates rapid emergence of new shoots and productive branches.',
        'Brings deep, lush green chlorophyll richness (kalokhi) to the foliage.',
      ],
      mr: [
        'जिओ मॅजिकमुळे झाडाला योग्य प्रमाणात एन पी के (NPK) ची मात्रा मिळण्यास मदत होते.',
        'त्यामुळे झाड सशक्त व सुदृढ बनते.',
        'नविन फुटवे निघण्यास मदत होते.',
        'वनस्पतीत काळोखी आणण्याचे काम करते.',
      ],
    },
    crops: {
      en: ['Grapes', 'Sugarcane', 'Banana', 'Vegetables', 'All Crops'],
      mr: ['द्राक्षे', 'ऊस', 'केळी', 'भाजीपाला', 'सर्व पिके'],
    },
  },
  {
    id: 'rebirth',
    slug: 'rebirth',
    image: '/products/rebirth.jpg',
    category: 'soil',
    inFourInOneKit: true,
    packing: '5 Ltr',
    mrp: 2485,
    name: {
      en: 'Rebirth',
      mr: 'रिबर्थ',
    },
    subtitle: {
      en: 'Panch-Amla Soil pH Balancer & Nutrient Decomposer',
      mr: 'पंच-आम्ल माती pH नियंत्रक व खत विघटक',
    },
    applicationType: {
      en: 'Drip Irrigation (Soil Only)',
      mr: 'फक्त ड्रिपद्वारे जमिनीसाठी',
    },
    dosage: {
      en: '5 Liters per acre mixed in 200 Liters of water via drip irrigation.',
      mr: '२०० लि. पाण्यात एकरी ५ लि. ड्रिपद्वारे द्यावे.',
    },
    benefits: {
      en: [
        'Brings soil pH to the ideal neutral level of 7, unlocking 100% nutrient absorption (above pH 7, plants absorb only 20–30%).',
        'Formulated with specialized Panch-Amla (5 organic acids) that are completely safe for beneficial soil bacteria.',
        'Rapidly decomposes existing chemical and organic fertilizers in soil for faster plant uptake.',
        'Accelerates white root growth, makes soil porous/fibrous, and creates ideal vapsa (air-moisture balance).',
        'Controls excess sodium and pH levels while suppressing harmful soil-borne fungi.',
        'Supports strong flower setting and uniform fruit swelling.',
      ],
      mr: [
        'जमिनीचा pH ७ वर आणण्याचे काम करते, ज्यामुळे झाड संपूर्ण अन्नद्रव्ये उचलते (pH ७ च्या पुढे असल्यास फक्त २०-३०% अन्नद्रव्ये उचलली जातात).',
        'विशिष्ट पंच-आम्लाच्या माध्यमातून बनवलेले असल्यामुळे जमिनीतील उपयुक्त बॅक्टेरियाला कोणताही त्रास होत नाही.',
        'जमिनीत सोडलेल्या रासायनिक व सेंद्रिय खतांचे जलदगतीने विघटन करून अन्नद्रव्य अपटेक करण्यास मदत करते.',
        'पांढऱ्या मुळ्यांची वाढ झपाट्याने होते, माती तंतुमय बनते आणि जमिनीचा वाफसा तयार होतो.',
        'pH व सोडियमचे प्रमाण नियंत्रित करून जमिनीतील बुरश्यांना कमी करते.',
        'फूल सेटिंग होऊन फळ फुगविण्यास मदत होते.',
      ],
    },
    crops: {
      en: ['All Crops — Grapes, Pomegranate, Sugarcane, Vegetables, Cotton'],
      mr: ['सर्व पिके — द्राक्षे, डाळिंब, ऊस, भाजीपाला, कापूस'],
    },
  },
  {
    id: 'sparkle-gold',
    slug: 'sparkle-gold',
    image: '/products/sparkle-gold.jpg',
    category: 'fruit',
    inFourInOneKit: true,
    packing: '5 Ltr',
    mrp: 2885,
    name: {
      en: 'Sparkle Gold',
      mr: 'स्पार्कल गोल्ड',
    },
    subtitle: {
      en: 'Bio-Potash for Fruit Size, Color & Shine',
      mr: 'पोटाश उपलब्धता, फळ आकार, रंग व चकाकीसाठी',
    },
    applicationType: {
      en: 'Drip / Soil Application',
      mr: 'ड्रिप / जमिनीतून वापर',
    },
    dosage: {
      en: 'Part of SSGM 4-in-1 Kit — apply via drip irrigation during fruit development stage.',
      mr: 'SSGM ४ इन १ किटचा भाग — फळ वाढीच्या अवस्थेत ड्रिपद्वारे द्यावे.',
    },
    benefits: {
      en: [
        'Makes natural, plant-available Potash readily accessible to the crop.',
        'Increases fruit size and delivers uniform color and attractive natural shine.',
        'Helps reduce harmful soil-borne fungi around the root zone.',
      ],
      mr: [
        'वनस्पतीला पोटाश उपलब्ध करून देण्याचे काम करते.',
        'फळाचा आकार वाढण्यास मदत होते तसेच एकसारखा रंग व चकाकी येण्यास मदत होते.',
        'जमिनीतील बुरश्यांना कमी करण्याचे काम करते.',
      ],
    },
    crops: {
      en: ['Grapes', 'Pomegranate', 'Tomato', 'Capsicum', 'Fruit Crops'],
      mr: ['द्राक्षे', 'डाळिंब', 'टोमॅटो', 'ढोबळी मिरची', 'फळपिके'],
    },
  },
  {
    id: 'relax',
    slug: 'relax',
    image: '/products/relax.jpg',
    category: 'fruit',
    packing: '1 Ltr',
    mrp: 2265,
    name: {
      en: 'Relax (Extra Shine)',
      mr: 'रिलॅक्स (एक्स्ट्रा शाईन)',
    },
    subtitle: {
      en: 'Sugar, Color, Luster & Berry Weight Booster',
      mr: 'फळांची शुगर, रंग, चकाकी व वजन वाढवणारे',
    },
    applicationType: {
      en: 'Foliar Spray & Drip Irrigation',
      mr: 'फवारणी व ड्रिपद्वारे वापर',
    },
    dosage: {
      en: 'Foliar Spray: 2 ml per liter of water. Drip: 1 L Relax + 500 g Runner powder in 200 L water per acre.',
      mr: 'फवारणीद्वारे: २ मिली प्रति लिटर पाणी. ड्रिपद्वारे: एकरी १ लिटर रिलॅक्स + ५०० ग्रॅम रनर पावडर २०० लिटर पाण्यात.',
    },
    benefits: {
      en: [
        'Increases sugar (Brix) levels in fruits for superior sweetness and market grade.',
        'Enhances fruit color, natural shine, and luster.',
        'Significantly increases berry/fruit weight and firmness while preventing water berry.',
      ],
      mr: [
        'रिलॅक्स हे फळांमधील शुगरचे प्रमाण वाढविण्यास मदत करते.',
        'फळांचा रंग, चकाकी व लस्टर वाढवते आणि वजन वाढवते.',
        'द्राक्षांचा कलर, साखर, मण्यांचा कडकपणा वाढवून वॉटर बेरी रोखण्यास उपयुक्त.',
      ],
    },
    specialNotes: {
      en: [
        'White Grape Varieties: Spray 15 days before harvesting.',
        'Black Grape Varieties: Spray at 90th, 100th, and 110th day before harvesting for uniform deep black color across the plot.',
      ],
      mr: [
        'सफेद द्राक्षांच्या व्हरायटीसाठी: हार्वेस्टिंगच्या १५ दिवसांपूर्वी फवारणी करावी.',
        'काळी द्राक्षांच्या व्हरायटीसाठी: हार्वेस्टिंगच्या अगोदर ९० व्या, १०० व्या आणि ११० व्या दिवशी फवारणी केल्यास संपूर्ण प्लॉट एकसारखा काळा होण्यास मदत होते.',
      ],
    },
    crops: {
      en: ['White & Black Grapes', 'Pomegranate', 'Strawberry', 'Tomato'],
      mr: ['सफेद व काळी द्राक्षे', 'डाळिंब', 'स्ट्रॉबेरी', 'टोमॅटो'],
    },
  },
  {
    id: 'answer-plus',
    slug: 'answer-plus',
    image: '/products/answer-plus.jpg',
    category: 'growth',
    packing: '1 Ltr',
    mrp: 1305,
    name: {
      en: 'Answer Plus',
      mr: 'अॅन्सर प्लस',
    },
    subtitle: {
      en: 'Hi-Tech Root & Micronutrient Uptake Enhancer',
      mr: 'सफेद मुळांची वाढ व सूक्ष्म अन्नद्रव्य पुरवठा',
    },
    applicationType: {
      en: 'Foliar Spray / Drip',
      mr: 'फवारणी व ड्रिपद्वारे',
    },
    dosage: {
      en: 'Foliar Spray: 1.5 to 2 ml per liter of water.',
      mr: 'फवारणीद्वारे: प्रति लिटर पाण्यात १.५ ते २ मिली.',
    },
    benefits: {
      en: [
        'Stimulates vigorous growth of white feeder roots in the soil.',
        'Enhances fruit swelling, sizing, and natural shine.',
        'Improves root architecture for steady nutrient supply across the entire plant.',
        'Helps transport soil micronutrients efficiently throughout the crop.',
      ],
      mr: [
        'जमिनीमध्ये सफेद मुळांची झपाट्याने वाढ करते.',
        'फळाची फुगवण व चकाकी वाढवते.',
        'मुळांची वाढ होऊन झाडाला अन्नद्रव्यांचा पुरवठा योग्य होतो.',
        'पिकात जोमदार वाढ होऊन जमिनीतील सूक्ष्म अन्नद्रव्ये संपूर्ण झाडात पोहचविण्यास मदत होते.',
      ],
    },
    crops: {
      en: ['Grapes', 'Pomegranate', 'Vegetables', 'Banana', 'All Crops'],
      mr: ['द्राक्षे', 'डाळिंब', 'भाजीपाला', 'केळी', 'सर्व पिके'],
    },
  },
  {
    id: 'berry-expert',
    slug: 'berry-expert',
    image: '/products/berry-expert.jpg',
    category: 'fruit',
    isResidueFree: true,
    packing: '1 Ltr',
    mrp: 3595,
    name: {
      en: 'Berry Expert',
      mr: 'बेरी एक्सपर्ट',
    },
    subtitle: {
      en: '100% Bio-Organic Residue-Free Berry Size & Bunch Protector',
      mr: '१००% बायो-ऑर्गॅनिक रेसिड्यु-फ्री मणी आकार व घड संरक्षण',
    },
    applicationType: {
      en: 'Foliar Spray & Bunch Dipping',
      mr: 'फवारणी व डिपींगद्वारे',
    },
    dosage: {
      en: 'Setting Spray: 0.5 ml/L | Second Dipping: 1 ml/L | General Spray: 1 ml/L of water.',
      mr: 'सेटिंग स्प्रे: ०.५ मि.ली./लिटर | दुसऱ्या डिपींगसाठी: १ मि.ली./लिटर | स्प्रेसाठी: १ मि.ली./लिटर पाणी.',
    },
    benefits: {
      en: [
        '100% bio-organic, Residue-Free formulation enriched with natural Brassinolide and Vitamins.',
        'Stops bunch rot and berry dropping (galkuj) effectively.',
        'Dramatically boosts natural disease resistance and increases berry size.',
      ],
      mr: [
        'संपूर्ण बायो-ऑर्गॅनिक नॅच्युरल ब्रासिनोलाईट व व्हिटॅमिन्सच्या मिश्रणाने बनविलेले ‘रेसिड्यु फ्री’ उत्पादन.',
        'घडाची गळकुज थांबते तसेच रोगप्रतिकारक क्षमता कमालीची वाढते.',
        'मण्यांचा आकार वाढतो आणि निर्यातक्षम गुणवत्ता मिळते.',
      ],
    },
    crops: {
      en: ['Export & Table Grapes', 'Pomegranate', 'Berries'],
      mr: ['निर्यातक्षम द्राक्षे', 'डाळिंब', 'फळपिके'],
    },
  },
  {
    id: 'anti-virus',
    slug: 'anti-virus',
    image: '/products/anti-virus.jpg',
    category: 'protection',
    packing: '1 Ltr',
    mrp: 2015,
    name: {
      en: 'Anti Virus',
      mr: 'अॅन्टी व्हायरस',
    },
    subtitle: {
      en: 'Botanical Extract & Wavding Oil Viral Shield',
      mr: 'वनस्पती अर्क व वावडींग तेलयुक्त व्हायरस नियंत्रक',
    },
    applicationType: {
      en: 'Foliar Spray',
      mr: 'फवारणीद्वारे वापर',
    },
    dosage: {
      en: 'Foliar Spray: 1.5 to 2 ml per liter of water.',
      mr: 'फवारणीद्वारे: प्रति लिटर पाण्यात १.५ ते २ मि.लि.',
    },
    benefits: {
      en: [
        'Formulated with botanical plant extracts and Wavding (Embelia ribes) oil as a natural catalyst.',
        'Triggers fresh vegetative flush and healthy flowering even under stress.',
        'Boosts plant immunity and helps effectively control viral infections.',
      ],
      mr: [
        'वनस्पती अर्क व वावडींग तेल वापरलेले उत्प्रेरक व जनुकीय साखळीचे उत्पादन.',
        'नविन पालवी व फुले लागण्यास सुरुवात होते.',
        'वनस्पतीमध्ये रोगप्रतिकारक क्षमता वाढते व व्हायरस कंट्रोल करण्यास मदत होते.',
      ],
    },
    crops: {
      en: ['Chilli', 'Tomato', 'Papaya', 'Capsicum', 'Cucurbits', 'Cotton'],
      mr: ['मिरची', 'टोमॅटो', 'पपई', 'ढोबळी मिरची', 'वेलवर्गीय पिके', 'कापूस'],
    },
  },
  {
    id: 'bhumilabh',
    slug: 'bhumilabh',
    image: '/products/bhumilabh.jpg',
    category: 'soil',
    packing: '5 Ltr',
    mrp: 2265,
    name: {
      en: 'Bhumilabh',
      mr: 'भुमीलाभ',
    },
    subtitle: {
      en: 'Protein-Rich Microbial Bio-Soil Conditioner',
      mr: 'प्रोटीनयुक्त जैविक भूसुधारक (जिवाणू संयोग)',
    },
    applicationType: {
      en: 'Drip Irrigation',
      mr: 'ड्रिपद्वारे वापर',
    },
    dosage: {
      en: '5 Liters per acre in 200 Liters of water via drip irrigation.',
      mr: 'ड्रिपद्वारे: एकरी ५ लिटर २०० लिटर पाण्यात.',
    },
    benefits: {
      en: [
        'Consortium of beneficial microbes: Trichoderma, Verticillium, PSB, and KSB for living, active soil.',
        'Protein-rich organic soil conditioner that loosens compacted soil and separates soil particles.',
        'Multiplies beneficial microbial population rapidly for superior nutrient uptake.',
        'Enriched with proteins and auxins for strong, healthy white root growth.',
      ],
      mr: [
        'ट्रायको, व्हर्टिसिलीयम, PSB, KSB या सर्व भूसुधारण करणाऱ्या जिवाणूंचा संयोग.',
        'प्रोटीनयुक्त जैविक भूसुधारक — जमीन भुसभुशीत करून मातीच्या कणांमध्ये विलगीकरण घडवते.',
        'जिवाणूंची प्रचंड प्रमाणात वाढ होऊन अन्नद्रव्य अपटेक व्यवस्थित होतो.',
        'प्रथिने व ऑक्झिन्स असल्यामुळे पांढऱ्या मुळांची वाढ व्यवस्थित होऊन त्यांना बळकटी मिळते.',
      ],
    },
    crops: {
      en: ['All Horticulture, Sugarcane, Vegetables & Field Crops'],
      mr: ['सर्व फळबाग, ऊस, भाजीपाला व शेती पिके'],
    },
  },
  {
    id: 'anta-df',
    slug: 'anta-df',
    image: '/products/anta-df.jpg',
    category: 'protection',
    packing: '1 Ltr',
    mrp: 1535,
    name: {
      en: 'Anta DF',
      mr: 'अॅन्टा DF',
    },
    subtitle: {
      en: 'Bio-Organic Systemic & Contact Fungicide',
      mr: 'आंतरप्रवाही व स्पर्शजन्य जैविक बुरशीनाशक',
    },
    applicationType: {
      en: 'Foliar Spray',
      mr: 'फवारणीद्वारे वापर',
    },
    dosage: {
      en: 'Foliar Spray: 1.5 to 2 ml per liter of water.',
      mr: 'फवारणीद्वारे: १.५ ते २ मि.लि. प्रति लिटर पाण्यात.',
    },
    benefits: {
      en: [
        'Bio-organic mixture that completely eradicates Powdery Mildew, Downy Mildew, and Blight (Karpa).',
        'Dual-action systemic and contact fungicide protection.',
        'Stops fungal spread and revives cells damaged by fungal infection.',
        'Oxygenates plant cells after spraying, turning foliage lush green and acting as a revitalizer.',
      ],
      mr: [
        'बायो-ऑर्गॅनिक मिश्रण — भुरी, डाऊनी आणि करपा यांचा समूळ नाश करते.',
        'आंतरप्रवाही आणि स्पर्शजन्य बुरशीनाशक म्हणून काम करते.',
        'बुरशीमुळे डॅमेज झालेल्या पेशी पुनर्जीवित होतात.',
        'फवारणीनंतर पेशींमध्ये ऑक्झीफिकेशन होऊन झाडे हिरवेगार होतात व संजीवक म्हणूनही काम करते.',
      ],
    },
    crops: {
      en: ['Grapes', 'Pomegranate', 'Tomato', 'Chilli', 'Onion', 'Vegetables'],
      mr: ['द्राक्षे', 'डाळिंब', 'टोमॅटो', 'मिरची', 'कांदा', 'भाजीपाला'],
    },
  },
  {
    id: 'divider',
    slug: 'divider',
    image: '/products/divider.jpg',
    category: 'fruit',
    packing: '1 Ltr',
    mrp: 2100,
    name: {
      en: 'Divider',
      mr: 'डिव्हाईडर',
    },
    subtitle: {
      en: 'Bunch Elongation, Berry Spacing & Flowering Catalyst',
      mr: 'द्राक्ष घड लांबी, पाकळ्यांमधील अंतर व फुलधारणा संजीवक',
    },
    applicationType: {
      en: 'Foliar Spray (First Dipping)',
      mr: 'फवारणीद्वारे (पहिली डिपींग)',
    },
    dosage: {
      en: 'First Dipping / Spray: 1.5 to 2 ml per liter of water.',
      mr: 'फवारणीद्वारे (पहिली डिपींग): प्रति लिटर पाण्यात १.५ ते २ मि.लि.',
    },
    benefits: {
      en: [
        'Synergistic revitalizer, hormone, and catalyst blend of essential vitamins and proteins.',
        'Promotes ideal spacing between grape bunch berries and optimal bunch elongation.',
        'Enhances flowering and fertilization at the cellular level (DNA to RNA conversion).',
      ],
      mr: [
        'संयुक्त संजीवक असून व्हिटॅमिन व प्रोटीनचे संतुलित मिश्रण आहे.',
        'द्राक्ष घडाच्या पाकळ्यांमधील अंतर व घडाच्या योग्य लांबीस मदत करते.',
        'फुलधारणा व गर्भधारणा (DNA चे रूपांतर RNA मध्ये) सुधारते.',
      ],
    },
    crops: {
      en: ['Grapes (First Dipping & Bunch Elongation Stage)'],
      mr: ['द्राक्षे (पहिली डिपींग व घड लांबीची अवस्था)'],
    },
  },
  {
    id: 'root-more',
    slug: 'root-more',
    image: '/products/root-more.jpg',
    category: 'soil',
    packing: '500 gm (Pouch)',
    mrp: 575,
    name: {
      en: 'Root More (Humic Acid)',
      mr: 'रूट मोअर (ह्युमिक अॅसिड)',
    },
    subtitle: {
      en: 'Concentrated Humic Acid for Rapid White Root Expansion',
      mr: 'पांढऱ्या मुळ्यांच्या वेगवान वाढीसाठी ह्युमिक अॅसिड',
    },
    applicationType: {
      en: 'Drip / Soil Drenching',
      mr: 'ड्रिप / जमिनीतून वापर',
    },
    dosage: {
      en: '500 gm per acre via drip irrigation or soil drenching.',
      mr: 'एकरी ५०० ग्रॅम ड्रिपद्वारे किंवा आळवणीद्वारे द्यावे.',
    },
    benefits: {
      en: [
        'Stimulates dense white root proliferation and strong root zone establishment.',
        'Improves soil structure, water retention, and cation exchange capacity (CEC).',
        'Enhances uptake of soil-bound phosphorus and micronutrients.',
      ],
      mr: [
        'जमिनीमध्ये पांढऱ्या मुळ्यांची दाट व मजबूत वाढ करते.',
        'मातीची पाणी धरून ठेवण्याची क्षमता व सुपीकता वाढवते.',
        'जमिनीतील स्फुरद व सूक्ष्म अन्नद्रव्यांचे शोषण सुधारते.',
      ],
    },
    crops: {
      en: ['Onion', 'Grapes', 'Pomegranate', 'Vegetables', 'All Crops'],
      mr: ['कांदा', 'द्राक्षे', 'डाळिंब', 'भाजीपाला', 'सर्व पिके'],
    },
  },
  {
    id: 'runner',
    slug: 'runner',
    image: '/products/runner.jpg',
    category: 'growth',
    packing: '500 gm',
    mrp: 1035,
    name: {
      en: 'Runner (Amino Acid)',
      mr: 'रनर (अमिनो अॅसिड)',
    },
    subtitle: {
      en: 'High-Purity Amino Acid Powder for Berry Weight & Vigorous Growth',
      mr: 'मण्यांचे वजन व जोमदार वाढीसाठी अमिनो अॅसिड पावडर',
    },
    applicationType: {
      en: 'Drip Irrigation / Foliar Spray',
      mr: 'ड्रिप व फवारणीद्वारे वापर',
    },
    dosage: {
      en: 'Drip: 500 gm per acre in 200 L water (ideal with 1 L Relax for grape berry weight).',
      mr: 'ड्रिपद्वारे: एकरी ५०० ग्रॅम २०० लिटर पाण्यात (द्राक्ष मण्यांच्या वजनासाठी १ लिटर रिलॅक्स सोबत उत्तम).',
    },
    benefits: {
      en: [
        'Provides ready-to-assimilate amino acids that boost protein synthesis and crop vigor.',
        'Works synergistically with Relax via drip to increase grape berry weight and prevent water berry.',
        'Helps crops recover rapidly from abiotic stress, heat, or transplant shock.',
      ],
      mr: [
        'पिकाला तात्काळ उपलब्ध होणारे अमिनो अॅसिड देऊन जोमदार वाढ घडवते.',
        'रिलॅक्स सोबत ड्रिपद्वारे वापरल्यास द्राक्षमण्यांचे वजन वाढते आणि वॉटर बेरीवर फायदा होतो.',
        'तापमान व ताणापासून पिकाचे संरक्षण करून लवकर सावरण्यास मदत करते.',
      ],
    },
    crops: {
      en: ['Grapes', 'Pomegranate', 'Tomato', 'Banana', 'All Crops'],
      mr: ['द्राक्षे', 'डाळिंब', 'टोमॅटो', 'केळी', 'सर्व पिके'],
    },
  },
  {
    id: 'power-crop',
    slug: 'power-crop',
    image: '/products/power-crop.jpg',
    category: 'growth',
    packing: '250 ml',
    mrp: 650,
    name: {
      en: 'Power Crop',
      mr: 'पॉवर क्रॉप (पॉवर पीक)',
    },
    subtitle: {
      en: 'Bio-Stimulant for Onion Bulb Sizing, Branching & Yield',
      mr: 'कांदा पोषण, नवीन फांद्या व भरघोस उत्पादनासाठी बायोस्टिम्युलंट',
    },
    applicationType: {
      en: 'Foliar Spray / Drip',
      mr: 'फवारणी व ड्रिपद्वारे वापर',
    },
    dosage: {
      en: 'Foliar Spray: 1.5 to 2 ml per liter of water.',
      mr: 'फवारणीद्वारे: प्रति लिटर पाण्यात १.५ ते २ मि.ली.',
    },
    benefits: {
      en: [
        'Specially formulated bio-stimulant for uniform onion bulb sizing, weight, and storage quality.',
        'Strengthens root development and enhances productive branching and flower setting.',
        'Improves chlorophyll density and overall yield across horticulture and vegetable crops.',
      ],
      mr: [
        'कांद्याचा आकार, वजन व टिकाऊपणा वाढविण्यासाठी विशेष बायोस्टिम्युलंट.',
        'मजबूत मूळ विकास, नवीन फांद्यांची वाढ आणि उत्तम फळधारणा घडवते.',
        'पानांची हिरवळ वाढवून भरघोस उत्पादन मिळवून देते.',
      ],
    },
    crops: {
      en: ['Onion', 'Garlic', 'Grapes', 'Vegetables', 'All Crops'],
      mr: ['कांदा', 'लसूण', 'द्राक्षे', 'भाजीपाला', 'सर्व पिके'],
    },
  },
  {
    id: 'krushi-kranti',
    slug: 'krushi-kranti',
    image: '/products/krushi-kranti.jpg',
    category: 'soil',
    packing: '2 Ltr',
    mrp: 705,
    name: {
      en: 'Krushi Kranti',
      mr: 'कृषी क्रांती',
    },
    subtitle: {
      en: 'Soil Application Booster for Root Strength & Fruit Setting',
      mr: 'मजबूत मुळे व उत्तम फळधारणेसाठी जमिनीतून वापरण्याचे उत्पादन',
    },
    applicationType: {
      en: 'Soil / Drip Application Only',
      mr: 'फक्त जमिनीतून / ड्रिपद्वारे वापर',
    },
    dosage: {
      en: '2 Liters per acre via drip irrigation or soil drenching.',
      mr: 'एकरी २ लिटर ड्रिपद्वारे किंवा जमिनीतून द्यावे.',
    },
    benefits: {
      en: [
        'Promotes robust root development and deeper soil anchoring.',
        'Enhances new vegetative branching and uniform flower-to-fruit setting.',
        'Improves soil microbial activity and fertilizer use efficiency.',
      ],
      mr: [
        'जमिनीमध्ये मजबूत मूळ विकास घडवून आणते.',
        'नवीन फांद्यांची वाढ आणि उत्तम फळधारणा होण्यास मदत करते.',
        'जमिनीतील जिवाणूंची कार्यक्षमता व खतांची उपलब्धता वाढवते.',
      ],
    },
    crops: {
      en: ['Grapes', 'Sugarcane', 'Onion', 'Pomegranate', 'Vegetables'],
      mr: ['द्राक्षे', 'ऊस', 'कांदा', 'डाळिंब', 'भाजीपाला'],
    },
  },
];

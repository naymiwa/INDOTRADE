/*
 * DEMO DATA — every business below is fictional.
 * Names, people, documents and figures were invented to demonstrate the
 * platform. No real certification or verification is implied: documents are
 * generated sample PDFs labelled "DEMO", and no record is ever "VERIFIED".
 */
import type { CategorySlug } from "../src/lib/catalog/categories";

export type SeedProduct = {
  name: string;
  category: CategorySlug;
  description: string;
  moq: number;
  moqUnit: string;
  price?: [number, number];
  priceUnit?: string;
  leadTimeDays: number;
  monthlyCapacity?: number;
  capacityUnit?: string;
  availability?: "AVAILABLE" | "LIMITED" | "MADE_TO_ORDER";
  attributes: Record<string, string>;
};

export type SeedDocument = {
  name: string;
  type:
    | "BUSINESS_LICENSE"
    | "TAX_REGISTRATION"
    | "EXPORT_REGISTRATION"
    | "HALAL"
    | "ORGANIC"
    | "FOOD_SAFETY"
    | "ISO"
    | "TIMBER_LEGALITY"
    | "PRODUCT_TEST";
  certification?: string;
  issuer?: string;
  /** REVIEWED = simulated completeness check, never "VERIFIED" in demo data. */
  reviewed?: boolean;
  visibility?: "PUBLIC" | "BUYERS" | "PRIVATE";
  expiresInMonths?: number;
};

export type SeedSupplier = {
  key: string;
  companyName: string;
  contactName: string;
  province: string;
  city: string;
  businessType: string;
  yearEstablished?: number;
  employeeRange?: string;
  categories: CategorySlug[];
  description: string;
  monthlyCapacity?: number;
  capacityUnit?: string;
  facilities?: string;
  customization?: string;
  declaredCertifications: string[];
  exportMarkets: string[];
  documents: SeedDocument[];
  products: SeedProduct[];
};

export const SUPPLIERS: SeedSupplier[] = [
  {
    key: "kelapa-sari",
    companyName: "Kelapa Sari Organik",
    contactName: "Rina Hartati",
    province: "Central Java",
    city: "Banyumas",
    businessType: "cooperative",
    yearEstablished: 2012,
    employeeRange: "51-200",
    categories: ["coconut-natural", "agriculture-food"],
    description:
      "Farmer cooperative producing coconut sugar and coconut nectar from smallholder tappers around Banyumas. Sugar is dried and sieved in a shared processing house and packed for private-label buyers.",
    monthlyCapacity: 40,
    capacityUnit: "ton",
    facilities: "Central drying and sieving house (600 m²), moisture analyser, packing room with heat sealers.",
    customization: "Private label packaging, custom mesh size, 25 kg bags or retail pouches.",
    declaredCertifications: ["organic", "halal", "haccp"],
    exportMarkets: ["JP", "NL", "US", "AU"],
    documents: [
      { name: "Business identification number (NIB)", type: "BUSINESS_LICENSE", issuer: "OSS RBA", reviewed: true, visibility: "PUBLIC" },
      { name: "Organic certificate — coconut sugar", type: "ORGANIC", certification: "organic", issuer: "Sample certification body", reviewed: true, visibility: "BUYERS", expiresInMonths: 14 },
      { name: "Halal certificate", type: "HALAL", certification: "halal", issuer: "Sample halal authority", visibility: "BUYERS", expiresInMonths: 30 },
    ],
    products: [
      {
        name: "Organic Granulated Coconut Sugar",
        category: "coconut-natural",
        description: "Free-flowing coconut sugar made from fresh coconut sap, slow-cooked and sieved. Caramel aroma, light to medium brown colour.",
        moq: 1, moqUnit: "ton", price: [2.4, 2.9], priceUnit: "kg", leadTimeDays: 21, monthlyCapacity: 30, capacityUnit: "ton",
        attributes: { form: "Granulated, mesh 18–20", grade: "Food grade", moisture: "≤ 2", packaging: "25 kg kraft bag with PE liner; private label pouches", shelfLife: "24 months" },
      },
      {
        name: "Coconut Nectar Syrup",
        category: "coconut-natural",
        description: "Thick syrup from coconut blossom sap with low processing. Suitable for food service and retail bottling.",
        moq: 500, moqUnit: "kg", price: [3.6, 4.2], priceUnit: "kg", leadTimeDays: 28, monthlyCapacity: 8, capacityUnit: "ton",
        attributes: { form: "Liquid syrup, Brix 72–75", packaging: "20 kg pail or 250 ml glass bottle", shelfLife: "18 months" },
      },
      {
        name: "Palm Sugar Blocks (Gula Jawa)",
        category: "agriculture-food",
        description: "Traditional cylinder-shaped coconut sugar blocks for Asian food manufacturers and ethnic retail.",
        moq: 1, moqUnit: "ton", price: [1.8, 2.2], priceUnit: "kg", leadTimeDays: 14, monthlyCapacity: 10, capacityUnit: "ton",
        attributes: { form: "Blocks 100–150 g", packaging: "10 kg carton", shelfLife: "12 months" },
      },
    ],
  },
  {
    key: "lereng-ijen",
    companyName: "Kopi Lereng Ijen",
    contactName: "Bagus Prasetyo",
    province: "East Java",
    city: "Bondowoso",
    businessType: "producer",
    yearEstablished: 2015,
    employeeRange: "11-50",
    categories: ["coffee-cocoa"],
    description:
      "Highland coffee producer working with 300 farmers on the slopes of the Ijen plateau. Operates a wet mill and a small dry mill for green coffee export preparation.",
    monthlyCapacity: 18,
    capacityUnit: "ton",
    facilities: "Wet mill, raised drying beds, hulling and grading line, cupping lab.",
    customization: "Micro-lots on request, sample roasting, GrainPro lining.",
    declaredCertifications: ["halal"],
    exportMarkets: ["KR", "TW", "DE"],
    documents: [
      { name: "Business identification number (NIB)", type: "BUSINESS_LICENSE", issuer: "OSS RBA", reviewed: true, visibility: "PUBLIC" },
      { name: "Green coffee quality report (sample)", type: "PRODUCT_TEST", issuer: "Sample cupping lab", visibility: "BUYERS" },
    ],
    products: [
      {
        name: "Java Ijen Arabica — Fully Washed Green Beans",
        category: "coffee-cocoa",
        description: "Clean, bright cup with citrus and brown-sugar notes. Hand-picked ripe cherries, fully washed, sun dried on raised beds.",
        moq: 1, moqUnit: "ton", price: [7.2, 8.6], priceUnit: "kg", leadTimeDays: 30, monthlyCapacity: 12, capacityUnit: "ton",
        attributes: { variety: "Typica, Lini S", process: "Fully washed", grade: "Grade 1", altitude: "1,300–1,600", moisture: "11–12.5", packaging: "60 kg jute bag with GrainPro" },
      },
      {
        name: "Java Robusta Natural Green Beans",
        category: "coffee-cocoa",
        description: "Heavy-bodied robusta with chocolate notes, ideal for espresso blends.",
        moq: 5, moqUnit: "ton", price: [4.1, 4.6], priceUnit: "kg", leadTimeDays: 21, monthlyCapacity: 6, capacityUnit: "ton",
        attributes: { variety: "BP 42, BP 358", process: "Natural", grade: "Grade 2", altitude: "600–900", moisture: "≤ 13", packaging: "60 kg jute bag" },
      },
    ],
  },
  {
    key: "gayo-highland",
    companyName: "Gayo Highland Coffee Collective",
    contactName: "Teuku Fadhil",
    province: "Aceh",
    city: "Takengon",
    businessType: "cooperative",
    yearEstablished: 2009,
    employeeRange: "201-500",
    categories: ["coffee-cocoa"],
    description:
      "Smallholder collective around Lake Laut Tawar processing Gayo arabica with the traditional wet-hulled (giling basah) method and experimental honey lots.",
    monthlyCapacity: 60,
    capacityUnit: "ton",
    facilities: "Collection centres in 4 villages, wet hulling unit, warehouse in Takengon.",
    customization: "Container-load consolidation, specialty micro-lots, Grade 1 triple-picked.",
    declaredCertifications: ["organic", "fairtrade"],
    exportMarkets: ["US", "DE", "JP", "AU"],
    documents: [
      { name: "Export registration", type: "EXPORT_REGISTRATION", issuer: "Sample trade office", visibility: "BUYERS" },
    ],
    products: [
      {
        name: "Gayo Arabica — Wet Hulled Grade 1",
        category: "coffee-cocoa",
        description: "Classic Sumatran profile: syrupy body, herbal and dark-chocolate notes, low acidity.",
        moq: 1, moqUnit: "containers", price: [6.8, 7.9], priceUnit: "kg", leadTimeDays: 45, monthlyCapacity: 50, capacityUnit: "ton",
        attributes: { variety: "Ateng, Tim Tim, Abyssinia", process: "Wet hulled", grade: "Grade 1, triple picked", altitude: "1,200–1,700", moisture: "12–13", packaging: "60 kg jute bag" },
      },
      {
        name: "Gayo Honey Process Micro-lot",
        category: "coffee-cocoa",
        description: "Small experimental lots with stone-fruit sweetness. Limited availability each harvest.",
        moq: 300, moqUnit: "kg", price: [11, 14], priceUnit: "kg", leadTimeDays: 30, monthlyCapacity: 2, capacityUnit: "ton", availability: "LIMITED",
        attributes: { variety: "Abyssinia", process: "Yellow honey", grade: "Specialty", altitude: "1,500–1,650", packaging: "30 kg vacuum boxes" },
      },
    ],
  },
  {
    key: "nyiur-manis",
    companyName: "Nyiur Manis Coconut Works",
    contactName: "Grace Lumenta",
    province: "North Sulawesi",
    city: "Minahasa",
    businessType: "manufacturer",
    yearEstablished: 2006,
    employeeRange: "201-500",
    categories: ["coconut-natural"],
    description:
      "Integrated coconut processor turning fresh Minahasa coconuts into desiccated coconut and cold-pressed virgin coconut oil.",
    monthlyCapacity: 250,
    capacityUnit: "ton",
    facilities: "Desiccating line, cold-press VCO unit, metal detector, in-house micro lab.",
    customization: "Fine/medium/flakes cuts, toasted variants, bulk or retail packing.",
    declaredCertifications: ["haccp", "halal", "iso22000"],
    exportMarkets: ["NL", "AE", "SA", "CN", "PL"],
    documents: [
      { name: "Business identification number (NIB)", type: "BUSINESS_LICENSE", issuer: "OSS RBA", reviewed: true, visibility: "PUBLIC" },
      { name: "HACCP certificate", type: "FOOD_SAFETY", certification: "haccp", issuer: "Sample certification body", reviewed: true, visibility: "BUYERS", expiresInMonths: 10 },
      { name: "Halal certificate", type: "HALAL", certification: "halal", issuer: "Sample halal authority", visibility: "PUBLIC", expiresInMonths: 26 },
    ],
    products: [
      {
        name: "Desiccated Coconut — Fine Grade",
        category: "coconut-natural",
        description: "Unsweetened desiccated coconut with high fat content, for bakery and confectionery.",
        moq: 5, moqUnit: "ton", price: [2.1, 2.5], priceUnit: "kg", leadTimeDays: 21, monthlyCapacity: 200, capacityUnit: "ton",
        attributes: { form: "Fine cut", grade: "High fat (≥ 60%)", moisture: "≤ 3", packaging: "25 kg multi-wall paper bag", shelfLife: "12 months" },
      },
      {
        name: "Cold-Pressed Virgin Coconut Oil",
        category: "coconut-natural",
        description: "Virgin coconut oil pressed from fresh kernels below 40 °C. Water-clear, mild coconut aroma.",
        moq: 1, moqUnit: "ton", price: [3.9, 4.6], priceUnit: "kg", leadTimeDays: 21, monthlyCapacity: 40, capacityUnit: "ton",
        attributes: { form: "Liquid oil", grade: "Virgin, FFA ≤ 0.2%", packaging: "190 kg drum, 20 L jerrycan, retail bottles", shelfLife: "24 months" },
      },
    ],
  },
  {
    key: "jepara-teak",
    companyName: "Jepara Teak Atelier",
    contactName: "Ahmad Syafii",
    province: "Central Java",
    city: "Jepara",
    businessType: "manufacturer",
    yearEstablished: 1998,
    employeeRange: "51-200",
    categories: ["furniture-home"],
    description:
      "Second-generation furniture workshop specialising in solid teak dining and outdoor furniture, combining hand carving with CNC joinery.",
    monthlyCapacity: 3,
    capacityUnit: "containers",
    facilities: "Kiln dryers, CNC router, finishing booth, 2,500 m² assembly hall.",
    customization: "Custom dimensions, finishes and knock-down designs from buyer drawings.",
    declaredCertifications: ["svlk"],
    exportMarkets: ["FR", "AU", "US", "GB"],
    documents: [
      { name: "Business identification number (NIB)", type: "BUSINESS_LICENSE", issuer: "OSS RBA", visibility: "PUBLIC" },
      { name: "Timber legality certificate", type: "TIMBER_LEGALITY", certification: "svlk", issuer: "Sample verification body", visibility: "BUYERS", expiresInMonths: 8 },
    ],
    products: [
      {
        name: "Solid Teak Dining Table 200 cm",
        category: "furniture-home",
        description: "Rectangular dining table in A-grade plantation teak with mortise-and-tenon joints.",
        moq: 20, moqUnit: "pcs", price: [420, 560], priceUnit: "pcs", leadTimeDays: 60, monthlyCapacity: 120, capacityUnit: "pcs",
        attributes: { material: "Plantation teak, A grade", finish: "Natural oil or water-based lacquer", dimensions: "200 × 100 × 76", assembly: "Knock-down legs", packaging: "Carton with foam corners" },
      },
      {
        name: "Teak Outdoor Garden Bench",
        category: "furniture-home",
        description: "Three-seater slatted garden bench, weather-resistant, sanded to a smooth finish.",
        moq: 40, moqUnit: "pcs", price: [150, 210], priceUnit: "pcs", leadTimeDays: 45, monthlyCapacity: 300, capacityUnit: "pcs",
        attributes: { material: "Plantation teak", finish: "Sanded, unfinished", dimensions: "150 × 60 × 90", assembly: "Fully assembled" },
      },
    ],
  },
  {
    key: "rattan-cirebon",
    companyName: "Rattan Cirebon Living",
    contactName: "Dewi Kartika",
    province: "West Java",
    city: "Cirebon",
    businessType: "manufacturer",
    yearEstablished: 2004,
    employeeRange: "51-200",
    categories: ["furniture-home"],
    description: "Rattan and natural-fibre furniture maker supplying home-living brands with chairs, lighting and storage.",
    monthlyCapacity: 4,
    capacityUnit: "containers",
    facilities: "Steam bending, weaving hall with 120 artisans, spray finishing.",
    customization: "Buyer designs and colours, mixed-container loading.",
    declaredCertifications: [],
    exportMarkets: ["JP", "BE", "DE", "US"],
    documents: [],
    products: [
      {
        name: "Woven Rattan Lounge Chair",
        category: "furniture-home",
        description: "Hand-woven natural rattan lounge chair with a powder-coated frame option.",
        moq: 30, moqUnit: "pcs", price: [85, 120], priceUnit: "pcs", leadTimeDays: 45, monthlyCapacity: 400, capacityUnit: "pcs",
        attributes: { material: "Natural rattan core and peel", finish: "Clear matte coating", dimensions: "75 × 80 × 78", assembly: "Fully assembled" },
      },
      {
        name: "Seagrass Storage Baskets (Set of 3)",
        category: "furniture-home",
        description: "Nested storage baskets with handles, suitable for retail home collections.",
        moq: 200, moqUnit: "sets", price: [9, 14], priceUnit: "sets", leadTimeDays: 30, monthlyCapacity: 3000, capacityUnit: "sets",
        attributes: { material: "Seagrass with rattan rim", dimensions: "Ø 30 / 35 / 40", packaging: "Nested, polybag per set" },
      },
    ],
  },
  {
    key: "bali-handloom",
    companyName: "Bali Hand-Loom Textiles",
    contactName: "Ni Kadek Ayu",
    province: "Bali",
    city: "Gianyar",
    businessType: "sme",
    yearEstablished: 2011,
    employeeRange: "11-50",
    categories: ["textile-apparel"],
    description: "Workshop of hand-loom weavers producing endek and ikat fabrics with natural and synthetic dyes.",
    monthlyCapacity: 1500,
    capacityUnit: "m",
    facilities: "38 hand looms, dye house with natural dye garden.",
    customization: "Custom motifs and colourways, fabric or finished scarves.",
    declaredCertifications: [],
    exportMarkets: ["AU", "JP", "US"],
    documents: [{ name: "Business identification number (NIB)", type: "BUSINESS_LICENSE", issuer: "OSS RBA", visibility: "PUBLIC" }],
    products: [
      {
        name: "Hand-Woven Endek Fabric",
        category: "textile-apparel",
        description: "Weft-ikat cotton fabric woven on traditional looms; each roll has slight artisanal variation.",
        moq: 100, moqUnit: "m", price: [14, 22], priceUnit: "m", leadTimeDays: 40, monthlyCapacity: 1200, capacityUnit: "m",
        attributes: { fabric: "100% cotton", gsm: "160–180", technique: "Weft ikat, hand loom", packaging: "Rolls of 20 m" },
      },
      {
        name: "Natural-Dye Ikat Scarf",
        category: "textile-apparel",
        description: "Lightweight scarf dyed with indigo and mahogany bark, fringed ends.",
        moq: 100, moqUnit: "pcs", price: [11, 16], priceUnit: "pcs", leadTimeDays: 35, monthlyCapacity: 600, capacityUnit: "pcs", availability: "MADE_TO_ORDER",
        attributes: { fabric: "Cotton–rayon blend", technique: "Natural dye, hand loom", sizeRange: "180 × 60 cm" },
      },
    ],
  },
  {
    key: "pekalongan-batik",
    companyName: "Pekalongan Batik Workshop",
    contactName: "Siti Maesaroh",
    province: "Central Java",
    city: "Pekalongan",
    businessType: "sme",
    yearEstablished: 2002,
    employeeRange: "51-200",
    categories: ["textile-apparel"],
    description: "Batik cap (stamped) and tulis (hand-drawn) workshop producing fabrics and ready-made shirts for fashion brands.",
    monthlyCapacity: 8000,
    capacityUnit: "m",
    facilities: "Copper stamp library (400+ motifs), wax and dye rooms, sewing line with 40 machines.",
    customization: "Custom motifs, colours and garment patterns.",
    declaredCertifications: ["oekotex"],
    exportMarkets: ["MY", "SG", "NL"],
    documents: [{ name: "Business identification number (NIB)", type: "BUSINESS_LICENSE", issuer: "OSS RBA", visibility: "PUBLIC" }],
    products: [
      {
        name: "Batik Cap Cotton Fabric",
        category: "textile-apparel",
        description: "Stamped batik on primissima cotton, colourfast dyes, wide motif library.",
        moq: 300, moqUnit: "m", price: [5.5, 8], priceUnit: "m", leadTimeDays: 30, monthlyCapacity: 6000, capacityUnit: "m",
        attributes: { fabric: "Primissima cotton", gsm: "110", technique: "Batik cap (copper stamp)", packaging: "Folded 2 m pieces" },
      },
      {
        name: "Men's Batik Shirt — Short Sleeve",
        category: "textile-apparel",
        description: "Regular-fit batik shirt with lined back panel and coconut-shell buttons.",
        moq: 200, moqUnit: "pcs", price: [9, 13], priceUnit: "pcs", leadTimeDays: 45, monthlyCapacity: 3000, capacityUnit: "pcs",
        attributes: { fabric: "Cotton batik cap", technique: "Batik cap", sizeRange: "S–XXL", packaging: "Polybag, 50 pcs per carton" },
      },
    ],
  },
  {
    key: "bandung-apparel",
    companyName: "Bandung Apparel Manufacturing",
    contactName: "Yudi Hermawan",
    province: "West Java",
    city: "Bandung",
    businessType: "manufacturer",
    yearEstablished: 2010,
    employeeRange: "201-500",
    categories: ["textile-apparel"],
    description: "Cut-make-trim garment factory producing knitwear basics for private-label brands.",
    monthlyCapacity: 60000,
    capacityUnit: "pcs",
    facilities: "Cutting room, 8 sewing lines, screen printing and embroidery.",
    customization: "OEM/ODM, private labels, custom prints and embroidery.",
    declaredCertifications: ["oekotex", "iso9001"],
    exportMarkets: ["US", "AU", "KR", "JP"],
    documents: [
      { name: "Business identification number (NIB)", type: "BUSINESS_LICENSE", issuer: "OSS RBA", reviewed: true, visibility: "PUBLIC" },
      { name: "ISO 9001 certificate", type: "ISO", certification: "iso9001", issuer: "Sample registrar", visibility: "BUYERS", expiresInMonths: 18 },
    ],
    products: [
      {
        name: "Heavyweight Cotton T-Shirt (OEM)",
        category: "textile-apparel",
        description: "Boxy-fit heavyweight tee in combed cotton, ready for screen printing.",
        moq: 500, moqUnit: "pcs", price: [3.2, 4.4], priceUnit: "pcs", leadTimeDays: 35, monthlyCapacity: 40000, capacityUnit: "pcs",
        attributes: { fabric: "100% combed cotton 24s", gsm: "220", technique: "Knit, cut & sew", sizeRange: "XS–3XL", packaging: "Individually polybagged" },
      },
      {
        name: "Fleece Pullover Hoodie (OEM)",
        category: "textile-apparel",
        description: "Brushed fleece hoodie with double-layer hood and kangaroo pocket.",
        moq: 300, moqUnit: "pcs", price: [8.5, 11], priceUnit: "pcs", leadTimeDays: 40, monthlyCapacity: 12000, capacityUnit: "pcs",
        attributes: { fabric: "Cotton–poly fleece", gsm: "320", sizeRange: "S–XXL", packaging: "Polybag, 24 pcs per carton" },
      },
    ],
  },
  {
    key: "garut-leather",
    companyName: "Garut Leather Craft",
    contactName: "Asep Saepulloh",
    province: "West Java",
    city: "Garut",
    businessType: "sme",
    yearEstablished: 2008,
    employeeRange: "11-50",
    categories: ["footwear-leather"],
    description: "Leather goods workshop using locally tanned sheep and goat leather for jackets and small goods.",
    monthlyCapacity: 2500,
    capacityUnit: "pcs",
    facilities: "Cutting tables, 25 sewing machines, edge-painting station.",
    customization: "Embossed logos, custom colours, private label.",
    declaredCertifications: [],
    exportMarkets: ["MY", "JP"],
    documents: [],
    products: [
      {
        name: "Sheepskin Leather Biker Jacket",
        category: "footwear-leather",
        description: "Lambskin biker jacket with YKK zips and quilted lining.",
        moq: 50, moqUnit: "pcs", price: [68, 95], priceUnit: "pcs", leadTimeDays: 45, monthlyCapacity: 400, capacityUnit: "pcs",
        attributes: { material: "Sheep nappa 0.7 mm", technique: "Hand cut, machine stitched", sizeRange: "S–XXL" },
      },
      {
        name: "Full-Grain Leather Bifold Wallet",
        category: "footwear-leather",
        description: "Slim bifold wallet with 6 card slots, burnished edges.",
        moq: 200, moqUnit: "pcs", price: [6, 9], priceUnit: "pcs", leadTimeDays: 30, monthlyCapacity: 2000, capacityUnit: "pcs",
        attributes: { material: "Full-grain cow leather", technique: "Edge painted" },
      },
    ],
  },
  {
    key: "sidoarjo-footwear",
    companyName: "Sidoarjo Footwear Industries",
    contactName: "Hendra Wijaya",
    province: "East Java",
    city: "Sidoarjo",
    businessType: "manufacturer",
    yearEstablished: 2001,
    employeeRange: "500+",
    categories: ["footwear-leather"],
    description: "Footwear manufacturer producing cemented and Goodyear-welted shoes and sandals for OEM customers.",
    monthlyCapacity: 40000,
    capacityUnit: "pairs",
    facilities: "Lasting and cementing lines, Goodyear welting machine, QC lab.",
    customization: "OEM lasts, custom soles and branding.",
    declaredCertifications: ["iso9001"],
    exportMarkets: ["US", "DE", "JP", "KR"],
    documents: [{ name: "Business identification number (NIB)", type: "BUSINESS_LICENSE", issuer: "OSS RBA", reviewed: true, visibility: "PUBLIC" }],
    products: [
      {
        name: "Men's Leather Derby Shoes",
        category: "footwear-leather",
        description: "Goodyear-welted derby in full-grain calf leather with rubber sole.",
        moq: 300, moqUnit: "pairs", price: [28, 38], priceUnit: "pairs", leadTimeDays: 60, monthlyCapacity: 8000, capacityUnit: "pairs",
        attributes: { material: "Full-grain calf leather", sole: "Rubber, Goodyear welted", sizeRange: "EU 39–46", technique: "Goodyear welt" },
      },
      {
        name: "Leather Slide Sandals",
        category: "footwear-leather",
        description: "Unisex slide sandal with contoured footbed.",
        moq: 500, moqUnit: "pairs", price: [7, 10], priceUnit: "pairs", leadTimeDays: 40, monthlyCapacity: 15000, capacityUnit: "pairs",
        attributes: { material: "Cow leather upper", sole: "EVA with rubber outsole", sizeRange: "EU 36–45" },
      },
    ],
  },
  {
    key: "spice-islands",
    companyName: "Banda Spice Traders",
    contactName: "Maria Latuheru",
    province: "Maluku",
    city: "Ambon",
    businessType: "trading",
    yearEstablished: 2013,
    employeeRange: "11-50",
    categories: ["agriculture-food"],
    description: "Spice trading house sourcing nutmeg, mace and cloves from smallholders in the Banda and Lease islands.",
    monthlyCapacity: 25,
    capacityUnit: "ton",
    facilities: "Sorting and drying warehouse, aflatoxin sampling with partner lab.",
    customization: "Whole or broken grades, mixed-spice containers.",
    declaredCertifications: [],
    exportMarkets: ["NL", "IN", "AE", "VN"],
    documents: [{ name: "Spice lab analysis (sample)", type: "PRODUCT_TEST", issuer: "Sample food lab", visibility: "BUYERS" }],
    products: [
      {
        name: "Banda Nutmeg — Whole ABCD",
        category: "agriculture-food",
        description: "Sun-dried whole nutmeg sorted by size, low broken ratio.",
        moq: 1, moqUnit: "ton", price: [9, 12], priceUnit: "kg", leadTimeDays: 30, monthlyCapacity: 10, capacityUnit: "ton",
        attributes: { variety: "Myristica fragrans", grade: "ABCD", moisture: "≤ 10", packaging: "25 kg jute bag" },
      },
      {
        name: "Dried Cloves — Lal Pari Grade",
        category: "agriculture-food",
        description: "Hand-picked clove buds, uniform reddish-brown colour, high oil content.",
        moq: 1, moqUnit: "ton", price: [8, 10.5], priceUnit: "kg", leadTimeDays: 30, monthlyCapacity: 12, capacityUnit: "ton",
        attributes: { grade: "Lal Pari", moisture: "≤ 12", packaging: "50 kg PP bag" },
      },
    ],
  },
  {
    key: "lampung-agro",
    companyName: "Lampung Agro Prima",
    contactName: "Rudi Santoso",
    province: "Lampung",
    city: "Bandar Lampung",
    businessType: "exporter",
    yearEstablished: 2007,
    employeeRange: "51-200",
    categories: ["agriculture-food", "coffee-cocoa"],
    description: "Agricultural exporter handling black pepper, tapioca starch and Lampung robusta.",
    monthlyCapacity: 300,
    capacityUnit: "ton",
    facilities: "Pepper cleaning and steam-sterilising line, warehouse near Panjang port.",
    customization: "Steam sterilised, custom mesh, ASTA cleaning.",
    declaredCertifications: ["halal", "haccp"],
    exportMarkets: ["US", "VN", "EG", "DE"],
    documents: [
      { name: "Business identification number (NIB)", type: "BUSINESS_LICENSE", issuer: "OSS RBA", reviewed: true, visibility: "PUBLIC" },
      { name: "Export registration", type: "EXPORT_REGISTRATION", issuer: "Sample trade office", reviewed: true, visibility: "BUYERS" },
      { name: "HACCP certificate", type: "FOOD_SAFETY", certification: "haccp", issuer: "Sample certification body", visibility: "PRIVATE", expiresInMonths: 6 },
    ],
    products: [
      {
        name: "Lampung Black Pepper ASTA",
        category: "agriculture-food",
        description: "Machine-cleaned black pepper meeting ASTA cleanliness specifications, steam sterilised on request.",
        moq: 1, moqUnit: "containers", price: [5.8, 6.9], priceUnit: "kg", leadTimeDays: 30, monthlyCapacity: 150, capacityUnit: "ton",
        attributes: { grade: "ASTA, 550 g/l", moisture: "≤ 12", packaging: "25 kg PP bag" },
      },
      {
        name: "Tapioca Starch — Food Grade",
        category: "agriculture-food",
        description: "Native cassava starch with high whiteness for food manufacturing.",
        moq: 1, moqUnit: "containers", price: [0.52, 0.62], priceUnit: "kg", leadTimeDays: 21, monthlyCapacity: 500, capacityUnit: "ton",
        attributes: { grade: "Food grade, whiteness ≥ 92%", moisture: "≤ 13", packaging: "50 kg PP bag", shelfLife: "24 months" },
      },
    ],
  },
  {
    key: "toraja-highlands",
    companyName: "Toraja Highlands Cocoa & Coffee",
    contactName: "Yohanis Tandi",
    province: "South Sulawesi",
    city: "Tana Toraja",
    businessType: "producer",
    yearEstablished: 2016,
    employeeRange: "11-50",
    categories: ["coffee-cocoa"],
    description: "Producer group processing Toraja arabica and fermented cocoa beans with box fermentation.",
    monthlyCapacity: 15,
    capacityUnit: "ton",
    facilities: "Cocoa fermentation boxes, solar dryers, hulling machine.",
    customization: "Fermentation profiles on request, sample shipments.",
    declaredCertifications: ["rainforest"],
    exportMarkets: ["JP", "BE"],
    documents: [],
    products: [
      {
        name: "Toraja Arabica — Semi-Washed",
        category: "coffee-cocoa",
        description: "Balanced cup with spice and dark-fruit notes from the Sesean highlands.",
        moq: 600, moqUnit: "kg", price: [8, 9.5], priceUnit: "kg", leadTimeDays: 30, monthlyCapacity: 6, capacityUnit: "ton",
        attributes: { variety: "S795, Typica", process: "Semi-washed", grade: "Grade 1", altitude: "1,400–1,800", packaging: "60 kg jute bag" },
      },
      {
        name: "Fermented Cocoa Beans",
        category: "coffee-cocoa",
        description: "Box-fermented and sun-dried cocoa beans for craft chocolate makers.",
        moq: 1, moqUnit: "ton", price: [7.5, 9], priceUnit: "kg", leadTimeDays: 35, monthlyCapacity: 8, capacityUnit: "ton",
        attributes: { variety: "Trinitario hybrids", process: "5–6 day box fermentation", grade: "Bean count ≤ 100/100 g", moisture: "≤ 7.5", packaging: "62.5 kg jute bag" },
      },
    ],
  },
  {
    key: "lombok-seaweed",
    companyName: "Lombok Seaweed Collective",
    contactName: "Lalu Ahmad Zaini",
    province: "West Nusa Tenggara",
    city: "Central Lombok",
    businessType: "cooperative",
    yearEstablished: 2014,
    employeeRange: "51-200",
    categories: ["agriculture-food"],
    description: "Seaweed farmers' cooperative supplying dried Eucheuma cottonii and spinosum for carrageenan processors.",
    monthlyCapacity: 80,
    capacityUnit: "ton",
    facilities: "Drying platforms, baling press, warehouse in Mataram.",
    customization: "Pressed bales, clean anhydrous weed (CAW) grading.",
    declaredCertifications: [],
    exportMarkets: ["CN", "PH", "KR"],
    documents: [{ name: "Business identification number (NIB)", type: "BUSINESS_LICENSE", issuer: "OSS RBA", visibility: "PUBLIC" }],
    products: [
      {
        name: "Dried Seaweed Eucheuma Cottonii",
        category: "agriculture-food",
        description: "Sun-dried cottonii seaweed, cleaned and pressed into bales for carrageenan extraction.",
        moq: 10, moqUnit: "ton", price: [1.1, 1.5], priceUnit: "kg", leadTimeDays: 21, monthlyCapacity: 60, capacityUnit: "ton",
        attributes: { variety: "Kappaphycus alvarezii", grade: "CAW ≥ 30%", moisture: "≤ 35", packaging: "Pressed bales 100 kg" },
      },
    ],
  },
  {
    key: "borneo-fibers",
    companyName: "Borneo Natural Fibers",
    contactName: "Fransiskus Ding",
    province: "East Kalimantan",
    city: "Samarinda",
    businessType: "trading",
    yearEstablished: 2017,
    employeeRange: "11-50",
    categories: ["other-products", "furniture-home"],
    description: "Supplier of semi-processed rattan cane and natural fibres from community forests along the Mahakam river.",
    monthlyCapacity: 40,
    capacityUnit: "ton",
    facilities: "Sulphur-free washing, drying yard, splitting machines.",
    customization: "Cut-to-length, core diameters 2–12 mm.",
    declaredCertifications: [],
    exportMarkets: [],
    documents: [],
    products: [
      {
        name: "Semi-Processed Rattan Core",
        category: "other-products",
        description: "Polished rattan core for furniture and basket weaving, sorted by diameter.",
        moq: 1, moqUnit: "ton", price: [2.6, 3.4], priceUnit: "kg", leadTimeDays: 30, monthlyCapacity: 25, capacityUnit: "ton",
        attributes: { material: "Calamus spp. rattan", dimensions: "Ø 2–12 mm, lengths 2–4 m", packaging: "Bundles 25 kg" },
      },
    ],
  },
  {
    key: "surabaya-metal",
    companyName: "Surabaya Metalworks",
    contactName: "Kevin Tanoto",
    province: "East Java",
    city: "Surabaya",
    businessType: "manufacturer",
    yearEstablished: 1995,
    employeeRange: "201-500",
    categories: ["industrial-manufacturing"],
    description: "Precision casting and machining plant producing stainless-steel fittings and aluminium components.",
    monthlyCapacity: 120,
    capacityUnit: "ton",
    facilities: "Investment casting foundry, 24 CNC machining centres, CMM inspection.",
    customization: "Build-to-print from drawings, PPAP documentation on request.",
    declaredCertifications: ["iso9001", "sni"],
    exportMarkets: ["JP", "TH", "AU", "US"],
    documents: [
      { name: "Business identification number (NIB)", type: "BUSINESS_LICENSE", issuer: "OSS RBA", reviewed: true, visibility: "PUBLIC" },
      { name: "ISO 9001 certificate", type: "ISO", certification: "iso9001", issuer: "Sample registrar", reviewed: true, visibility: "BUYERS", expiresInMonths: 20 },
    ],
    products: [
      {
        name: "Stainless Steel Pipe Fittings (316)",
        category: "industrial-manufacturing",
        description: "Investment-cast threaded fittings: elbows, tees, couplings and caps.",
        moq: 1000, moqUnit: "pcs", price: [1.2, 6.5], priceUnit: "pcs", leadTimeDays: 45, monthlyCapacity: 80000, capacityUnit: "pcs",
        attributes: { material: "AISI 316 stainless steel", standard: "ASTM A351, NPT/BSPT threads", dimensions: "1/4\" – 4\"", finish: "Sand blasted or polished" },
      },
      {
        name: "Aluminium Die-Cast Housings",
        category: "industrial-manufacturing",
        description: "Custom die-cast housings for lighting and electrical enclosures, machined and powder coated.",
        moq: 2000, moqUnit: "pcs", leadTimeDays: 60, monthlyCapacity: 30000, capacityUnit: "pcs", availability: "MADE_TO_ORDER",
        attributes: { material: "ADC12 aluminium", standard: "Customer drawing", finish: "Powder coat, RAL colours" },
      },
    ],
  },
  {
    key: "cikarang-plastics",
    companyName: "Cikarang Precision Plastics",
    contactName: "Lina Gunawan",
    province: "West Java",
    city: "Bekasi",
    businessType: "manufacturer",
    yearEstablished: 2005,
    employeeRange: "201-500",
    categories: ["industrial-manufacturing"],
    description: "Injection-moulding plant serving consumer goods and automotive tier-2 customers.",
    monthlyCapacity: 2000000,
    capacityUnit: "pcs",
    facilities: "45 injection machines (80–850 t), clean-room assembly, in-house tooling.",
    customization: "Tool making, colour matching, pad printing.",
    declaredCertifications: ["iso9001"],
    exportMarkets: ["JP", "SG", "MY"],
    documents: [{ name: "ISO 9001 certificate", type: "ISO", certification: "iso9001", issuer: "Sample registrar", visibility: "BUYERS", expiresInMonths: 4 }],
    products: [
      {
        name: "Custom Injection-Moulded Parts",
        category: "industrial-manufacturing",
        description: "PP, ABS, PC and PA parts moulded to customer drawings with tooling support.",
        moq: 10000, moqUnit: "pcs", leadTimeDays: 50, monthlyCapacity: 1500000, capacityUnit: "pcs", availability: "MADE_TO_ORDER",
        attributes: { material: "PP, ABS, PC, PA66", standard: "Customer drawing, ±0.05 mm", finish: "Texture or polish per spec" },
      },
    ],
  },
];

export const BUYERS = [
  {
    email: "buyer@demo.nusasource.test",
    fullName: "Kenji Watanabe",
    companyName: "Sakura Natural Foods (Demo)",
    country: "JP",
    businessType: "importer",
  },
  {
    email: "buyer2@demo.nusasource.test",
    fullName: "Femke de Vries",
    companyName: "Noordzee Home Living (Demo)",
    country: "NL",
    businessType: "retailer",
  },
];

/** The supplier account judges can sign in with. */
export const DEMO_SUPPLIER_KEY = "kelapa-sari";
export const DEMO_PASSWORD = "Demo2026!";

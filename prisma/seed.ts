/*
 * Seeds categories and clearly-labelled DEMO data.
 * Safe to re-run: it only deletes accounts on the reserved demo domain
 * (*@demo.nusasource.test) before recreating them.
 *
 *   pnpm db:seed
 */
import "dotenv/config";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { CATEGORY_SEED } from "../src/lib/catalog/categories";
import { BUYERS, DEMO_PASSWORD, DEMO_SUPPLIER_KEY, SUPPLIERS } from "./seed-data";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const DEMO_DOMAIN = "@demo.nusasource.test";
const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY);
const daysAhead = (n: number) => new Date(Date.now() + n * DAY);

/** A real (non-demo) supplier may already own a demo company's slug; then the demo copy gets a suffix. */
async function freeSlug(base: string) {
  for (let i = 0; ; i++) {
    const slug = i === 0 ? base : i === 1 ? `${base}-demo` : `${base}-demo-${i}`;
    if (!(await db.supplierProfile.findUnique({ where: { slug }, select: { id: true } }))) {
      if (i > 0) console.log(`  note: slug "${base}" belongs to a non-demo supplier, demo profile uses "${slug}"`);
      return slug;
    }
  }
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
}

/** Builds a tiny one-page PDF that is visibly marked as a demo sample. */
function demoPdf(lines: string[]): Buffer {
  const esc = (s: string) => s.replace(/[\\()]/g, (c) => `\\${c}`).replace(/[^\x20-\x7e]/g, "-");
  const text = lines.map((l, i) => `BT /F1 ${i === 0 ? 20 : 12} Tf 60 ${740 - i * 28} Td (${esc(l)}) Tj ET`).join("\n");
  const stream = `0.85 0.47 0.25 rg 40 770 515 4 re f\n0.28 0.24 0.2 rg\n${text}`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((obj, i) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

async function main() {
  console.log("› Categories");
  const categories = new Map<string, string>();
  for (const [i, c] of CATEGORY_SEED.entries()) {
    const row = await db.category.upsert({
      where: { slug: c.slug },
      update: { nameEn: c.nameEn, nameId: c.nameId, sortOrder: i },
      create: { ...c, sortOrder: i },
    });
    categories.set(c.slug, row.id);
  }

  console.log("› Removing previous demo accounts");
  // Demo accounts on the current or pre-rebrand domain, plus any supplier profile flagged as demo
  // whatever its email, so their slugs never block a fresh seed.
  await db.user.deleteMany({
    where: { OR: [...[DEMO_DOMAIN, "@demo.indotrade.test"].map((d) => ({ email: { endsWith: d } })), { supplierProfile: { isDemo: true } }] },
  });

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  console.log("› Suppliers, products and sample documents");
  const suppliers = new Map<string, { id: string; userId: string }>();
  for (const s of SUPPLIERS) {
    const email = s.key === DEMO_SUPPLIER_KEY ? `supplier${DEMO_DOMAIN}` : `${s.key}${DEMO_DOMAIN}`;
    const user = await db.user.create({
      data: {
        email,
        passwordHash,
        role: "SUPPLIER",
        supplierProfile: {
          create: {
            contactName: s.contactName,
            companyName: s.companyName,
            slug: await freeSlug(slugify(s.companyName)),
            description: s.description,
            province: s.province,
            city: s.city,
            businessType: s.businessType,
            yearEstablished: s.yearEstablished,
            employeeRange: s.employeeRange,
            monthlyCapacity: s.monthlyCapacity,
            capacityUnit: s.capacityUnit,
            facilities: s.facilities,
            customization: s.customization,
            declaredCertifications: s.declaredCertifications,
            exportMarkets: s.exportMarkets,
            status: "PUBLISHED",
            isDemo: true,
            categories: { connect: s.categories.map((slug) => ({ id: categories.get(slug)! })) },
          },
        },
      },
      include: { supplierProfile: true },
    });
    const supplierId = user.supplierProfile!.id;
    suppliers.set(s.key, { id: supplierId, userId: user.id });

    // Optional logo: prisma/seed-images/logos/<supplier-key>.png, an original emblem drawn for
    // this fictional demo supplier (see public/images/CREDITS.md). It is not any real company's logo.
    const logoPath = path.resolve("prisma", "seed-images", "logos", `${s.key}.png`);
    if (existsSync(logoPath)) {
      const logo = readFileSync(logoPath);
      const file = await db.storedFile.create({
        data: { ownerUserId: user.id, purpose: "LOGO", filename: `${s.key}.png`, mimeType: "image/png", size: logo.length, data: logo },
      });
      await db.supplierProfile.update({ where: { id: supplierId }, data: { logoFileId: file.id } });
    }

    for (const p of s.products) {
      // Optional illustrative photo: prisma/seed-images/products/<product-slug>.jpg
      // (free-licensed stock photos, see public/images/CREDITS.md). Labelled in the UI.
      const photoPath = path.resolve("prisma", "seed-images", "products", `${slugify(p.name)}.jpg`);
      const photo = existsSync(photoPath) ? readFileSync(photoPath) : null;
      const photoFile = photo
        ? await db.storedFile.create({
            data: { ownerUserId: user.id, purpose: "PRODUCT_IMAGE", filename: `${slugify(p.name)}.jpg`, mimeType: "image/jpeg", size: photo.length, data: photo },
          })
        : null;
      await db.product.create({
        data: {
          supplierId,
          categoryId: categories.get(p.category)!,
          name: p.name,
          slug: slugify(p.name),
          description: p.description,
          origin: `${s.city}, ${s.province}`,
          moq: p.moq,
          moqUnit: p.moqUnit,
          priceMin: p.price?.[0],
          priceMax: p.price?.[1],
          currency: "USD",
          priceUnit: p.priceUnit,
          leadTimeDays: p.leadTimeDays,
          monthlyCapacity: p.monthlyCapacity,
          capacityUnit: p.capacityUnit,
          availability: p.availability ?? "AVAILABLE",
          status: "PUBLISHED",
          isDemo: true,
          attributes: {
            create: Object.entries(p.attributes).map(([key, value]) => ({ key, value })),
          },
          ...(photoFile && { images: { create: { fileId: photoFile.id, sortOrder: 0 } } }),
        },
      });
    }

    for (const d of s.documents) {
      const pdf = demoPdf([
        "DEMO DOCUMENT - NOT A REAL CERTIFICATE",
        `Company: ${s.companyName} (fictional)`,
        `Document: ${d.name}`,
        `Issuer shown on platform: ${d.issuer ?? "-"}`,
        "Generated by the NusaSource seed script for demonstration only.",
      ]);
      const file = await db.storedFile.create({
        data: {
          ownerUserId: user.id,
          purpose: "DOCUMENT",
          filename: `${slugify(d.name)}-demo.pdf`,
          mimeType: "application/pdf",
          data: new Uint8Array(pdf),
          size: pdf.length,
        },
      });
      await db.supplierDocument.create({
        data: {
          supplierId,
          fileId: file.id,
          name: d.name,
          type: d.type,
          certification: d.certification,
          issuer: d.issuer,
          issueDate: daysAgo(200),
          expiryDate: d.expiresInMonths ? daysAhead(d.expiresInMonths * 30) : null,
          reviewStatus: d.reviewed ? "REVIEWED" : "UPLOADED",
          verificationSource: d.reviewed ? "Simulated completeness check (demo data)" : null,
          reviewedAt: d.reviewed ? daysAgo(30) : null,
          visibility: d.visibility ?? "BUYERS",
        },
      });
    }
  }

  console.log("› Buyers");
  const buyers: { id: string; userId: string }[] = [];
  for (const b of BUYERS) {
    const user = await db.user.create({
      data: {
        email: b.email,
        passwordHash,
        role: "BUYER",
        buyerProfile: {
          create: { fullName: b.fullName, companyName: b.companyName, country: b.country, businessType: b.businessType },
        },
      },
      include: { buyerProfile: true },
    });
    buyers.push({ id: user.buyerProfile!.id, userId: user.id });
  }
  const [kenji, femke] = buyers;
  const sup = (key: string) => suppliers.get(key)!;

  console.log("› RFQs, quotations and conversations");
  // 1) Open RFQ waiting for the demo supplier account to quote (live demo path).
  await db.rfq.create({
    data: {
      buyerId: kenji.id,
      categoryId: categories.get("coconut-natural")!,
      title: "Organic coconut sugar for private label",
      productName: "Organic granulated coconut sugar",
      specifications: "Granulated, mesh 18–20, moisture ≤ 2%. Retail pouches 500 g with our private label artwork.",
      quantity: 20,
      unit: "ton",
      destinationCountry: "JP",
      deliveryDate: daysAhead(75),
      packaging: "Private label 500 g stand-up pouches, 20 per carton",
      requiredCertifications: ["organic"],
      notes: "Monthly volume about 5 tons after a successful first shipment.",
      status: "OPEN",
      visibility: "CATEGORY",
      submittedAt: daysAgo(1),
      invites: { create: [{ supplierId: sup("kelapa-sari").id }, { supplierId: sup("nyiur-manis").id }] },
    },
  });

  // 2) RFQ with three quotations to compare.
  const coffee = await db.rfq.create({
    data: {
      buyerId: kenji.id,
      categoryId: categories.get("coffee-cocoa")!,
      title: "Specialty arabica green beans — 2027 harvest",
      productName: "Arabica green coffee beans",
      specifications: "Grade 1, screen 16+, moisture 11–12.5%, cupping score 84+. Washed or semi-washed.",
      quantity: 6000,
      unit: "kg",
      destinationCountry: "JP",
      deliveryDate: daysAhead(60),
      packaging: "60 kg jute bags with GrainPro liner",
      requiredCertifications: [],
      status: "RESPONSES_RECEIVED",
      visibility: "CATEGORY",
      submittedAt: daysAgo(9),
      invites: {
        create: [
          { supplierId: sup("lereng-ijen").id, status: "ACCEPTED", respondedAt: daysAgo(7) },
          { supplierId: sup("gayo-highland").id, status: "ACCEPTED", respondedAt: daysAgo(6) },
          { supplierId: sup("toraja-highlands").id, status: "ACCEPTED", respondedAt: daysAgo(5) },
          { supplierId: sup("lampung-agro").id, status: "DECLINED", respondedAt: daysAgo(8) },
        ],
      },
      quotations: {
        create: [
          { supplierId: sup("lereng-ijen").id, unitPrice: 7.9, currency: "USD", moq: 1000, availableQuantity: 8000, leadTimeDays: 35, paymentTerms: "30% deposit, 70% against B/L copy", incoterms: "FOB", validUntil: daysAhead(21), notes: "Fully washed Typica lot, cupping 85. Pre-shipment samples available.", createdAt: daysAgo(7) },
          { supplierId: sup("gayo-highland").id, unitPrice: 7.4, currency: "USD", moq: 6000, availableQuantity: 19200, leadTimeDays: 45, paymentTerms: "L/C at sight", incoterms: "FOB", validUntil: daysAhead(14), notes: "Wet-hulled Grade 1. Price for full 6 t; semi-washed is not available this harvest.", createdAt: daysAgo(6) },
          { supplierId: sup("toraja-highlands").id, unitPrice: 8.6, currency: "USD", moq: 600, availableQuantity: 4000, leadTimeDays: 30, paymentTerms: "50% deposit, 50% before shipment", incoterms: "CIF", validUntil: daysAhead(10), notes: "Can supply 4 t this season only.", createdAt: daysAgo(5) },
        ],
      },
    },
  });

  // 3) Under review, one shortlisted quotation.
  await db.rfq.create({
    data: {
      buyerId: femke.id,
      categoryId: categories.get("furniture-home")!,
      title: "Solid teak dining tables for spring collection",
      productName: "Teak dining table 200 cm",
      specifications: "Plantation teak, water-based matte lacquer, knock-down legs, EU REACH compliant finish.",
      quantity: 120,
      unit: "pcs",
      destinationCountry: "NL",
      deliveryDate: daysAhead(110),
      requiredCertifications: ["svlk"],
      status: "UNDER_REVIEW",
      visibility: "INVITED",
      submittedAt: daysAgo(14),
      invites: {
        create: [
          { supplierId: sup("jepara-teak").id, status: "ACCEPTED", respondedAt: daysAgo(12) },
          { supplierId: sup("rattan-cirebon").id, status: "DECLINED", respondedAt: daysAgo(13) },
        ],
      },
      quotations: {
        create: [
          { supplierId: sup("jepara-teak").id, unitPrice: 495, currency: "USD", moq: 40, availableQuantity: 150, leadTimeDays: 65, paymentTerms: "40% deposit, 60% before loading", incoterms: "FOB", validUntil: daysAhead(30), status: "SHORTLISTED", createdAt: daysAgo(11) },
        ],
      },
    },
  });

  // 4) Accepted deal (history).
  await db.rfq.create({
    data: {
      buyerId: kenji.id,
      categoryId: categories.get("coconut-natural")!,
      title: "Desiccated coconut, fine grade — trial order",
      productName: "Desiccated coconut fine",
      specifications: "High fat, unsweetened, fine cut, moisture ≤ 3%.",
      quantity: 10,
      unit: "ton",
      destinationCountry: "JP",
      requiredCertifications: ["haccp"],
      status: "ACCEPTED",
      visibility: "INVITED",
      submittedAt: daysAgo(40),
      invites: { create: [{ supplierId: sup("nyiur-manis").id, status: "ACCEPTED", respondedAt: daysAgo(38) }] },
      quotations: {
        create: [
          { supplierId: sup("nyiur-manis").id, unitPrice: 2.3, currency: "USD", moq: 5, availableQuantity: 20, leadTimeDays: 21, paymentTerms: "T/T 30 days after B/L", incoterms: "CIF", validUntil: daysAgo(10), status: "ACCEPTED", createdAt: daysAgo(37) },
        ],
      },
    },
  });

  // 5) Already quoted by the demo supplier.
  await db.rfq.create({
    data: {
      buyerId: femke.id,
      categoryId: categories.get("coconut-natural")!,
      title: "Coconut nectar syrup for retail bottling",
      productName: "Coconut nectar syrup",
      specifications: "Brix 72–75, bulk 20 kg pails for our own bottling line.",
      quantity: 4000,
      unit: "kg",
      destinationCountry: "NL",
      deliveryDate: daysAhead(50),
      requiredCertifications: ["organic"],
      status: "RESPONSES_RECEIVED",
      visibility: "INVITED",
      submittedAt: daysAgo(4),
      invites: { create: [{ supplierId: sup("kelapa-sari").id, status: "ACCEPTED", respondedAt: daysAgo(3) }] },
      quotations: {
        create: [
          { supplierId: sup("kelapa-sari").id, unitPrice: 3.85, currency: "USD", moq: 500, availableQuantity: 6000, leadTimeDays: 28, paymentTerms: "30% deposit, 70% against documents", incoterms: "FOB", validUntil: daysAhead(25), notes: "Price for 20 kg pails. Organic certificate available on request.", createdAt: daysAgo(3) },
        ],
      },
    },
  });

  // 6) Buyer draft (not visible to suppliers).
  await db.rfq.create({
    data: {
      buyerId: femke.id,
      categoryId: categories.get("furniture-home")!,
      title: "Seagrass storage baskets",
      productName: "Seagrass baskets set of 3",
      specifications: "Natural colour, nested set, handles.",
      quantity: 1500,
      unit: "sets",
      destinationCountry: "NL",
      requiredCertifications: [],
      status: "DRAFT",
      visibility: "CATEGORY",
    },
  });

  const conversation = await db.conversation.create({
    data: { buyerId: kenji.id, supplierId: sup("lereng-ijen").id, rfqId: coffee.id },
  });
  await db.message.createMany({
    data: [
      { conversationId: conversation.id, senderId: kenji.userId, content: "Thank you for the quotation. Could you send 300 g pre-shipment samples to Osaka?", createdAt: daysAgo(6) },
      { conversationId: conversation.id, senderId: sup("lereng-ijen").userId, content: "Yes, we can courier samples this week. Please share the delivery address.", createdAt: daysAgo(6), readAt: daysAgo(5) },
      { conversationId: conversation.id, senderId: kenji.userId, content: "Great — address is in our company profile. We will cup them on arrival.", createdAt: daysAgo(5) },
    ],
  });

  await db.savedSupplier.createMany({
    data: ["kelapa-sari", "gayo-highland", "lereng-ijen"].map((k) => ({ buyerId: kenji.id, supplierId: sup(k).id })),
  });

  const counts = await Promise.all([db.supplierProfile.count(), db.product.count(), db.rfq.count(), db.quotation.count()]);
  console.log(`✓ Seeded ${counts[0]} suppliers, ${counts[1]} products, ${counts[2]} RFQs, ${counts[3]} quotations`);
  console.log(`  Demo buyer:    buyer${DEMO_DOMAIN} / ${DEMO_PASSWORD}`);
  console.log(`  Demo supplier: supplier${DEMO_DOMAIN} / ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());

import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectMongo } from "../lib/mongodb";
import {
  User,
  Category,
  Product,
  Banner,
  ServiceType,
  City,
  Faq,
  Testimonial,
  ClientLogo,
  Project,
  Promotion,
  GiftCard,
  StoreLocation,
  Post,
} from "../models";

const img = (seed: string) =>
  `https://picsum.photos/seed/${seed}/800/1000`;

async function seed() {
  await connectMongo();
  console.log("Connected. Clearing collections...");

  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Banner.deleteMany({}),
    ServiceType.deleteMany({}),
    City.deleteMany({}),
    Faq.deleteMany({}),
    Testimonial.deleteMany({}),
    ClientLogo.deleteMany({}),
    Project.deleteMany({}),
    Promotion.deleteMany({}),
    GiftCard.deleteMany({}),
    StoreLocation.deleteMany({}),
    Post.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash("admin123", 10);
  await User.create({
    name: "Farid Admin",
    email: "admin@faridseeds.com",
    phone: "9876543210",
    passwordHash,
    role: "ADMIN",
    emailVerified: true,
  });
  await User.create({
    name: "Demo Customer",
    email: "demo@faridseeds.com",
    phone: "9123456789",
    passwordHash: await bcrypt.hash("demo1234", 10),
    role: "CUSTOMER",
  });

  const cats = await Category.insertMany([
    { slug: "indoor-plants", name: "Indoor Plants", type: "PLANT", sortOrder: 1 },
    { slug: "flowering-plants", name: "Flowering Plants", type: "PLANT", sortOrder: 2 },
    { slug: "vegetable-seeds", name: "Vegetable Seeds", type: "SEED", sortOrder: 1 },
    { slug: "flower-seeds", name: "Flower Seeds", type: "SEED", sortOrder: 2 },
    { slug: "ceramic-pots", name: "Ceramic Pots", type: "POT", sortOrder: 1 },
    { slug: "potting-mix", name: "Potting Mix & Fertilizers", type: "CARE", sortOrder: 1 },
  ]);

  const bySlug = Object.fromEntries(cats.map((c) => [c.slug, c]));

  const products = [
    {
      slug: "money-plant",
      title: "Money Plant",
      description:
        "A classic low-maintenance trailing plant that thrives indoors and purifies air.",
      status: "ACTIVE",
      categoryId: bySlug["indoor-plants"]._id,
      tags: ["money-plant", "indoor", "air-purifying"],
      collections: ["bestsellers", "living-room", "low-maintenance"],
      featured: true,
      bestseller: true,
      attributes: {
        light: "Indirect",
        water: "Weekly",
        petFriendly: false,
        maintenance: "Low",
        location: "Living Room",
      },
      images: [
        {
          url: img("fs-1"),
          alt: "Money plant in pot",
        },
      ],
      variants: [
        {
          sku: "PLT-MP-S",
          title: "Small",
          pricePaise: 29900,
          compareAtPaise: 39900,
          quantity: 50,
          reserved: 0,
        },
      ],
    },
    {
      slug: "snake-plant",
      title: "Snake Plant",
      description: "Architectural leaves, drought-tolerant, perfect for bedrooms.",
      status: "ACTIVE",
      categoryId: bySlug["indoor-plants"]._id,
      tags: ["snake-plant", "bedroom"],
      collections: ["bestsellers", "bedroom", "low-light"],
      featured: true,
      bestseller: true,
      attributes: {
        light: "Low",
        water: "Bi-weekly",
        petFriendly: false,
        maintenance: "Low",
        location: "Bedroom",
      },
      images: [
        {
          url: img("fs-2"),
          alt: "Snake plant",
        },
      ],
      variants: [
        {
          sku: "PLT-SP-M",
          title: "Medium",
          pricePaise: 44900,
          compareAtPaise: 54900,
          quantity: 40,
          reserved: 0,
        },
      ],
    },
    {
      slug: "jade-plant",
      title: "Jade Plant",
      description: "Lucky succulent with fleshy leaves — a Vastu favourite.",
      status: "ACTIVE",
      categoryId: bySlug["indoor-plants"]._id,
      tags: ["jade", "succulent", "vastu"],
      collections: ["new-arrivals", "workspace"],
      featured: true,
      attributes: {
        light: "Bright",
        water: "Sparse",
        petFriendly: false,
        maintenance: "Low",
        location: "Workspace",
      },
      images: [
        {
          url: img("fs-3"),
          alt: "Jade plant",
        },
      ],
      variants: [
        {
          sku: "PLT-JD-S",
          title: "Small",
          pricePaise: 34900,
          quantity: 35,
          reserved: 0,
        },
      ],
    },
    {
      slug: "tomato-seeds",
      title: "Tomato Seeds Pack",
      description: "High-germination hybrid tomato seeds for balcony gardens.",
      status: "ACTIVE",
      categoryId: bySlug["vegetable-seeds"]._id,
      tags: ["tomato", "vegetable", "seeds"],
      collections: ["bestsellers", "balcony"],
      bestseller: true,
      attributes: {
        light: "Full sun",
        water: "Regular",
        petFriendly: true,
        maintenance: "Medium",
        location: "Balcony",
      },
      images: [
        {
          url: img("fs-4"),
          alt: "Tomato seeds",
        },
      ],
      variants: [
        {
          sku: "SED-TM-20",
          title: "20 seeds",
          pricePaise: 9900,
          quantity: 200,
          reserved: 0,
        },
      ],
    },
    {
      slug: "marigold-seeds",
      title: "Marigold Flower Seeds",
      description: "Bright blooms for borders and festive pots.",
      status: "ACTIVE",
      categoryId: bySlug["flower-seeds"]._id,
      tags: ["marigold", "flower"],
      collections: ["new-arrivals"],
      attributes: {
        light: "Full sun",
        water: "Regular",
        petFriendly: true,
        maintenance: "Low",
        location: "Balcony",
      },
      images: [
        {
          url: img("fs-5"),
          alt: "Marigold flowers",
        },
      ],
      variants: [
        {
          sku: "SED-MG-50",
          title: "50 seeds",
          pricePaise: 7900,
          quantity: 180,
          reserved: 0,
        },
      ],
    },
    {
      slug: "ceramic-planter-white",
      title: "White Ceramic Planter",
      description: "Minimal matte ceramic planter with drainage hole.",
      status: "ACTIVE",
      categoryId: bySlug["ceramic-pots"]._id,
      tags: ["ceramic", "planter"],
      collections: ["bestsellers"],
      bestseller: true,
      attributes: { maintenance: "None", petFriendly: true },
      images: [
        {
          url: img("fs-6"),
          alt: "White ceramic planter",
        },
      ],
      variants: [
        {
          sku: "POT-WC-M",
          title: "Medium",
          pricePaise: 59900,
          quantity: 60,
          reserved: 0,
        },
      ],
    },
    {
      slug: "organic-potting-mix",
      title: "Organic Potting Mix 5kg",
      description: "Enriched cocopeat and compost blend for healthy roots.",
      status: "ACTIVE",
      categoryId: bySlug["potting-mix"]._id,
      tags: ["soil", "care"],
      collections: ["bestsellers"],
      bestseller: true,
      attributes: { petFriendly: true },
      images: [
        {
          url: img("fs-7"),
          alt: "Potting mix",
        },
      ],
      variants: [
        {
          sku: "CARE-PM-5",
          title: "5 kg",
          pricePaise: 44900,
          quantity: 100,
          reserved: 0,
        },
      ],
    },
    {
      slug: "areca-palm",
      title: "Areca Palm",
      description: "Lush feathery fronds that bring tropical calm indoors.",
      status: "ACTIVE",
      categoryId: bySlug["indoor-plants"]._id,
      tags: ["areca", "palm", "xl"],
      collections: ["new-arrivals", "living-room"],
      featured: true,
      attributes: {
        light: "Bright indirect",
        water: "Weekly",
        petFriendly: true,
        maintenance: "Medium",
        location: "Living Room",
      },
      images: [
        {
          url: img("fs-8"),
          alt: "Areca palm",
        },
      ],
      variants: [
        {
          sku: "PLT-AP-L",
          title: "Large",
          pricePaise: 129900,
          compareAtPaise: 149900,
          quantity: 20,
          reserved: 0,
        },
      ],
    },
  ];

  for (const p of products) {
    await Product.create(p);
  }

  await Banner.insertMany([
    {
      message: "Free Delivery Above ₹499 | Shop Now",
      href: "/plants",
      active: true,
      sortOrder: 1,
    },
    {
      message: "10% OFF on Orders Above ₹1,499 — use WELCOME10",
      href: "/offers",
      active: true,
      sortOrder: 2,
    },
    {
      message: "🌿 30-Day Plant Guarantee → Start Here",
      href: "/policies/guarantee",
      active: true,
      sortOrder: 3,
    },
  ]);

  await ServiceType.insertMany([
    {
      slug: "potted-exotic-garden-care",
      title: "Potted-Exotic Garden Care",
      description:
        "Add a touch of lush sophistication to your spaces with rare and exotic potted plants.",
      bullets: [
        "Annual Maintenance Packages (Corporate & Hospitality).",
        "Flexible Subscription-Based Plant Care Plans.",
      ],
      imageUrl: img("fs-9"),
      sortOrder: 1,
    },
    {
      slug: "vertical-gardens",
      title: "Vertical Gardens",
      description: "Turn plain walls into stunning green features.",
      bullets: [
        "Installation of Bio-Wall & Felt-Wall Systems",
        "Annual Maintenance Packages (Corporate & Hospitality).",
        "Subscription-Based Care Plans.",
      ],
      imageUrl: img("fs-10"),
      sortOrder: 2,
    },
    {
      slug: "corporate-plant-rentals",
      title: "Corporate Plant Rentals",
      description:
        "Elevate your workspace with thoughtfully curated, low-maintenance greenery.",
      bullets: [
        "Premium Pots, Planters & Plants.",
        "Customized & Portable Vertical Garden Systems.",
      ],
      imageUrl: img("fs-11"),
      sortOrder: 3,
    },
    {
      slug: "indoor-plant-styling",
      title: "Indoor Plant Styling",
      description: "Styling that brings nature indoors, effortlessly.",
      bullets: [
        "Personalized Plant Recommendations.",
        "Interior Styling for Homes & Offices.",
        "Curated Pots & Planters for Your Aesthetic.",
      ],
      imageUrl: img("fs-12"),
      sortOrder: 4,
    },
  ]);

  await City.insertMany([
    { slug: "mumbai", name: "Mumbai", serviceEnabled: true },
    { slug: "pune", name: "Pune", serviceEnabled: true },
    { slug: "bangalore", name: "Bangalore", serviceEnabled: true },
    { slug: "delhi-ncr", name: "Delhi-NCR", serviceEnabled: true },
  ]);

  await Faq.insertMany([
    {
      question: "What kind of garden services do you provide?",
      answer:
        "We offer end-to-end garden solutions, including landscaping, vertical gardens, balcony gardens, indoor plant rentals, lawn care, pruning, pest control, and corporate maintenance services.",
      sortOrder: 1,
    },
    {
      question: "Do you provide garden maintenance services for homes and apartments?",
      answer:
        "Yes. We specialize in residential garden maintenance — from small balcony gardens and terrace setups to large bungalow lawns.",
      sortOrder: 2,
    },
    {
      question: "Which cities do you currently serve?",
      answer:
        "We provide full garden services in Mumbai, Pune, and Bangalore. We also take up large-scale projects in other cities.",
      sortOrder: 3,
    },
    {
      question: "Do you offer corporate plant rentals and office greenery solutions?",
      answer:
        "Absolutely. We provide indoor plant rental services for offices, events, and co-working spaces with bi-weekly maintenance checks.",
      sortOrder: 4,
    },
    {
      question: "How often will you maintain my garden?",
      answer:
        "It depends on your requirements. We offer weekly, bi-weekly, or monthly maintenance plans.",
      sortOrder: 5,
    },
    {
      question: "Can you design a vertical garden for my apartment or office?",
      answer:
        "Yes. Our vertical gardening services include design, installation, and upkeep of living walls.",
      sortOrder: 6,
    },
    {
      question: "Are your garden services eco-friendly?",
      answer:
        "Yes. We prioritize compost-based fertilizers, local materials, and safe pest control methods.",
      sortOrder: 7,
    },
    {
      question: "How do I book a consultation?",
      answer:
        "Fill out the contact form on this page or call us. We’ll get back within 24 hours.",
      sortOrder: 8,
    },
  ]);

  await Testimonial.insertMany([
    {
      quote:
        "The plants are keeping our office fresh and vibrant. Staff visits regularly and maintains everything properly.",
      author: "Bhagyeshri",
      role: "Office Manager",
      company: "GetVantage Tech Pvt. Ltd.",
      sortOrder: 1,
    },
    {
      quote:
        "We’ve been associated for three years and are extremely pleased with exceptional plant management services.",
      author: "Sanket Yenpure",
      role: "Facility Manager",
      company: "C&W",
      sortOrder: 2,
    },
    {
      quote:
        "Happy to have your greens in our premises. Appreciate prompt action to our requests.",
      author: "Anita",
      role: null,
      company: "Cravatex Ltd, Mumbai",
      sortOrder: 3,
    },
  ]);

  await ClientLogo.insertMany([
    { name: "Citi Bank", sortOrder: 1 },
    { name: "Tata Projects", sortOrder: 2 },
    { name: "Rustomjee", sortOrder: 3 },
    { name: "Delhi Metro", sortOrder: 4 },
    { name: "Raheja Universal", sortOrder: 5 },
  ]);

  await Project.insertMany([
    {
      title: "Corporate Lobby Greenery",
      description: "Curated indoor plantscape for a Mumbai HQ.",
      imageUrl: img("fs-13"),
      location: "Mumbai",
      sortOrder: 1,
    },
    {
      title: "Vertical Garden Wall",
      description: "Felt-wall living green feature for hospitality.",
      imageUrl: img("fs-14"),
      location: "Pune",
      sortOrder: 2,
    },
    {
      title: "Tech Park Courtyard",
      description: "Drought-tolerant planting for Bangalore campus.",
      imageUrl: img("fs-15"),
      location: "Bangalore",
      sortOrder: 3,
    },
  ]);

  const now = new Date();
  const nextYear = new Date(now);
  nextYear.setFullYear(now.getFullYear() + 1);

  await Promotion.create({
    code: "WELCOME10",
    title: "10% off above ₹1499",
    type: "PERCENT",
    value: 10,
    minOrderPaise: 149900,
    startsAt: now,
    endsAt: nextYear,
    active: true,
    description: "Welcome offer for new plant parents",
  });

  await GiftCard.create({
    code: "GIFT500",
    balancePaise: 50000,
    initialPaise: 50000,
    status: "ACTIVE",
  });

  await StoreLocation.insertMany([
    {
      name: "FaridSeeds Bandra",
      address: "14 Hill Road, Bandra West",
      city: "Mumbai",
      phone: "+91 80870 87226",
      hours: "Mon–Sat 10:00–8:00",
      lat: 19.0596,
      lng: 72.8295,
    },
    {
      name: "FaridSeeds Koregaon Park",
      address: "Lane 7, Koregaon Park",
      city: "Pune",
      phone: "+91 91299 12991",
      hours: "Mon–Sat 10:00–8:00",
      lat: 18.5362,
      lng: 73.8939,
    },
  ]);

  await Post.insertMany([
    {
      slug: "balcony-gardening-basics",
      title: "Balcony Gardening Basics",
      excerpt: "Start a thriving balcony garden with the right light, pots, and watering rhythm.",
      content:
        "## Getting started\n\nChoose pots with drainage, use a light potting mix, and group plants by light needs.\n\n## Watering\n\nCheck soil moisture with your finger before watering. Most balcony plants prefer a soak-and-dry cycle.",
      coverImage: img("fs-16"),
      tags: ["balcony", "beginner"],
      published: true,
      publishedAt: now,
    },
    {
      slug: "care-guide-snake-plant",
      title: "Care Guide: Snake Plant",
      excerpt: "How to keep your snake plant happy with almost no effort.",
      content:
        "Snake plants prefer bright indirect light but tolerate low light. Water every 2–3 weeks and avoid soggy soil.",
      coverImage: img("fs-17"),
      tags: ["care-guide", "snake-plant"],
      published: true,
      publishedAt: now,
    },
  ]);

  console.log("Seed complete.");
  console.log("Admin: admin@faridseeds.com / admin123");
  console.log("Customer: demo@faridseeds.com / demo1234");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

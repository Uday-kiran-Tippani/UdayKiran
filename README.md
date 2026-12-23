# Uday Kiran Tippani — Portfolio Website

Personal interactive portfolio website of **Uday Kiran Tippani** — Software Developer | AI & Automation Enthusiast.

![Uday Kiran Tippani Portfolio Banner](./public/images/og-banner.png)

## Features
- **3D WebGL Tunnel Gallery Hero** with confident transparent portrait cutout & floating glass action dock
- **Smooth Scroll-Revealing About Me** statement
- **Interactive 3D Desk Tour** (`Three.js`) with a live video playing on the laptop screen and scroll-choreographed camera sweeps (Overview → Laptop → Monitor → Zoom Out)
- **3D Concave Panorama Carousel** showcasing 8 live client websites from [USolve](https://www.usolve.in/work)
- **Scroll-Revealing Education Timeline**, SPYPRO internship, IBM/Udemy certifications & rankings (Uttama Vidyardhi Award, AP PGCET Rank 38, GATE 2026 AIR 42151)
- **Default Light Mode** with radial View Transitions wipe to Dark Mode & animated Sun/Moon switch
- **Liquid Shader Pill Navbar**, **Centered Radial Mobile Menu**, **Liquid Metal Buttons**, **Smooth Cursor**, & **Rocket Booster Scroll-to-Top**
- **Resend Dual-Email Contact API** (sends both owner notification & branded user confirmation email)
- **Full SEO** (Open Graph `1200×630` share banner, Twitter Card, JSON-LD `Person` + `WebSite` schema, `sitemap.xml`, `robots.txt`)
- **Responsive** across mobile, tablet, laptop, desktop, and 4K displays

## Tech Stack
- **Framework:** Next.js 15 (App Router) & React 19
- **Styling:** styled-components & custom CSS animations
- **3D & Motion:** Three.js, WebGL shaders, GSAP & ScrollTrigger
- **Email:** Resend API (`contact@usolve.in`)

## Environment Variables (Cloudflare Pages / Local)
Create `.env.local` locally (never commit it) or add these in **Cloudflare Pages → Settings → Environment Variables**:
```env
RESEND_API_KEY=your_resend_api_key
CONTACT_RECEIVER_EMAIL=udaykirantippani@gmail.com
RESEND_FROM_EMAIL=Uday Kiran Tippani <contact@usolve.in>
```

## Local Development
```bash
npm install --legacy-peer-deps
npm run dev
```

## Connect
- **GitHub:** https://github.com/Uday-kiran-Tippani
- **LinkedIn:** https://www.linkedin.com/in/udaykirantippani
- **USolve:** https://www.usolve.in
- **Email:** udaykirantippani@gmail.com

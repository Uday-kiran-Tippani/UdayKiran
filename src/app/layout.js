import StyledComponentsRegistry from '@/lib/registry';
import { ThemeProvider } from '@/context/ThemeContext';
import { LanguageProvider } from '@/context/LanguageContext';
import GlobalStyles from '@/styles/GlobalStyles';

const SITE_URL = 'https://udaykirantippani.pages.dev';

export const metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: 'Uday Kiran Tippani — Software Developer | AI & Automation Portfolio',
        template: '%s | Uday Kiran Tippani',
    },
    description:
        'Official portfolio of Uday Kiran Tippani (Uday Kiran), an MCA graduate, Uttama Vidyardhi Awardee, AP PGCET State Rank 38 holder, and Software Developer specializing in React, Next.js, Python, SQL, Supabase, and AI & Automation.',
    keywords: [
        'Uday',
        'Uday Kiran',
        'Kiran',
        'Tippani',
        'Uday Kiran Tippani',
        'UdayKiran',
        'udaykirantippani',
        'Software Developer',
        'Full-Stack Developer',
        'Best Portfolio',
        'Developer Portfolio India',
        'AI and Automation Engineer',
        'Prompt Engineering',
        'React Developer',
        'Next.js Developer',
        'Python Developer',
        'SQL',
        'Supabase',
        'Firebase',
        'USolve',
        'usolve.in',
        'Uttama Vidyardhi Awardee',
        'Sunkavalli Foundation',
        'AP PGCET State Rank 38',
        'GATE 2026',
        'MindSprint2K25',
        'Nidadavole',
        'Andhra Pradesh',
        'Adikavi Nannaya University',
        'MCA Graduate',
        'Future Tech Founder',
        'Young Entrepreneur',
    ],
    authors: [{ name: 'Uday Kiran Tippani', url: SITE_URL }],
    creator: 'Uday Kiran Tippani',
    publisher: 'Uday Kiran Tippani',
    alternates: {
        canonical: '/',
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    openGraph: {
        title: 'Uday Kiran Tippani — Software Developer | AI & Automation',
        description:
            'Explore the interactive 3D portfolio of Uday Kiran Tippani: live USolve projects, AI & Automation workflows, MCA credentials, and achievements.',
        url: SITE_URL,
        siteName: 'Uday Kiran Tippani',
        locale: 'en_IN',
        type: 'website',
        images: [
            {
                url: '/images/og-banner.jpg',
                width: 1200,
                height: 630,
                alt: 'Uday Kiran Tippani — Dream · Discipline · Success',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Uday Kiran Tippani — Software Developer | AI & Automation',
        description:
            'Interactive 3D portfolio of Uday Kiran Tippani showcasing live web platforms, AI workflows, and credentials.',
        images: ['/images/og-banner.jpg'],
    },
    category: 'technology',
    icons: {
        icon: [
            { url: '/favicon.png', type: 'image/png' },
        ],
        apple: '/apple-touch-icon.png',
    },
};

const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name: 'Uday Kiran Tippani',
            alternateName: ['Uday Kiran', 'Uday', 'Kiran Tippani'],
            url: SITE_URL,
            image: `${SITE_URL}/images/og-banner.jpg`,
            jobTitle: 'Software Developer',
            description:
                'MCA graduate, Software Developer, AI & Automation Enthusiast, Uttama Vidyardhi Awardee, and creator of USolve web platforms.',
            email: 'mailto:udaykirantippani@gmail.com',
            telephone: '+91-63090-72470',
            address: {
                '@type': 'PostalAddress',
                addressLocality: 'Nidadavole',
                addressRegion: 'Andhra Pradesh',
                addressCountry: 'IN',
            },
            alumniOf: {
                '@type': 'CollegeOrUniversity',
                name: 'Adikavi Nannaya University',
            },
            award: [
                'Uttama Vidyardhi Award — Sunkavalli Foundation',
                'AP PGCET 2024 — State Rank 38',
                'GATE 2026 — AIR 42151',
            ],
            knowsAbout: [
                'Software Development',
                'Full-Stack Web Development',
                'React',
                'Next.js',
                'Python',
                'SQL',
                'Supabase',
                'Firebase',
                'Prompt Engineering',
                'Generative AI',
                'Workflow Automation',
            ],
            sameAs: [
                'https://github.com/Uday-kiran-Tippani',
                'https://www.linkedin.com/in/udaykirantippani',
                'https://www.usolve.in',
            ],
        },
        {
            '@type': 'WebSite',
            '@id': `${SITE_URL}/#website`,
            url: SITE_URL,
            name: 'Uday Kiran Tippani Portfolio',
            publisher: { '@id': `${SITE_URL}/#person` },
            inLanguage: 'en',
        },
    ],
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" dir="ltr">
            <head>
                <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
                <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    rel="stylesheet"
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
                />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
            </head>
            <body>
                <StyledComponentsRegistry>
                    <ThemeProvider>
                        <LanguageProvider>
                            <GlobalStyles />
                            {children}
                        </LanguageProvider>
                    </ThemeProvider>
                </StyledComponentsRegistry>
            </body>
        </html>
    );
}

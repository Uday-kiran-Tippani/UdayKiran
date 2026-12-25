'use client';
import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Preloader from '@/components/Preloader';
import ScrollProgress from '@/components/ScrollProgress';

const SmoothCursor = dynamic(() => import('@/components/SmoothCursor'), { ssr: false });
const RocketScrollToTop = dynamic(() => import('@/components/RocketScrollToTop'), { ssr: false });
const RobotAssistant = dynamic(() => import('@/components/RobotAssistant'), { ssr: false });
const Navbar = dynamic(() => import('@/components/sections/Navbar'), { ssr: false });
const Hero = dynamic(() => import('@/components/sections/Hero'), { ssr: false });
const TextScrollReveal = dynamic(() => import('@/components/TextScrollReveal'), { ssr: false });
const About = dynamic(() => import('@/components/sections/About'), { ssr: false });
const Skills = dynamic(() => import('@/components/sections/Skills'), { ssr: false });
const Projects = dynamic(() => import('@/components/sections/Projects'), { ssr: false });
const Testimonials = dynamic(() => import('@/components/sections/Testimonials'), { ssr: false });
const Contact = dynamic(() => import('@/components/sections/Contact'), { ssr: false });
const FollowTheSunSection = dynamic(() => import('@/components/FollowTheSunSection'), { ssr: false });
const Footer = dynamic(() => import('@/components/sections/Footer'), { ssr: false });

export default function Home() {
    useEffect(() => {
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.config({ ignoreMobileResize: true });

        let timeoutId;
        const observer = new ResizeObserver(() => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                ScrollTrigger.refresh();
            }, 300);
        });

        observer.observe(document.body);

        return () => {
            observer.disconnect();
            clearTimeout(timeoutId);
        };
    }, []);

    return (
        <>
            <Preloader />
            <SmoothCursor />
            <ScrollProgress />
            <Navbar />
            <main>
                <Hero />
                <TextScrollReveal />
                <About />
                <Skills />
                <Projects />
                <Testimonials />
                <Contact />
                <FollowTheSunSection />
            </main>
            <Footer />
            <RocketScrollToTop />
            <RobotAssistant />
        </>
    );
}

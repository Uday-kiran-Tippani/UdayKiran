import { FaReact, FaPython, FaJava, FaGitAlt, FaCode, FaRobot } from 'react-icons/fa';
import {
    SiJavascript, SiHtml5, SiCss3, SiBootstrap, SiMysql,
    SiFirebase, SiSupabase, SiCloudflare, SiOpenai, SiGoogle
} from 'react-icons/si';

export const skillCategories = [
    {
        title: 'Programming & Web',
        description: 'Building responsive, full-stack web applications and clean interfaces',
        icon: '💻',
        skills: [
            { name: 'Python', icon: FaPython, level: 90, color: '#3776AB' },
            { name: 'JavaScript', icon: SiJavascript, level: 88, color: '#F7DF1E' },
            { name: 'React.js', icon: FaReact, level: 88, color: '#61DAFB' },
            { name: 'HTML5', icon: SiHtml5, level: 95, color: '#E34F26' },
            { name: 'CSS3', icon: SiCss3, level: 92, color: '#1572B6' },
            { name: 'Bootstrap', icon: SiBootstrap, level: 85, color: '#7952B3' },
            { name: 'Java (Basic)', icon: FaJava, level: 65, color: '#ED8B00' },
            { name: 'C', icon: FaCode, level: 70, color: '#A8B9CC' },
        ],
    },
    {
        title: 'Databases & Cloud',
        description: 'Cloud-backed data modeling and real-time backend services',
        icon: '🗄️',
        skills: [
            { name: 'SQL', icon: SiMysql, level: 88, color: '#4479A1' },
            { name: 'MySQL', icon: SiMysql, level: 86, color: '#4479A1' },
            { name: 'Supabase', icon: SiSupabase, level: 85, color: '#3ECF8E' },
            { name: 'Firebase', icon: SiFirebase, level: 84, color: '#FFCA28' },
            { name: 'Cloudflare', icon: SiCloudflare, level: 75, color: '#F38020' },
            { name: 'Git', icon: FaGitAlt, level: 85, color: '#F05032' },
        ],
    },
    {
        title: 'AI, GenAI & Automation',
        description: 'Prompt engineering, AI-assisted engineering, and workflow automation',
        icon: '🤖',
        skills: [
            { name: 'Prompt Engineering', icon: FaRobot, level: 92, color: '#34D399' },
            { name: 'ChatGPT / Claude', icon: SiOpenai, level: 90, color: '#10A37F' },
            { name: 'Gemini / AI Studio', icon: SiGoogle, level: 90, color: '#4285F4' },
            { name: 'Agentic AI Fundamentals', icon: FaRobot, level: 78, color: '#38BDF8' },
            { name: 'Activepieces Automation', icon: FaCode, level: 70, color: '#818CF8' },
        ],
    },
];

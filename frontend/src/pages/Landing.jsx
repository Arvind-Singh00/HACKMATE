import React from 'react';
import { Link } from 'react-router-dom';
import { Rocket, Target, Users } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function Landing() {
  const floatingSkills = [
    { name: 'React', className: 'top-1/4 left-1/4 animate-float' },
    { name: 'Python', className: 'top-1/3 right-1/4 animate-float-delayed' },
    { name: 'ML', className: 'bottom-1/3 left-1/3 animate-float-slow' },
    { name: 'Node.js', className: 'top-1/2 right-1/3 animate-float' },
    { name: 'Figma', className: 'bottom-1/4 right-1/4 animate-float-delayed' },
    { name: 'Flutter', className: 'top-2/3 left-1/4 animate-float-slow' },
  ];

  return (
    <div className="min-h-screen bg-dark-950 text-dark-50">
      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* Background Blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-600/20 rounded-full blur-3xl" />
        
        {/* Floating Skills */}
        <div className="absolute inset-0 pointer-events-none hidden md:block">
          {floatingSkills.map((skill, idx) => (
            <div key={idx} className={`absolute glass-subtle px-4 py-2 text-sm font-medium ${skill.className}`}>
              {skill.name}
            </div>
          ))}
        </div>

        <div className="relative z-10 text-center max-w-3xl px-4">
          <h1 className="text-6xl md:text-8xl font-black mb-4">
            Find Your Dream<br/>
            <span className="gradient-text">Hackathon Team</span>
          </h1>
          <p className="text-xl md:text-2xl text-dark-300 mb-8">
            Connect with skilled developers, designers, and innovators. Build your perfect team in minutes, not days.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register">
              <Button size="lg" variant="primary" className="w-full sm:w-auto">Get Started</Button>
            </Link>
            <Link to="/browse">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">Browse Hackers</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4 max-w-7xl mx-auto">
        <h2 className="text-4xl font-bold text-center mb-16">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="glass-subtle p-8 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mb-6">
              <Rocket className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-4">Create Profile</h3>
            <p className="text-dark-300">Showcase your skills, experience, and hackathon preferences</p>
          </div>
          <div className="glass-subtle p-8 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mb-6">
              <Target className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-4">Find Matches</h3>
            <p className="text-dark-300">Our smart matching shows you teammates with complementary skills</p>
          </div>
          <div className="glass-subtle p-8 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mb-6">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-4">Form Teams</h3>
            <p className="text-dark-300">Invite members, join teams, and collaborate in real-time</p>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="py-12 border-y border-white/[0.05] bg-dark-900/50">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-4xl md:text-5xl font-black gradient-text mb-2">500+</div>
            <div className="text-dark-300">Hackers Registered</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-black gradient-text mb-2">80+</div>
            <div className="text-dark-300">Teams Formed</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-black gradient-text mb-2">30+</div>
            <div className="text-dark-300">Hackathons Listed</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-dark-400 border-t border-white/[0.05]">
        <p>Built with ❤️ for hackers</p>
        <p className="text-sm mt-2">© {new Date().getFullYear()} HackMate</p>
      </footer>
    </div>
  );
}

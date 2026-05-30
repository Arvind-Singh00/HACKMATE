import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Github, Linkedin, ExternalLink, Mail, Edit } from 'lucide-react';
import useAuthStore from '@/store/authStore';
import { getUserById } from '@/api/users';
import { getSkillColor, getSkillCategory } from '@/utils/skillColors';
import PageWrapper from '@/components/layout/PageWrapper';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import InviteModal from '@/components/modals/InviteModal';

export default function Profile() {
  const { userId } = useParams();
  const { user: currentUser } = useAuthStore();
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => getUserById(userId)
  });

  const profile = data?.data;
  const currentUserId = currentUser?._id || currentUser?.id;
  const isOwnProfile = currentUserId === userId;

  if (isLoading) return <PageWrapper><div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div></div></PageWrapper>;
  if (error || !profile) return <PageWrapper><Card className="p-8 text-center"><h2 className="text-xl">User not found</h2></Card></PageWrapper>;

  // Prepare data for Radar Chart
  const categoryCounts = { frontend: 0, backend: 0, database: 0, ml: 0, design: 0, devops: 0, mobile: 0 };
  profile.skills?.forEach(skill => {
    const cat = getSkillCategory(skill);
    if (categoryCounts[cat] !== undefined) categoryCounts[cat]++;
  });

  const radarData = Object.keys(categoryCounts).map(key => ({
    subject: key.charAt(0).toUpperCase() + key.slice(1),
    A: categoryCounts[key] + 1, // add 1 so it doesn't collapse completely if 0
    fullMark: 5,
  }));

  return (
    <PageWrapper>
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Top Header Card */}
        <Card className="p-8 md:p-12 relative overflow-hidden">
          {/* Decorative background blur */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          
          <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center md:items-start">
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-5xl font-bold text-white shrink-0 shadow-lg shadow-primary-500/20">
              {profile.name?.charAt(0).toUpperCase()}
            </div>
            
            <div className="flex-1 text-center md:text-left space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold mb-1">{profile.name}</h1>
                  <p className="text-dark-300 text-lg">{profile.college} {profile.yearOfStudy && `• Year ${profile.yearOfStudy}`}</p>
                </div>
                
                <div className="flex items-center gap-3 justify-center">
                  {isOwnProfile ? (
                    <Link to="/profile/edit">
                      <Button variant="outline"><Edit className="w-4 h-4 mr-2" /> Edit Profile</Button>
                    </Link>
                  ) : (
                    <Button onClick={() => setIsInviteModalOpen(true)}>Invite to Team</Button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 justify-center md:justify-start pt-2">
                <Badge className="bg-primary-500/20 text-primary-300 border border-primary-500/30 text-sm px-3 py-1">
                  {profile.role}
                </Badge>
                {profile.experienceLevel && (
                  <Badge className="bg-dark-700 text-dark-200 border border-dark-600 text-sm px-3 py-1">
                    {profile.experienceLevel}
                  </Badge>
                )}
                {profile.availability ? (
                  <Badge className="bg-green-500/20 text-green-400 border border-green-500/30 text-sm px-3 py-1">
                    Open to Team Up
                  </Badge>
                ) : (
                  <Badge className="bg-dark-800 text-dark-400 border border-dark-700 text-sm px-3 py-1">
                    Not Looking
                  </Badge>
                )}
              </div>

              <div className="flex gap-4 justify-center md:justify-start pt-4">
                {profile.github && (
                  <a href={profile.github} target="_blank" rel="noopener noreferrer" className="text-dark-400 hover:text-white transition-colors">
                    <Github className="w-6 h-6" />
                  </a>
                )}
                {profile.linkedin && (
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="text-dark-400 hover:text-white transition-colors">
                    <Linkedin className="w-6 h-6" />
                  </a>
                )}
                <a href={`mailto:${profile.email}`} className="text-dark-400 hover:text-white transition-colors">
                  <Mail className="w-6 h-6" />
                </a>
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Left Column - Bio & Interests */}
          <div className="md:col-span-5 space-y-6">
            <Card className="p-6">
              <h3 className="font-bold text-lg mb-4">About Me</h3>
              <p className="text-dark-200 leading-relaxed">
                {profile.bio || 'No bio provided.'}
              </p>
              
              <div className="mt-6">
                <h4 className="text-sm font-medium text-dark-400 mb-3 uppercase tracking-wider">Looking For</h4>
                <p className="text-dark-200">{profile.lookingFor || 'Both Teams and Teammates'}</p>
              </div>

              {profile.hackathonInterests?.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-dark-400 mb-3 uppercase tracking-wider">Hackathon Interests</h4>
                  <div className="flex flex-wrap gap-2">
                    {profile.hackathonInterests.map(interest => (
                      <Badge key={interest} className="bg-dark-800 text-dark-300 border-dark-700">{interest}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Right Column - Skills & Radar */}
          <div className="md:col-span-7 space-y-6">
            <Card className="p-6">
              <h3 className="font-bold text-lg mb-4">Skills & Tech Stack</h3>
              
              {profile.skills?.length > 0 ? (
                <>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {profile.skills.map(skill => (
                      <Badge key={skill} className={`px-3 py-1.5 text-sm ${getSkillColor(skill)}`}>
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  <div className="h-64 w-full bg-dark-900/50 rounded-xl border border-dark-800 p-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                        <PolarGrid stroke="#334155" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <Radar name="Skills" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : (
                <p className="text-dark-400">No skills added yet.</p>
              )}
            </Card>
          </div>

          {/* Hackathon History */}
          {profile.hackathonHistory?.length > 0 && (
            <div className="md:col-span-12">
              <Card className="p-6">
                <h3 className="font-bold text-lg mb-4">Hackathon History</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {profile.hackathonHistory.map((h, i) => (
                    <div key={i} className="bg-dark-800 rounded-xl p-4 border border-dark-700 hover:border-primary-500/30 transition-colors">
                      <h4 className="font-semibold text-dark-50 mb-1">{h.hackathonName}</h4>
                      {h.teamName && <p className="text-sm text-dark-300 mb-2">Team: {h.teamName}</p>}
                      {h.result && (
                        <Badge className={
                          h.result === 'Winner' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' :
                          h.result === 'Finalist' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                          'bg-dark-700 text-dark-300'
                        }>{h.result}</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

        </div>
      </div>

      <InviteModal 
        isOpen={isInviteModalOpen} 
        onClose={() => setIsInviteModalOpen(false)} 
        userId={userId} 
      />
    </PageWrapper>
  );
}

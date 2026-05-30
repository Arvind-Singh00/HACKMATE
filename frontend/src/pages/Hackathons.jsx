import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getHackathons, seedHackathons } from '@/api/hackathons';
import PageWrapper from '@/components/layout/PageWrapper';
import HackathonCard from '@/components/cards/HackathonCard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import Button from '@/components/ui/Button';
import { useNavigate } from 'react-router-dom';

export default function Hackathons() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
  const { data, isLoading } = useQuery({
    queryKey: ['hackathons'],
    queryFn: () => getHackathons()
  });

  const seedMutation = useMutation({
    mutationFn: seedHackathons,
    onSuccess: () => {
      queryClient.invalidateQueries(['hackathons']);
      toast.success('Sample hackathons loaded');
    },
    onError: () => toast.error('Failed to load sample data')
  });

  const hackathons = data?.data || [];

  return (
    <PageWrapper>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Upcoming Hackathons</h1>
          <p className="text-dark-300">Find events to participate in</p>
        </div>
        {hackathons.length === 0 && !isLoading && (
          <Button onClick={() => seedMutation.mutate()} disabled={seedMutation.isLoading}>
            Load Sample Data
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : hackathons.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hackathons.map(hackathon => (
            <HackathonCard 
              key={hackathon._id} 
              hackathon={hackathon} 
              onFindTeam={() => navigate(`/hackathons/${hackathon._id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="glass p-16 text-center text-dark-300">
          No hackathons found. Click "Load Sample Data" to add some test data.
        </div>
      )}
    </PageWrapper>
  );
}

import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import useAuthStore from '@/store/authStore';
import { browseUsers } from '@/api/users';
import { SKILLS, ROLES, EXPERIENCE_LEVELS, HACKATHON_TYPES, COLLEGES } from '@/utils/constants';
import PageWrapper from '@/components/layout/PageWrapper';
import HackerCard from '@/components/cards/HackerCard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { Search, Filter, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import InviteModal from '@/components/modals/InviteModal';

export default function Browse() {
  const { user } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [inviteUserId, setInviteUserId] = useState(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const navigate = useNavigate();

  // Read state from URL
  const search = searchParams.get('search') || '';
  const role = searchParams.get('role') || '';
  const college = searchParams.get('college') || '';
  const yearOfStudy = searchParams.get('yearOfStudy') || '';
  const availability = searchParams.get('availability') || '';
  const sort = searchParams.get('sort') || 'recent';
  const page = parseInt(searchParams.get('page') || '1');
  
  const selectedSkills = searchParams.get('skills')?.split(',').filter(Boolean) || [];
  const selectedInterests = searchParams.get('hackathonInterests')?.split(',').filter(Boolean) || [];

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== 'page') params.delete('page'); // reset to page 1 on filter change
    setSearchParams(params);
  };

  const toggleArrayFilter = (key, currentArray, value) => {
    const newArray = currentArray.includes(value)
      ? currentArray.filter(i => i !== value)
      : [...currentArray, value];
    updateFilter(key, newArray.join(','));
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  // Fetch data
  const { data, isLoading } = useQuery({
    queryKey: ['browse', searchParams.toString()],
    queryFn: () => browseUsers(Object.fromEntries(searchParams.entries()))
  });

  const users = data?.data?.users || [];
  const totalPages = data?.data?.totalPages || 1;

  const FiltersContent = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-lg">Filters</h3>
        <button onClick={clearFilters} className="text-xs text-primary-400 hover:text-primary-300">
          Clear All
        </button>
      </div>

      <div>
        <label className="block text-sm text-dark-300 mb-2">Role</label>
        <Select 
          options={[{value: '', label: 'Any Role'}, ...ROLES.map(r => ({value: r, label: r}))]}
          value={role}
          onChange={e => updateFilter('role', e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm text-dark-300 mb-2">Skills</label>
        <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
          {SKILLS.map(skill => (
            <div 
              key={skill}
              onClick={() => toggleArrayFilter('skills', selectedSkills, skill)}
              className={`px-2 py-1 text-xs rounded border cursor-pointer transition-colors ${
                selectedSkills.includes(skill)
                  ? 'border-primary-500 bg-primary-500/20 text-primary-200'
                  : 'border-dark-700 bg-dark-800 text-dark-400 hover:border-dark-600'
              }`}
            >
              {skill}
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm text-dark-300 mb-2">College</label>
        <Input 
          placeholder="Search college..."
          value={college}
          onChange={e => updateFilter('college', e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm text-dark-300 mb-2">Year of Study</label>
        <Select 
          options={[{value: '', label: 'Any Year'}, 1, 2, 3, 4, 5].map(y => typeof y === 'number' ? {value: y, label: `Year ${y}`} : y)}
          value={yearOfStudy}
          onChange={e => updateFilter('yearOfStudy', e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm text-dark-300 mb-2">Availability</label>
        <Select 
          options={[
            {value: '', label: 'Any Status'},
            {value: 'true', label: 'Open to Team Up'},
            {value: 'false', label: 'Not Looking'}
          ]}
          value={availability}
          onChange={e => updateFilter('availability', e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm text-dark-300 mb-2">Hackathon Interests</label>
        <div className="flex flex-wrap gap-2">
          {HACKATHON_TYPES.map(type => (
            <div 
              key={type}
              onClick={() => toggleArrayFilter('hackathonInterests', selectedInterests, type)}
              className={`px-2 py-1 text-xs rounded border cursor-pointer transition-colors ${
                selectedInterests.includes(type)
                  ? 'border-accent-500 bg-accent-500/20 text-accent-200'
                  : 'border-dark-700 bg-dark-800 text-dark-400 hover:border-dark-600'
              }`}
            >
              {type}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <PageWrapper>
      <div className="flex flex-col md:flex-row gap-6">
        
        {/* Mobile Filter Toggle */}
        <div className="md:hidden flex justify-between items-center mb-4">
          <Button variant="outline" size="sm" onClick={() => setIsMobileFiltersOpen(true)}>
            <Filter className="w-4 h-4 mr-2" /> Filters
          </Button>
          <div className="text-sm text-dark-300">{users.length} results</div>
        </div>

        {/* Sidebar Filters (Desktop) */}
        <div className="hidden md:block w-72 shrink-0">
          <div className="glass p-6 sticky top-24">
            <FiltersContent />
          </div>
        </div>

        {/* Mobile Filter Overlay */}
        {isMobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileFiltersOpen(false)} />
            <div className="relative w-[85%] max-w-sm bg-dark-900 h-full overflow-y-auto p-6 border-r border-white/[0.05]">
              <button onClick={() => setIsMobileFiltersOpen(false)} className="absolute top-6 right-6 text-dark-400">
                <X className="w-6 h-6" />
              </button>
              <FiltersContent />
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
              <input 
                type="text"
                placeholder="Search by name or bio..."
                className="w-full bg-dark-900 border border-dark-700 rounded-xl py-2 pl-10 pr-4 text-sm text-dark-50 focus:border-primary-500 outline-none"
                value={search}
                onChange={e => updateFilter('search', e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="text-sm text-dark-400 hidden md:inline">{users.length} results</span>
              <Select 
                className="min-w-[140px]"
                options={[
                  {value: 'recent', label: 'Recently Active'},
                  {value: 'experienced', label: 'Most Experienced'}
                ]}
                value={sort}
                onChange={e => updateFilter('sort', e.target.value)}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
            </div>
          ) : users.length > 0 ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {users.map(u => (
                  <HackerCard 
                    key={u._id} 
                    user={u} 
                    currentUserSkills={user?.skills || []} 
                    onViewProfile={(id) => navigate(`/profile/${id}`)}
                    onInvite={(id) => { setInviteUserId(id); setIsInviteModalOpen(true); }}
                  />
                ))}
              </div>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={page === 1}
                    onClick={() => updateFilter('page', (page - 1).toString())}
                  >
                    Previous
                  </Button>
                  <span className="flex items-center px-4 text-sm text-dark-300">
                    Page {page} of {totalPages}
                  </span>
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={page === totalPages}
                    onClick={() => updateFilter('page', (page + 1).toString())}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="glass p-12 text-center flex flex-col items-center">
              <Search className="w-12 h-12 text-dark-600 mb-4" />
              <h3 className="text-xl font-bold mb-2">No hackers found</h3>
              <p className="text-dark-400 mb-6">Try adjusting your filters to see more results.</p>
              <Button variant="outline" onClick={clearFilters}>Clear All Filters</Button>
            </div>
          )}
        </div>

      </div>

      <InviteModal 
        isOpen={isInviteModalOpen} 
        onClose={() => setIsInviteModalOpen(false)} 
        userId={inviteUserId} 
      />
    </PageWrapper>
  );
}

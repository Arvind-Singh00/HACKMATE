import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
  const [hackathons, setHackathons] = useState([]);
  const [matches, setMatches] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const hackRes = await axios.get('http://localhost:5000/api/hackathons');
        setHackathons(hackRes.data);

        if (user) {
          const matchRes = await axios.get('http://localhost:5000/api/users/match');
          setMatches(matchRes.data);
        }
      } catch (err) {
        console.error('Error fetching data', err);
      }
    };
    fetchData();
  }, [user]);

  const handleSeed = async () => {
    try {
      await axios.post('http://localhost:5000/api/hackathons/seed');
      const hackRes = await axios.get('http://localhost:5000/api/hackathons');
      setHackathons(hackRes.data);
      alert('Seeded Hackathons successfully!');
    } catch (err) {
      console.error(err);
      alert('Error seeding');
    }
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Upcoming Hackathons</h1>
        {hackathons.length === 0 && (
          <button className="btn" onClick={handleSeed}>Seed Data</button>
        )}
      </div>
      
      <div className="grid" style={{ marginBottom: '60px' }}>
        {hackathons.map((h) => (
          <div key={h._id} className="glass-panel">
            <h3 className="card-title">{h.title}</h3>
            <span className="badge">{h.type}</span>
            <p style={{ color: 'var(--text-muted)' }}>{h.description}</p>
            <p><strong>Starts:</strong> {new Date(h.startDate).toLocaleDateString()}</p>
            <button className="btn" style={{ marginTop: '12px' }}>Find Team</button>
          </div>
        ))}
      </div>

      {user && (
        <>
          <h2>Suggested Teammates</h2>
          <div className="grid">
            {matches.map((m) => (
              <div key={m._id} className="glass-panel">
                <h3 className="card-title">{m.name}</h3>
                <span className="badge">{m.role}</span>
                <p style={{ color: 'var(--text-muted)' }}>{m.college}</p>
                <div>
                  {m.skills?.map(skill => (
                    <span key={skill} className="badge" style={{ background: 'rgba(147, 51, 234, 0.2)', color: '#d8b4fe' }}>
                      {skill}
                    </span>
                  ))}
                </div>
                <button className="btn" style={{ marginTop: '12px', background: 'var(--bg-card)', border: '1px solid var(--primary)', color: 'var(--text-main)' }}>
                  Invite
                </button>
              </div>
            ))}
            {matches.length === 0 && <p>No teammates available right now.</p>}
          </div>
        </>
      )}
    </div>
  );
};

export default Home;
